import { describe, expect, it } from 'vitest';
import { dailyPlan, dailyPools, dayOffset, parisDay } from '../../../backend/learning/daily.mjs';
import { applyProgress, catalog } from '../../../backend/learning/progress.mjs';
import { currentRecords } from '../services/progress';
import { progressSummary } from './progressSummary';
import { classTables } from './classExport';

const start = '2026-03-29';
const level = 'premiere';
const key = 'daily:' + level;
const event = (day, length = 3) => ({ day, key, attempt: 'serie-' + day,
  answers: dailyPlan(level, day).slice(0, length).map(item => catalog['quiz:' + item.lesson].expected[item.index]) });
const noon = day => day + 'T12:15:00Z';

describe('Défi quotidien', () => {
  it('suit le calendrier de Paris même au passage à l’heure d’été', () => {
    expect(parisDay('2026-03-29T21:59:59Z')).toBe(start);
    expect(parisDay('2026-03-29T22:00:00Z')).toBe('2026-03-30');
    expect(dayOffset(start, 1)).toBe('2026-03-30');
    expect(dailyPlan(level, '2026-02-29')).toEqual([]);
  });
  it('choisit trois chapitres distincts sans répéter une question en trois semaines', () => {
    for (const [grade, groups] of Object.entries(dailyPools)) {
      const completed = new Set();
      for (let n = 0; n < 21; n++) {
        const plan = dailyPlan(grade, dayOffset(start, n));
        expect(new Set(plan.map(o => o.lesson)).size).toBe(3);
        for (const row of plan) completed.add(JSON.stringify(row));
      }
      expect(completed.size).toBe(63);
      expect(new Set(groups.flat().map(item => JSON.stringify(item))).size).toBe(groups.flat().length);
      for (const { lesson, index } of groups.flat()) {
        const quiz = catalog['quiz:' + lesson];
        expect(quiz.level).toBe(grade);
        expect(quiz.options[index]).toBeGreaterThan(1);
      }
    }
  });
  it('reprend le premier essai, accepte un passage de minuit et écarte les doublons', () => {
    const partial = applyProgress(undefined, event(start, 1), noon(start));
    expect(currentRecords({ [key]: partial })[key].pending.count).toBe(1);
    expect(currentRecords({ [key]: { ...partial, pending: { id: 'm', count: 1, answers: [9] } } })).toEqual({});
    expect(applyProgress(partial, { ...event(start), attempt: 'autre-appareil' }, noon(start))).toBe(partial);
    const later = dayOffset(start, 1);
    const full = applyProgress(partial, event(start), noon(later));
    expect(full.days[0].score).toBe(3);
    expect(applyProgress(full, event(start), noon(later))).toBe(full);
    const next = applyProgress(full, event(later, 2), noon(later));
    expect(applyProgress(next, event(start), noon(later))).toBe(next);
    expect(next.days).toHaveLength(1);
    expect(next.pending.count).toBe(2);
  });
  it('conserve 28 résultats séparés des scores de quiz et du bilan par chapitre', () => {
    let record;
    for (let i = 0; i < 29; i++) {
      const day = dayOffset(start, i);
      record = applyProgress(record, event(day), noon(day));
    }
    const records = currentRecords({ [key]: record });
    expect(records[key].days).toHaveLength(28);
    expect(records[key].days[0].day).toBe(dayOffset(start, 1));
    const summary = progressSummary({ records });
    expect(summary.quizzes).toBe(0);
    expect(summary.activities).toBe(0);
    expect(summary.done).toBe(0);
    expect(summary.score).toBeNull();
    expect(summary.rows[0].detail).toContain('3/3');
    const tables = classTables({ students: [{ username: 'Ciel', summary }] });
    expect(tables.map(t => t.id)).toEqual(['eleves', 'defis']);
    expect(tables[1].rows).toHaveLength(28);
    expect(tables[1].rows[0].slice(4, 7)).toEqual([3, 3, 1]);
  });
});
