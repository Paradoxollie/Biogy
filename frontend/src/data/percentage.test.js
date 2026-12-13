import { describe, expect, it } from 'vitest';
import { percentageNumber, percentageText } from './percentage';
import { asCsv } from './classExport';
import { visibleChapters } from './classChapters';

describe('précision des résultats', () => {
  it('distingue une absence, un zéro et un résultat presque parfait', () => {
    expect(percentageNumber(null)).toBe('');
    expect(percentageText(null)).toBe('—');
    expect(percentageText(0)).toBe('0 %');
    expect(percentageText(100 * 299 / 300)).toBe('99,67 %');
    expect(percentageText(100)).toBe('100 %');
  });
  it('affiche la même valeur dans le suivi et le CSV à deux décimales au plus', () => {
    const fractions = [13 / 16, 7 / 8, 2 / 3, 1 / 32, 29 / 200, 57 / 4000, 0];
    const expected = ['81,25', '87,5', '66,67', '3,13', '14,5', '1,43', '0'];
    const data = asCsv({ columns: [{ label: 'Réussite', kind: 'rate' }], rows: fractions.map(q => [q]) });
    expect(data.slice(1).flat()).toEqual(expected);
    expect(fractions.map(r => percentageText(r * 100))).toEqual(expected.map(s => s + ' %'));
  });
  it('compare les taux exacts avant de trier les effectifs', () => {
    const a = { rate: 87.502, completed: 77 };
    const b = { rate: 87.501, completed: 13 };
    expect(percentageText(a.rate)).toBe(percentageText(b.rate));
    expect(visibleChapters([a, b], 'score', true)).toEqual([b, a]);
  });
});
