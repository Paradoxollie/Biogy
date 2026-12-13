import { describe, it, expect } from 'vitest';
import { applyProgress, catalog } from '../../../backend/learning/progress.mjs';
import { progressSummary } from './progressSummary';
import { changedQuestion, practicePlan, recallCounts, recallPlan } from './practicePlan';

const s1 = 'quiz:s1-enzymes-voies';
const s2 = 'quiz:s2-immunite';
const method = 'revision:premiere';
function miss(key, n, when) {
  const values = catalog[key];
  const answers = values.expected.map((v, i) => i >= n ? v : values.options[i] ? (v + 1) % values.options[i] : v + 1);
  return applyProgress(null, { key, answers, attempt: 'a-valid-attempt' }, when + 'T09:00:00Z');
}

describe('reprise sur plusieurs quiz', () => {
  const records = {
    [s1]: miss(s1, 4, '2026-03-01'), [s2]: miss(s2, 1, '2026-04-04'),
    [method]: miss(method, 2, '2026-04-02'),
  };
  it('alterne les séries, limite à cinq et respecte le niveau', () => {
    const summary = progressSummary({ records });
    const plan = practicePlan(summary);
    expect(plan).toMatchObject({ count: 7, topics: 3, path: '/quiz/reprise' });
    expect(plan.queue.map(t => [t.key, t.index])).toEqual([[s1,0],[method,0],[s2,0],[s1,1],[method,1]]);
    expect(practicePlan(summary, 'premiere')).toMatchObject({ count: 2, topics: 1, path: '/quiz/reprise?niveau=premiere' });
    for (const q of plan.queue) expect(changedQuestion(records, q)).toBe(false);
  });
  it('écarte les quiz en cours et les erreurs déjà corrigées, propose les questions inédites en premier', () => {
    let source = { ...records };
    const plan = practicePlan(progressSummary({ records }));
    const first = plan.queue[0];
    const correction = { key: s1, index: 0, round: first.round, value: catalog[s1].expected[0] };
    source[s1] = applyProgress(source[s1], correction);
    source[s2] = applyProgress(source[s2], { key: s2, answers: [1], attempt: 'another-attempt' });
    source[method] = applyProgress(source[method], { key: method, index: 0, round: first.round, value: 1 });
    const next = practicePlan(progressSummary({ records: source }));
    expect(next.count).toBe(5);
    expect(next.queue.find(t => t.key === method).index).toBe(1);
    expect(next.queue.some(t => t.key === s2 || (t.key === s1 && !t.index))).toBe(false);
    expect(changedQuestion(source, first)).toBe(true);
    expect(changedQuestion(source, plan.queue[2])).toBe(true);
    expect(source[s1].last).toBe(records[s1].last);
    expect(changedQuestion({}, first)).toBe(true);
    expect(practicePlan(progressSummary({ records: {} })).count).toBe(0);
  });
});

describe('révisions différées', () => {
  const prior = miss(s1, 2, '2026-03-01');
  const at = '2026-03-02T09:00:00.000Z';
  const after = '2026-03-04T09:00:00.000Z';
  const value = catalog[s1].expected[0];
  const event = { key: s1, index: 0, round: prior.history[0].id, value };
  const reviewed = applyProgress(prior, event, at);
  const plan = (row, when, level) => recallPlan(progressSummary({ records: { [s1]: row } }), level, Date.parse(when));
  it('propose chaque question corrigée une fois après 48 h et exclut une série interrompue', () => {
    expect(plan(reviewed, at)).toMatchObject({ next: after, count: 0 });
    expect(plan(reviewed, '2026-03-04T08:59:59Z').count).toBe(0);
    expect(plan(reviewed, after, 'premiere').count).toBe(0);
    const due = plan(reviewed, after, 'terminale');
    expect(due).toMatchObject({ count: 1, queue: [{ key: s1, index: 0, recall: 0 }], path: '/quiz/memoire?niveau=terminale' });
    expect(changedQuestion({ [s1]: reviewed }, due.queue[0])).toBe(false);
    const pending = applyProgress(reviewed, { key: s1, answers: [value], attempt: 'new-attempt-start' }, after);
    expect(plan(pending, after).count).toBe(0);
    expect(changedQuestion({ [s1]: pending }, due.queue[0])).toBe(true);
    expect(applyProgress(pending, { ...event, recall: 0 }, after)).toBe(pending);
  });
  it('une nouvelle erreur relance le délai et un succès le termine, sans modifier la note', () => {
    const due = plan(reviewed, after);
    const wrong = { ...event, recall: 0, value: (value + 1) % 3 };
    expect(applyProgress(reviewed, wrong, at)).toBe(reviewed);
    const failed = applyProgress(reviewed, wrong, after);
    expect(changedQuestion({ [s1]: failed }, due.queue[0])).toBe(true);
    expect(recallCounts([failed])).toEqual({ tried: 1, retry: 1, passed: 0, waiting: 0 });
    const later = '2026-03-06T09:00:00.000Z';
    expect(plan(failed, after)).toMatchObject({ count: 0, next: later });
    expect(plan(failed, later).queue[0].recall).toBe(1);
    expect(applyProgress(failed, wrong, later)).toBe(failed);
    const passed = applyProgress(failed, { ...event, recall: 1 }, later);
    expect(recallCounts([passed])).toMatchObject({ passed: 1, retry: 0 });
    expect(plan(passed, '2027-01-01').count).toBe(0);
    expect(passed).toMatchObject({ first: prior.first, last: prior.last, best: prior.best, attempts: 1, corrected: [0] });
    expect(applyProgress(passed, { ...wrong, recall: 2 }, '2027-01-01')).toBe(passed);
    expect(applyProgress(passed, { key: s1, attempt: 'new-complete-round', answers: catalog[s1].expected }, later).recall).toBeUndefined();
  });
});
