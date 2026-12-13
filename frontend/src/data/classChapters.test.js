import { describe, expect, it } from 'vitest';
import { chapterSummaries, visibleChapters, chapterExport } from './classChapters';
import { progressSummary } from './progressSummary';
import { catalog, mergeProgress } from '../../../backend/learning/progress.mjs';

const id = 's1-enzymes-voies';
const quiz = 'quiz:' + id;
const spec = catalog[quiz];
const missed = spec.expected.map((x, i) => i ? x : (x + 1) % spec.options[i]);
function student(events) {
  return { username: 'UnPseudo', summary: progressSummary({ records: mergeProgress({}, events) }) };
}
const wrong = { key: quiz, attempt: 'serie-difficile', answers: missed };
const fixed = { key: quiz, round: wrong.attempt, index: 0, value: spec.expected[0] };
const group = [
  student([wrong, fixed, { key: 'course:' + id, reviewed: true }]),
  student([wrong, { key: 'guide:' + id, checked: true, index: 2 }]),
  student([{ ...wrong, answers: missed.slice(0, 3) }]),
  student([{ key: 'course:c1-decouverte-biotechnologies', open: true }]),
];

describe('suivi collectif par chapitre', () => {
  it('donne une voix par élève, garde les essais incomplets hors des scores et isole les reprises', () => {
    const rows = chapterSummaries(group);
    expect(rows).toHaveLength(Object.keys(catalog).filter(key => key.startsWith('course:')).length);
    expect(rows.find(row => row.course.id === id)).toMatchObject({
      active: 3, read: 1, reviewed: 1, drafting: 1, written: 0, started: 3, completed: 2,
      retry: 1, corrected: 1, rate: 87.5,
    });
    expect(visibleChapters(rows, 'score', false).map(c => c.rate)).toEqual([87.5, null]);
    expect(chapterExport(rows.filter(r => r.course.id === id), group.length)[1][11]).toBe('87,5');
    expect(visibleChapters(rows, 'activity', true)[0].active).toBe(3);
  });
  it('comptabilise le dernier quiz complet, même après le début du suivant', () => {
    const pupil = student([wrong, { ...wrong, attempt: 'serie-reussie', answers: spec.expected },
      { ...wrong, attempt: 'serie-inachevee', answers: missed.slice(0, 2) }]);
    expect(visibleChapters(chapterSummaries([pupil]), 'retry', false)[0]).toMatchObject({
      active: 1, completed: 1, retry: 0, rate: 100,
    });
  });
  it('respecte le niveau et exporte uniquement les lignes demandées, sans pseudo', () => {
    const rows = visibleChapters(chapterSummaries(group, 'premiere'), 'catalog', false);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ active: 1, read: 1, reviewed: 0, completed: 0, rate: null });
    const data = chapterExport(rows, group.length);
    expect(data).toHaveLength(2);
    expect(data[1]).toHaveLength(data[0].length);
    expect(data[1][3]).toBe(4);
    expect(JSON.stringify(data)).not.toContain('UnPseudo');
    expect(chapterSummaries(group, 'terminale')).toHaveLength(18);
  });
});
