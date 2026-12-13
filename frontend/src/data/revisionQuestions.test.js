import { describe, expect, it } from 'vitest';
import { courseIndex } from './courseIndex';
import { readDecimal, revisionQuestions } from './revisionQuestions';

describe('séries de révision', () => {
  for (const [level, series] of Object.entries(revisionQuestions)) {
    it(`relie chaque réponse à un cours et une correction en ${level}`, () => {
      expect(new Set(series.map((item) => item.id)).size).toBe(series.length);
      for (const item of series) {
        expect(courseIndex.some((course) => course.path === `/apprendre/${level}/${item.course}`)).toBe(true);
        expect(item.explanation).toBeTruthy();
        if (item.choices) {
          expect(item.choices[item.correct]).toBeTruthy();
          expect(item.hints).toHaveLength(item.choices.length);
          item.choices.forEach((_, i) => { if (i !== item.correct) expect(item.hints[i]).toBeTruthy(); });
        } else {
          expect(Number.isFinite(item.expected)).toBe(true);
          expect(item.unit).toBeTruthy();
          expect(Object.keys(item.errors).length).toBeGreaterThan(0);
          for (const [value, hint] of Object.entries(item.errors)) {
            expect(readDecimal(value)).not.toBeNull();
            expect(Number(value)).not.toBe(item.expected);
            expect(hint.trim()).toBeTruthy();
          }
        }
      }
    });
  }
  it('accepte les deux séparateurs décimaux et distingue zéro d’une saisie invalide', () => {
    expect(readDecimal(' 0,06 ')).toBe(0.06);
    expect(readDecimal('0.06')).toBe(0.06);
    expect(readDecimal('0')).toBe(0);
    for (const invalid of ['', ' ', '1,2.3', '12 mg', 'Infinity']) expect(readDecimal(invalid)).toBeNull();
  });
});
