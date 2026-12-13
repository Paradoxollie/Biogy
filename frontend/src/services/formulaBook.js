import { cleanCard, limits, personalId, validCardId } from '../../../backend/learning/formulas.mjs';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { resetKey } from '../utils/sharedDevice';
import { apiRequest } from './request';
import { newAttempt } from './progress';

const collection = '/progress/me/formulas';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const version = n => Number.isSafeInteger(n) && n >= 0;
const empty = () => ({ cards: {}, revision: 0 });

export function bookSnapshot(raw) {
  if (!raw?.cards || typeof raw.cards !== 'object' || Array.isArray(raw.cards) || !version(raw.revision)) return empty();
  const cards = {};
  for (const [id, row] of Object.entries(raw.cards)) {
    if (!row?.card || !version(row.version) || row.version > raw.revision) continue;
    try { cards[id] = { version: row.version, card: cleanCard(id, row.card) }; }
    catch { /* Une fiche locale illisible ne bloque pas le reste du carnet. */ }
  }
  return { cards, revision: raw.revision };
}

export function createFormulaBook(user, request = apiRequest) {
  const local = !user;
  const owner = studentStorageKey(user, 'biogy:formules:v1');
  const prefix = owner + ':envoi:';
  const reset = resetKey(user);
  const marker = readStorage(reset);
  const valid = () => owner && marker === readStorage(reset);
  const headers = { Authorization: 'Bearer ' + user?.token };
  const listeners = new Set();
  const pending = new Map();
  const unsaved = new Set();
  let active = false;
  let busy = false;
  let again = false;
  let saved = true;
  let snapshot = bookSnapshot(readStorage(owner));
  let state;

  function restore() {
    if (local || !valid()) return;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const path = localStorage.key(i);
        if (!path?.startsWith(prefix)) continue;
        const id = path.slice(prefix.length);
        const row = readStorage(path);
        if (!validCardId(id) || pending.has(id) || !version(row?.base) || typeof row.tag !== 'string') continue;
        try { pending.set(id, { ...row, card: cleanCard(id, row.card) }); } catch { /* Cache invalide. */ }
      }
    } catch { /* Le carnet reste disponible en mémoire. */ }
  }
  function publish(status, problem = '') {
    const cards = Object.fromEntries(Object.entries(snapshot.cards).map(([id, row]) => [id, row.card]));
    const conflicts = [];
    for (const [id, row] of pending) {
      const current = snapshot.cards[id];
      if (row.blocked || (row.base !== (current?.version || 0) && !same(current?.card ?? null, row.card))) {
        conflicts.push({ id, remote: current?.card ?? null, mine: row.card, message: row.blocked });
      }
      if (row.card) cards[id] = row.card;
      else delete cards[id];
    }
    state = { cards, pending: pending.size, saved: saved && !unsaved.size, status, problem, conflicts };
    listeners.forEach(fn => fn());
  }
  function remember(id, row) {
    if (row) pending.set(id, row);
    else pending.delete(id);
    if (!writeStorage(prefix + id, row) && row) unsaved.add(id);
    else unsaved.delete(id);
  }
  function accept(data) {
    if (!data?.cards || !version(data.revision)) throw new Error('Carnet indisponible. Réessaie dans un instant.');
    if (data.revision >= snapshot.revision) {
      snapshot = bookSnapshot(data);
      const disk = readStorage(owner);
      if (!(disk?.revision > snapshot.revision)) saved = writeStorage(owner, snapshot);
    }
  }
  function drop(id, item) {
    const other = readStorage(prefix + id);
    if (!other || item.tag === other.tag) remember(id, null);
    else { pending.delete(id); unsaved.delete(id); restore(); }
  }

  async function sync() {
    if (local || !valid() || !active) return;
    if (busy) { again = true; return; }
    if (navigator.onLine === false) { publish('offline'); return; }
    busy = true;
    try {
      restore();
      publish(pending.size ? 'sending' : 'loading');
      const data = await request(collection, { headers, cache: 'no-store' });
      if (!valid()) return;
      accept(data);
      for (const [id, item] of [...pending]) {
        if (!valid() || pending.get(id) !== item) continue;
        const current = snapshot.cards[id];
        if (same(current?.card ?? null, item.card)) { drop(id, item); continue; }
        if (item.blocked || item.base !== (current?.version || 0)) continue;
        try {
          const result = await request(collection + '/' + id, {
            method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ base: item.base, card: item.card }),
          });
          if (!valid()) return;
          accept(result);
          const latest = pending.get(id);
          if (item === latest) drop(id, item);
          else if (latest) {
            // Le même élève a pu modifier la fiche pendant le premier envoi.
            const next = { ...latest, base: snapshot.cards[id]?.version || 0 };
            remember(id, next);
            again = true;
          }
        } catch (error) {
          if (!valid()) return;
          if (error.status === 409) {
            const fresh = await request(collection, { headers, cache: 'no-store' });
            if (!valid()) return;
            accept(fresh);
          } else if ([400, 422].includes(error.status)) {
            if (pending.get(id) === item) remember(id, { ...item, blocked: error.message });
          } else throw error;
        }
      }
      if (valid()) publish(pending.size ? 'waiting' : 'synced');
    } catch (error) {
      if (valid()) publish('offline', error.status === 401 ? 'Reconnecte-toi pour retrouver ton carnet.' : '');
    } finally {
      busy = false;
      if (again) { again = false; if (active) sync(); }
    }
  }

  function save(id, raw, original = state.cards[id]) {
    if (!valid()) throw new Error('La session a changé. Recharge la page.');
    if (!same(original ?? null, state.cards[id] ?? null) || state.conflicts.some(x => x.id === id)) {
      throw new Error('Cette fiche a changé. Garde une copie de ton texte avant de relire la fiche.');
    }
    const card = cleanCard(id, raw);
    if (personalId(id) && card && !state.cards[id] && Object.keys(state.cards).filter(personalId).length >= limits.personal) {
      throw new Error('Ton carnet contient déjà ' + limits.personal + ' fiches personnelles.');
    }
    if (local) {
      snapshot.revision++;
      if (card) snapshot.cards[id] = { card, version: snapshot.revision };
      else delete snapshot.cards[id];
      saved = writeStorage(owner, snapshot);
      publish('local');
    } else {
      remember(id, { card, tag: newAttempt(), base: pending.get(id)?.base ?? snapshot.cards[id]?.version ?? 0 });
      publish('sending');
      sync();
    }
  }
  function resolve(id, useMine) {
    if (!valid() || !state.conflicts.some(x => x.id === id)) return;
    if (useMine) remember(id, { card: pending.get(id).card, base: snapshot.cards[id]?.version || 0, tag: newAttempt() });
    else drop(id, pending.get(id));
    publish('sending');
    sync();
  }
  function refresh(event) {
    if (!active || !valid()) return;
    if (event.type === 'storage') {
      if (event.key !== owner) return;
      const next = bookSnapshot(readStorage(owner));
      if (next.revision <= snapshot.revision) return;
      snapshot = next;
      publish(state.status);
    } else if (!document.hidden) sync();
  }
  restore();
  publish(local ? 'local' : 'loading');
  return {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    getSnapshot: () => state, save, resolve, sync,
    start() {
      active = true;
      window.addEventListener('online', refresh);
      window.addEventListener('storage', refresh);
      document.addEventListener('visibilitychange', refresh);
      sync();
      return () => {
        active = false;
        window.removeEventListener('online', refresh);
        window.removeEventListener('storage', refresh);
        document.removeEventListener('visibilitychange', refresh);
      };
    },
  };
}
