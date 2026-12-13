import { describe, it, expect } from 'vitest';
import { asMeasure, compareMeasures, formatted, measurements } from './notebookData';
import { progressSummary, nextStudyStep } from './progressSummary';
import { mergeProgress } from '../../../backend/learning/progress.mjs';

describe('carnets de projet', () => {
  it('lit les décimales sans accepter une saisie partielle comme mesure', () => {
    for (const sample of ['0.65', '0,65', ' ,65 ', '.65']) expect(asMeasure(sample)).toBe(0.65);
    expect(asMeasure('−0,12')).toBe(-0.12);
    for (const invalid of ['', ' ', null, '1,', '0,5.1', 'Infinity', '0,6 m', 'x1']) expect(asMeasure(invalid)).toBeNull();
    expect(formatted(-1e-10)).toBe('0,00');
    expect(compareMeasures(measurements('classe', () => ''))).toBeNull();
  });
  it('sépare les mesures saisies des exemples et garde la même échelle', () => {
    const rows = measurements('simule', () => '94');
    const chart = compareMeasures(rows);
    expect(chart.bars.map(b => formatted(b.value))).toEqual(['0,60','0,60','0,41','0,58']);
    expect(chart.differences.map(formatted)).toEqual(['-0,19','-0,02']);
    for (let i = 0; i < 3; i++) expect(compareMeasures(rows, i).max).toBe(chart.max);
    expect(compareMeasures(rows, 1).differences[0]).toBeCloseTo(-0.21);
    const varied = compareMeasures(measurements('classe', id => id.includes('light') ? '-2' : '3'));
    expect(varied.origin).toBe(40);
    expect(varied.bars[0]).toMatchObject({ left: 0, width: 40 });
    expect(varied.bars[1]).toMatchObject({ left: 40, width: 60 });
    expect(compareMeasures(measurements('classe', () => '0')).bars.every(bar => bar.width === 0)).toBe(true);
  });
  it('ne transmet que les validations des séances et distingue les deux sujets', () => {
    const key = 'notebook:libre';
    const records = mergeProgress({}, [{ key, index: 0, checked: true, draft: 'brouillon privé' }]);
    expect(records[key]).toEqual({ marked: [0], total: 3, updatedAt: expect.any(String) });
    const row = nextStudyStep(progressSummary({ records }, 'terminale', { id: 'l1-projet' }));
    expect(row.path).toBe('/projets/carnet?sujet=libre#projet-2');
    expect(progressSummary({ records }, 'premiere').rows).toHaveLength(0);
    expect(progressSummary({ records: mergeProgress(records, [{ key: 'notebook:raisin', index: 0, checked: true }]) }).rows).toHaveLength(2);
  });
});
