import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { catalog, createProgressStore, currentRecords, newAttempt } from './progress';
import { mergeProgress } from '../../../backend/learning/progress.mjs';
import { courseIndex } from '../data/courseIndex';
import { classSummary, progressSummary, difficultQuizzes, nextStudyStep, studyAction, questionFollowUp } from '../data/progressSummary';

const account = { _id: 'pupil-one', token: 'test-token' };
const quiz = 'quiz:s1-enzymes-voies';
const expected = catalog[quiz].expected;
const missed = expected.map((value, i) => i === 1 ? (value + 1) % catalog[quiz].options[i] : value);
const attempt = 'one-complete-attempt';
const done = { key: quiz, answers: missed, attempt };
const course = { key: 'course:s1-enzymes-voies', index: 0, checked: true };

function makeApi() {
  let records = {};
  return vi.fn(async (path, { method, body, headers }) => {
    expect(path).toBe('/progress/me');
    expect(headers.Authorization).toBe('Bearer ' + account.token);
    if (method === 'POST') records = mergeProgress(records, JSON.parse(body).events);
    return { records, group: 'STL', submissions: [] };
  });
}

describe('sauvegarde et reprise', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const cache = new Map();
    vi.stubGlobal('localStorage', {
      get length() { return cache.size; }, key: i => [...cache.keys()][i],
      getItem: key => cache.get(key), setItem: (key, value) => cache.set(key, value), removeItem: key => cache.delete(key),
    });
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('document', new EventTarget());
    vi.stubGlobal('window', new EventTarget());
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('fusionne uniquement les nouvelles lignes confirmées et reprend les modifications d’un autre appareil', async () => {
    let rows = mergeProgress({}, [done, course]);
    let revision = 2;
    const sent = [];
    const api = async (_, { body }) => {
      if (!body) return { records: rows, revision };
      const request = JSON.parse(body);
      sent.push(request.revision);
      rows = mergeProgress(rows, request.events);
      if (request.revision !== revision) return { records: rows, revision: ++revision };
      return { updates: { [course.key]: rows[course.key] }, revision: ++revision };
    };
    const store = createProgressStore(account, api);
    const stop = store.start();
    await store.sync();
    store.track({ ...course, index: 1 });
    await store.sync();
    expect(store.getSnapshot().records[course.key].marked).toEqual([0,1]);
    expect(store.getSnapshot().records[quiz].last).toBe(expected.length-1);
    rows = mergeProgress(rows, [{ ...done, answers: expected, attempt: 'other-round-2026' }]);
    revision++;
    store.track({ ...course, index: 2 });
    await store.sync();
    expect(store.getSnapshot().records[quiz].last).toBe(expected.length);
    expect(store.getSnapshot().records[course.key].marked).toEqual([0,1,2]);
    expect(sent).toEqual([2,3]);
    expect(store.getSnapshot().pending).toBe(0);
    stop();
  });

  it('actualise la consigne même en l’absence de nouvelles réponses, sans perdre les anciennes', async () => {
    const rows = mergeProgress({}, [done]);
    const task = { lesson: 's1-enzymes-voies', steps: ['guide'], activity: 2 };
    const meta = { group: 'STL', submissions: [], revision: 3 };
    const api = vi.fn()
      .mockResolvedValueOnce({ ...meta, records: rows })
      .mockResolvedValueOnce({ ...meta, unchanged: true, task })
      .mockResolvedValueOnce({ ...meta, unchanged: true, task })
      .mockResolvedValueOnce({ ...meta, unchanged: true, task: null, group: '' })
      .mockResolvedValueOnce({ ...meta, revision: 4, records: mergeProgress(rows, [course]) });
    const store = createProgressStore(account, api);
    const stop = store.start();
    await store.sync();
    await store.sync();
    expect(api.mock.calls[1][0]).toBe('/progress/me?since=3');
    const before = store.getSnapshot();
    expect(before).toMatchObject({ task, records: rows });
    await store.sync();
    expect(store.getSnapshot()).toBe(before);
    await store.sync();
    expect(store.getSnapshot()).toMatchObject({ task: null, group: '', records: rows });
    await store.sync();
    expect(store.getSnapshot().records[course.key].marked).toEqual([0]);
    stop();
  });

  it('isole le mode invité, les sessions de compte et les brouillons locaux', async () => {
    const api = makeApi();
    const guest = createProgressStore(null, api);
    const stop = guest.start();
    guest.track(done);
    expect(createProgressStore(null, api).getSnapshot().records[quiz].last).toBe(expected.length - 1);
    expect(createProgressStore(account, api).getSnapshot().records).toEqual({});
    await guest.sync();
    expect(api).not.toHaveBeenCalled();
    stop();
  });

  it('reprend la file du bon compte après une coupure et une fermeture de page', async () => {
    const api = makeApi();
    const first = createProgressStore(account, api);
    const stop = first.start();
    navigator.onLine = false;
    first.track(course);
    first.track({ ...done, answers: missed.slice(0, 3) });
    await first.sync();
    expect(first.getSnapshot().status).toBe('offline');
    expect(first.getSnapshot().pending).toBe(2);
    stop();
    const other = createProgressStore({ ...account, _id: 'other' }, api);
    expect(other.getSnapshot().records).toEqual({});
    navigator.onLine = true;
    const second = createProgressStore(account, api);
    const detach = second.start();
    await second.sync();
    expect(second.getSnapshot()).toMatchObject({ status: 'synced', ready: true, pending: 0, group: 'STL' });
    expect(second.getSnapshot().records[quiz].pending.answers).toEqual(missed.slice(0, 3));
    expect(second.getSnapshot().records[course.key].marked).toEqual([0]);
    second.track(done);
    second.track(done);
    await second.sync();
    expect(second.getSnapshot().records[quiz].attempts).toBe(1);
    expect(localStorage.length).toBe(1);
    detach();
  });

  it('préserve les étapes arrivées pendant une requête et limite chaque lot à 50', async () => {
    const api = makeApi();
    const store = createProgressStore(account, api);
    const stop = store.start();
    const ongoing = store.sync();
    for (let n = 0; n < 52; n++) store.track({ ...course, checked: n % 2 === 0 });
    await ongoing;
    expect(api).toHaveBeenCalledTimes(3);
    expect(store.getSnapshot().records[course.key].marked).toEqual([]);
    expect(store.getSnapshot().pending).toBe(0);
    stop();
  });

  it('ne bloque pas les nouvelles réponses si une ancienne ressource a changé', async () => {
    const key = 'biogy:progress:v1:' + account._id;
    localStorage.setItem(key + ':queue:obsolete', JSON.stringify({ event: { key: 'inconnu' }, time: 23 }));
    const store = createProgressStore(account, makeApi());
    const stop = store.start();
    store.track(course);
    await store.sync();
    expect(store.getSnapshot().status).toBe('synced');
    expect(store.getSnapshot().records[course.key].marked).toEqual([0]);
    expect(localStorage.getItem(key + ':obsolete:obsolete')).toBeTruthy();
    stop();
  });

  it('conserve les étapes non livrées en cas de session expirée', async () => {
    const api = makeApi();
    api.mockRejectedValueOnce(Object.assign(new Error(), { status: 401 }));
    const store = createProgressStore(account, api);
    const stop = store.start();
    store.track(done);
    await store.sync();
    expect(store.getSnapshot()).toMatchObject({ status: 'expired', pending: 1 });
    stop();
    const again = createProgressStore(account, api);
    const finish = again.start();
    await again.sync();
    expect(again.getSnapshot().records[quiz].first).toBe(missed.length - 1);
    finish();
  });

  it('la navigation avec stockage bloqué reste possible et signale le défaut de sauvegarde', () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error(); }, setItem() { throw new Error(); } });
    const store = createProgressStore(null);
    store.track(done);
    expect(store.getSnapshot().saved).toBe(false);
    expect(store.getSnapshot().records[quiz].attempts).toBe(1);
  });

  it('ignore les fragments locaux qui ne correspondent pas au catalogue actuel', () => {
    const row = { total: expected.length, updatedAt: new Date().toISOString(), pending: { id: attempt, count: 1, answers: [999] } };
    expect(currentRecords({ [quiz]: row, unknown: row })).toEqual({});
    expect(currentRecords({ [course.key]: { ...row, total: catalog[course.key].total, marked: 'non' } })).toEqual({});
    expect(currentRecords(null)).toEqual({});
    expect(newAttempt()).not.toBe(newAttempt());
  });
});

describe('lecture des résultats', () => {
  it('distingue ouverture, lecture, autoévaluation et correction sans modifier le score', () => {
    const records = mergeProgress({}, [course, done, { key: quiz, round: attempt, index: 1, value: expected[1] },
      { key: 'self:s1-enzymes-voies', index: 0, checked: true }, { key: 'cards:s1-enzymes-voies', index: 0, checked: false }]);
    const summary = progressSummary({ records }, 'terminale');
    expect(summary.quizzes).toBe(1);
    expect(summary.reviewed).toBe(0);
    expect(summary.score).toBe(Math.round(100 * (expected.length - 1) / expected.length));
    expect(summary.corrected).toBe(1);
    expect(summary.retry.map(r => r.kind)).toEqual(['cards']);
    expect(summary.rows.find(r => r.kind === 'course').path).toMatch(/#partie-2$/);
    expect(summary.rows.find(r => r.kind === 'self').path).toMatch(/bilan#autoevaluation$/);
    expect(progressSummary({ records }, 'premiere').rows).toHaveLength(0);
  });

  it('compte une voix par élève et par quiz terminé, y compris les scores nuls', () => {
    const zero = mergeProgress({}, [{ ...done, answers: expected.map((n, i) => (n + 1) % catalog[quiz].options[i]) }]);
    const inProgress = mergeProgress({}, [{ ...done, answers: missed.slice(0, 1) }]);
    const fixed = mergeProgress({}, [done, { key: quiz, round: attempt, index: 1, value: expected[1] }]);
    const summaries = [zero, inProgress, fixed].map(records => progressSummary({ records }));
    expect(summaries[0].score).toBe(0);
    expect(summaries[1].score).toBeNull();
    const [topic] = difficultQuizzes(summaries);
    expect(topic.count).toBe(2);
    expect(topic.hardest).toEqual([1, 2]);
    expect(topic.repairs.get(1)).toBe(1);
    expect(topic.rate).toBe(Math.round(100 * (expected.length - 1) / (expected.length * 2)));
  });
});

it('regroupe les choix incorrects du dernier essai et sépare chaque élève ayant déjà corrigé', () => {
  const secondChoice = (expected[1] + 2) % catalog[quiz].options[1];
  const other = { ...done, answers: expected.map((n, i) => i === 1 ? secondChoice : n) };
  const correction = { key: quiz, round: attempt, index: 1, value: expected[1] };
  const finished = { ...done, attempt: 'a-different-attempt', answers: expected };
  const selected = [[done], [other], [done, correction], [done, finished], [{ ...done, answers: missed.slice(0, 3) }]];
  const students = selected.map((events, i) => ({
    _id: i, username: 'test' + i, summary: progressSummary({ records: currentRecords(mergeProgress({}, events)) }),
  }));
  const list = questionFollowUp(students, quiz);
  expect([...list.keys()]).toEqual([1]);
  expect(list.get(1)).toEqual([
    { option: missed[1], open: [{ _id: 0, username: 'test0' }], fixed: [{ _id: 2, username: 'test2' }] },
    { option: secondChoice, open: [{ _id: 1, username: 'test1' }], fixed: [] },
  ]);
  expect(difficultQuizzes(students.map(s => s.summary))[0].toReview).toBe(2);
  expect(questionFollowUp(students.slice(3), quiz).size).toBe(0);
});

it('écarte les choix impossibles et ne conserve aucune saisie numérique dans les bilans', () => {
  const record = mergeProgress({}, [done])[quiz];
  for (const patch of [{ firstMissed: '2' }, { wrongOptions: { 9: 1 } }, { wrongOptions: { 1: 'test' } }, { wrongOptions: { 1: expected[1] } }]) {
    expect(currentRecords({ [quiz]: { ...record, ...patch } })).toEqual({});
  }
  const key = 'revision:premiere';
  const spec = catalog[key];
  const answers = spec.expected.map((v, i) => spec.options[i] ? v : 987.654);
  const result = mergeProgress({}, [{ key, answers, attempt }])[key];
  expect(result.missed.length).toBeGreaterThan(0);
  expect(result.wrongOptions).toBeUndefined();
  expect(JSON.stringify(result)).not.toContain('987.654');
});

it('la vue par chapitre conserve aussi les pseudos sans travail et lie les ateliers à leur cours', () => {
  const lesson = courseIndex.find(c => c.id === 's1-enzymes-voies');
  const unrelated = mergeProgress({}, [{ key: 'course:s2-immunite', open: true }]);
  const worked = mergeProgress({}, [course, done, { key: quiz, answers: expected, attempt: 'a-later-complete-series' }]);
  const pupils = [unrelated, worked, {}].map(records => ({ summary: progressSummary({ records }, '', lesson) }));
  expect(classSummary(pupils)).toEqual({ count: 3, notStarted: 2, active: 1, started: 1, completed: 1, repeats: 1, firstRate: 88, lastRate: 100 });
  const practice = mergeProgress({}, [{ key: 'workshop:dilution', answers: [null], attempt }]);
  expect(progressSummary({ records: practice }, '', lesson).rows).toHaveLength(0);
  expect(progressSummary({ records: practice }, '', courseIndex.find(c => c.id === 'module-5-solutions')).rows).toHaveLength(1);
});

it('reprend un parcours à la première étape non validée et revient au bilan une fois terminé', () => {
  const key = 'path:terminale-mesures';
  const steps = [0, 1, 2].map(index => ({ key, index, checks: [0,1], written: true }));
  const partial = mergeProgress({}, [steps[2], steps[0], { ...steps[1], checks: [1] }]);
  const row = progressSummary({ records: currentRecords(partial) }).pending[0];
  expect(row.path).toContain('etape=2');
  expect(row.detail).toContain('3 réponses rédigées');
  const complete = mergeProgress(partial, [steps[1]]);
  expect(progressSummary({ records: complete }).rows[0].path).toContain('etape=bilan');
  expect(currentRecords({ [key]: { ...partial[key], stages: { 0: { written: true, checks: [3] } } } })).toEqual({});
});

it('propose une reprise ciblée sans perdre les essais en cours', () => {
  const advice = (...events) => nextStudyStep(progressSummary({ records: mergeProgress({}, events) }));
  expect(advice()).toBe(null);
  expect(advice(course)).toMatchObject({ path: '/apprendre/terminale/s1-enzymes-voies#partie-2' });
  expect(advice({ key: course.key, reviewed: true }).path).toMatch(/\?onglet=quiz$/);
  expect(advice(course, done)).toMatchObject({ path: '/apprendre/terminale/s1-enzymes-voies?onglet=quiz&reprise=1', hint: '1 erreur à reprendre' });
  const practice = { key: quiz, round: attempt, index: 1, value: expected[1] };
  expect(advice(done, practice)).toBe(null);
  expect(advice(done, { key: quiz, attempt: 'a-different-round', answers: expected.slice(0, 3) })).toMatchObject({
    path: '/apprendre/terminale/s1-enzymes-voies?onglet=quiz', hint: 'Question 4 sur 8',
  });
  const missedCard = { key: 'cards:s1-enzymes-voies', index: 0, checked: false };
  expect(advice(missedCard).path).toContain('&cours=s1-enzymes-voies&reprise=1');
  expect(advice({ ...missedCard, checked: true }).path).not.toContain('reprise');
  expect(studyAction({ kind: 'submission', retry: true, path: '/mes-copies' }).path).toBe('/mes-copies');
});

it('raccourcis vers la première réponse encore vide au bac et le TP corrigé', () => {
  const records = mergeProgress({}, [0, 2].map(index => ({ key: 'bac:pommes', index, checked: true })));
  const next = nextStudyStep(progressSummary({ records }));
  expect(next.path).toBe('/bac?dossier=pommes#question-2');
  const summary = progressSummary({ submissions: [{
    _id: 'copie', activityId: 'act', activityTitle: 'Lecture', lastSubmittedAt: new Date().toISOString(), review: { status: 'follow-up' },
  }] });
  expect(nextStudyStep(summary)).toMatchObject({ path: '/mes-copies#copie-copie', label: 'Voir ma copie' });
  expect(summary.rows[0].teacherPath).toBe('/admin?onglet=lab&copie=copie');
});
