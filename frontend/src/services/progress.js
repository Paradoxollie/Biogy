import { applyProgress, catalog } from '../../../backend/learning/progress.mjs';
import { validDay } from '../../../backend/learning/daily.mjs';
import { readStorage, writeStorage } from '../utils/storage';
import { resetKey } from '../utils/sharedDevice';
import { apiRequest } from './request';

export { catalog };
export const newAttempt = () => crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');

// Un brouillon périmé ou corrompu ne doit pas rendre les autres chapitres illisibles.
export function currentRecords(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [key, row] of Object.entries(raw)) {
    const spec = catalog[key];
    if (!Object.hasOwn(catalog, key) || !row || row.total !== spec.total ||
        !Number.isFinite(Date.parse(row.updatedAt))) continue;
    if (key.startsWith('daily:')) {
      const draft = row.pending || row.result;
      if (!draft || !validDay(row.day) || !Array.isArray(row.days) || row.days.length > 28 ||
        row.days.some(entry => !validDay(entry?.day) || !Number.isInteger(entry.score) ||
          entry.score < 0 || entry.score > spec.total || !Number.isFinite(Date.parse(entry.at)))) continue;
      try {
        const checked = applyProgress(undefined, { key, day: row.day, attempt: draft.id, answers: draft.answers }, row.day + 'T12:00:00Z');
        if (row.pending && (!checked.pending || row.pending.count !== checked.pending.count || row.result)) continue;
        if (!row.pending && (!checked.result || row.days.at(-1)?.day !== row.day)) continue;
      } catch { continue; }
    }
    const valid = list => Array.isArray(list) && list.length <= spec.total &&
      list.every(i => Number.isInteger(i) && i >= 0 && i < spec.total);
    if (['marked', 'seen', 'missed', 'firstMissed', 'practiced', 'corrected'].some(name => row[name] !== undefined && !valid(row[name]))) continue;
    if (row.wrongOptions && (typeof row.wrongOptions !== 'object' ||
      Object.entries(row.wrongOptions).some(([i, value]) => !row.missed?.includes(Number(i)) ||
        !Number.isInteger(value) || value < 0 || !(value < spec.options?.[i]) || value === spec.expected?.[i]))) continue;
    if (spec.criteria) {
      if (!row.stages || typeof row.stages !== 'object') continue;
      try {
        for (const [i, step] of Object.entries(row.stages)) {
          applyProgress(undefined, { key, index: Number(i), written: step.written, checks: step.checks });
        }
      } catch { continue; }
    }
    if (spec.expected) {
      if (row.recall && (typeof row.recall !== 'object' ||
        Object.entries(row.recall).some(([i, entry]) => !row.corrected?.includes(Number(i)) ||
          !Number.isSafeInteger(entry?.tries) || entry.tries < 0 || !Number.isFinite(Date.parse(entry.at)) ||
          typeof entry.passed !== 'boolean' || (entry.passed && !entry.tries)))) continue;
      if (row.pending) {
        try {
          const pending = applyProgress(undefined, { key, attempt: row.pending.id, answers: row.pending.answers });
          if (!pending?.pending || pending.pending.count !== row.pending.count) continue;
        } catch { continue; }
      }
      if (row.history && !Array.isArray(row.history)) continue;
      if (row.last !== undefined && !(row.history?.length && row.history.every(r => r?.id && Number.isFinite(r.score)) && valid(row.missed))) continue;
      if (!row.pending && row.last === undefined &&
        !(key.startsWith('figure:') && Number.isFinite(Date.parse(row.openedAt)))) continue;
    }
    clean[key] = row;
  }
  return clean;
}

// Chaque appareil conserve uniquement ses envois en attente. Un identifiant
// par envoi évite qu'un onglet écrase la file d'un autre sur le même poste.
export function createProgressStore(account, request = apiRequest) {
  const remote = Boolean(account?._id && account.token && !account.mustChangePassword);
  const key = 'biogy:progress:v1:' + (account?._id || 'guest');
  const prefix = key + ':queue:';
  const stamp = readStorage(resetKey(account));
  const unchanged = () => stamp === readStorage(resetKey(account));
  const headers = remote ? { Authorization: 'Bearer ' + account.token } : {};
  const listeners = new Set();
  const queue = new Map();
  let active = false;
  let busy = false;
  let refreshRequested = false;
  let timer;
  let hydrated = !remote;
  // La base confirmée par le serveur reste distincte des réponses optimistes
  // en attente. Un changement depuis un autre appareil entraîne une relecture.
  let confirmed = {};
  let revision;
  let state = {
    records: currentRecords(readStorage(key)), submissions: [], group: '', task: null,
    status: remote ? 'loading' : 'local', saved: true, pending: 0, ready: !remote,
  };
  const publish = (next) => {
    state = { ...state, ...next, pending: queue.size };
    for (const listener of listeners) listener();
  };
  const restore = () => {
    if (!remote) return;
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const id = localStorage.key(i);
        if (id?.startsWith(prefix)) {
          const item = readStorage(id);
          if (queue.has(id)) continue;
          try {
            applyProgress(undefined, item?.event);
            if (!Number.isFinite(item.time)) throw new TypeError();
            queue.set(id, item);
          } catch {
            // Le catalogue a changé. Écarter cette ancienne étape de la file active.
            if (item && writeStorage(key + ':obsolete:' + id.slice(prefix.length), item)) writeStorage(id, null);
          }
        }
      }
    } catch { /* En navigation privée, la file reste en mémoire. */ }
  };
  const schedule = (delay = 250) => {
    clearTimeout(timer);
    if (active && remote) timer = setTimeout(sync, delay);
  };
  function track(event) {
    if (!unchanged()) return;
    const prev = state.records[event.key];
    const entry = applyProgress(prev, event);
    if (!entry?.updatedAt || entry === prev) return;
    const records = { ...state.records, [event.key]: entry };
    let saved = writeStorage(key, records);
    if (remote) {
      const id = prefix + newAttempt();
      const item = { event, time: Date.now() };
      queue.set(id, item);
      saved = writeStorage(id, item) && saved;
      schedule();
    }
    publish({ records, saved, status: remote ? 'sending' : 'local' });
  }
  const sortedQueue = () => [...queue.entries()].sort(([, a], [, b]) => a.time - b.time);
  async function sync() {
    if (!remote || !active || !unchanged()) return;
    if (busy) { refreshRequested = true; return; }
    if (navigator.onLine === false) { publish({ status: 'offline', ready: true }); return; }
    busy = true;
    try {
      restore();
      let data;
      if (!hydrated || !queue.size) {
        const partial = hydrated && Number.isSafeInteger(revision) && revision >= 0;
        data = await request('/progress/me' + (partial ? '?since=' + revision : ''), { headers, cache: 'no-store' });
        if (!active || !unchanged()) return;
        if (data.unchanged && partial && data.revision === revision) {
          if (!queue.size && state.status === 'synced' && state.group === data.group &&
            JSON.stringify(data.task ?? null) === JSON.stringify(state.task) &&
            JSON.stringify(data.submissions) === JSON.stringify(state.submissions)) return;
        } else if (data.records) {
          confirmed = currentRecords(data.records);
        } else {
          hydrated = false;
          throw new Error('Une nouvelle lecture de la progression est nécessaire.');
        }
        revision = data.revision;
        hydrated = true;
        publish({ group: data.group, submissions: data.submissions, task: data.task ?? null });
      }
      while (queue.size && active) {
        const batch = sortedQueue().slice(0, 50);
        const events = batch.map(([, item]) => item.event);
        data = await request('/progress/me', {
          method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ events, revision }),
        });
        if (!active || !unchanged()) return;
        if (data.updates && revision > 0 && data.revision === revision + 1 &&
          events.every(event => Object.hasOwn(data.updates, event.key))) {
          const next = { ...confirmed };
          for (const event of events) delete next[event.key];
          confirmed = { ...next, ...currentRecords(data.updates) };
        } else if (data.records) {
          confirmed = currentRecords(data.records);
        } else {
          hydrated = false;
          throw new Error('Une nouvelle lecture de la progression est nécessaire.');
        }
        revision = data.revision;
        for (const [id] of batch) {
          queue.delete(id);
          writeStorage(id, null);
        }
      }
      if (active && data) {
        const saved = writeStorage(key, confirmed);
        publish({ status: 'synced', records: confirmed, saved, ready: true });
      }
    } catch (error) {
      if (!active) return;
      const status = [401, 403].includes(error.status) ? 'expired' : error.status === 400 ? 'outdated' : 'offline';
      publish({ status, ready: true });
      if (status === 'offline') schedule(error.status === 409 ? 1200 : 20000);
    } finally {
      busy = false;
      if (refreshRequested) { refreshRequested = false; schedule(50); }
    }
  }
  const onStorage = (event) => {
    if (event.key !== key && !(event.key?.startsWith(prefix) && event.newValue)) return;
    if (remote) {
      if (!document.hidden) schedule(800);
    } else publish({ records: currentRecords(readStorage(key)) });
  };
  const onVisibility = () => {
    if (!document.hidden || queue.size) schedule(0);
  };
  return {
    track, sync,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    getSnapshot: () => state,
    start() {
      active = true;
      window.addEventListener('online', sync);
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('storage', onStorage);
      schedule(0);
      return () => {
        active = false;
        clearTimeout(timer);
        window.removeEventListener('online', sync);
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('storage', onStorage);
      };
    },
  };
}
