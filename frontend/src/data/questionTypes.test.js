import { expect, it } from 'vitest';
import { applyProgress, catalog } from '../../../backend/learning/progress.mjs';
import { progressSummary } from './progressSummary';
import { questionTypes, typesFor, typeExport } from './questionTypes';
import { practicePlan } from './practicePlan';

const key = 'quiz:s1-enzymes-voies';
const attempt = 'full-quiz-test1';
const expected = catalog[key].expected;
const missed = expected.map((value, i) => (value + 1) % catalog[key].options[i]);
const series = applyProgress(undefined, { key, answers: missed, attempt });
const half = applyProgress(series, { key, answers: [expected[0]], attempt: 'quiz-started-next' });
const fixed = applyProgress(series, { key, index: 0, value: expected[0], round: attempt });
const perfect = applyProgress(fixed, { key, answers: expected, attempt: 'another-perfect-run' });
const pupil = (row, i) => ({ _id: 'p' + i, username: 'Pseudo' + i, summary: progressSummary({ records: { [key]: row } }) });

it('attribue une seule famille valide à chaque question des cours et des deux séries générales', () => {
  for (const [id, spec] of Object.entries(catalog)) {
    if (!/^(quiz|revision):/.test(id)) continue;
    expect(spec.types, id).toHaveLength(spec.total);
    expect(spec.types.every(type => Object.hasOwn(questionTypes, type)), id).toBe(true);
  }
});
it('inclut le dernier quiz complet de chacun et compare seulement les essais comparables', () => {
  const people = [fixed,perfect,half,applyProgress(undefined, { key, answers: [expected[0]], attempt })].map(pupil);
  const rows = typesFor(people);
  const sum = name => rows.reduce((n, r) => n + r[name], 0);
  expect(sum('total')).toBe(expected.length * 3);
  expect(sum('correct')).toBe(expected.length);
  expect(sum('fixed')).toBe(1);
  expect(sum('remaining')).toBe(2 * expected.length - 1);
  expect(sum('available')).toBe(expected.length - 1);
  expect(sum('first')).toBe(0);
  expect(sum('last')).toBe(expected.length);
  expect(sum('compared')).toBe(expected.length);
  for (const row of rows) {
    expect(row.students).toBe(3);
    expect(row.total).toBe(row.correct + row.fixed + row.remaining);
    expect(row.review.reduce((n, {count}) => n + count, 0)).toBe(row.remaining);
  }
  expect(JSON.stringify(typeExport(rows))).not.toContain('Pseudo');
});
it('ne propose en révision ciblée que les questions effectivement à reprendre dans ce domaine', () => {
  const { summary } = pupil(fixed);
  const areas = typesFor([{ summary }]);
  for (const { id, remaining } of areas) {
    const plan = practicePlan(summary, 'terminale', id);
    expect(plan.count).toBe(remaining);
    expect(plan.path).toBe('/quiz/reprise?niveau=terminale&type=' + id);
    expect(plan.queue.every(q => catalog[q.key].types[q.index] === id && q.index !== 0)).toBe(true);
  }
  expect(practicePlan(summary, '', 'not-a-type')).toEqual(practicePlan(summary));
});
