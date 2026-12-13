import { describe, it, expect } from 'vitest';
import { localMinute, recentStart, recentWork, recentExport } from './recentWork';
import { progressSummary, searchRecords } from './progressSummary';
import { mergeProgress } from '../../../backend/learning/progress.mjs';

describe('Suivi de séance', () => {
  it('retrouve une fiche par le nom du cours et une figure par son code', () => {
    const records = mergeProgress({}, [
      { key: 'reading:l4-numerique', index: 0, checked: true },
      { key: 'figure:s1-enzymes-voies', open: true },
      { key: 'notebook:libre', index: 1, checked: true },
    ]);
    const { rows } = progressSummary({ records });
    expect(searchRecords(rows, 's1 figure').map(r => r.kind)).toEqual(['figure']);
    expect(searchRecords(rows, 'outils numeriques').map(r => r.kind)).toEqual(['reading']);
    expect(searchRecords(rows, 'l1 projet').map(r => r.kind)).toEqual(['notebook']);
    expect(searchRecords(rows, 'capsule')).toHaveLength(0);
    expect(searchRecords(rows, '')).toEqual(rows);
  });
  const stamp = '2026-12-14T09:30:12.000Z';
  const recent = '2026-12-14T09:25:00.000Z';
  const earlier = '2026-12-10T09:25:00.000Z';
  const start = recentStart('hour', stamp);
  const pupil = (username, ...rows) => ({ username, group: 'STL', _id: username, summary: { rows } });
  it('respecte le lundi local, la minute choisie et les heures limites', () => {
    const monday = new Date(2026, 11, 14, 0, 0);
    expect(recentStart('week', new Date(2026, 11, 20, 23, 59))).toBe(monday.getTime());
    expect(recentStart('today', new Date(2026, 11, 14, 12, 0))).toBe(monday.getTime());
    expect(recentStart('custom', stamp, localMinute(recent))).toBe(Date.parse(recent));
    expect(recentStart('custom', stamp, '')).toBeNull();
    expect(recentStart('custom', stamp, '2026-12-28T15:00')).toBeNull();
    expect(recentWork([pupil('Rouge', { updatedAt: stamp }, { updatedAt: new Date(start).toISOString() },
      { updatedAt: new Date(start - 1).toISOString() }, { updatedAt: 'absent' })], start, stamp).resources).toBe(2);
  });
  it('compte seulement les quiz achevés dans la période et distingue une reprise d’un nouvel essai', () => {
    const completed = { kind: 'quiz', total: 8, updatedAt: recent, history: [{ score: 3, at: earlier }, { score: 8, at: recent }] };
    const repeated = { ...completed, updatedAt: stamp, last: 3, history: [{ score: 3, at: earlier }] };
    const group = [pupil('Terre'), pupil('Lune', completed), pupil('Azur', repeated, { kind: 'guide', updatedAt: recent }),
      pupil('Neige', { ...completed, updatedAt: earlier })];
    const results = recentWork(group, start, stamp);
    expect(results).toMatchObject({ resources: 3, completed: 1 });
    expect(results.working.map(s => s.username)).toEqual(['Azur', 'Lune']);
    expect(results.quiet.map(s => s.username)).toEqual(['Neige', 'Terre']);
    const csv = recentExport(results.working, start, stamp);
    expect(csv).toHaveLength(4);
    expect(csv[1].slice(-2)).toEqual([undefined, null]);
    expect(csv[3].slice(-2)).toEqual([8, 8]);
    expect(recentExport(results.quiet, start, stamp)[1][5]).toBe('Aucun enregistrement');
  });
});
