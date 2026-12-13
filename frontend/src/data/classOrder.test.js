import { describe, expect, it } from 'vitest';
import { classPage, orderClass } from './classOrder';

const entry = (username, correct, possible) => ({ username, summary: { correct, possible } });

describe('lecture de grandes classes', () => {
  it('conserve les écarts non visibles à l’arrondi et distingue le zéro des absences', () => {
    const group = [entry('A', 0, 0), entry('B', 70, 100), entry('C', 71, 101), entry('D', 0, 10)];
    expect(orderClass(group, 'low').map(s => s.username)).toEqual(['D', 'B', 'C', 'A']);
    expect(orderClass(group, 'high').map(s => s.username)).toEqual(['C', 'B', 'D', 'A']);
    expect(group[0].username).toBe('A');
  });
  it('coupe après le tri, sans doublons, même après une réduction du groupe', () => {
    const list = orderClass(Array.from({ length: 102 }, (_, i) => entry('Essai' + (102 - i), 4, 5)), 'low');
    const pages = [0, 1, 2].map(n => classPage(list, n));
    expect(pages.flatMap(p => p.rows)).toEqual(list);
    expect(pages[1].rows[0].username).toBe('Essai41');
    expect(classPage(list.slice(0, 8), 2)).toMatchObject({ page: 0, count: 1, start: 0, end: 8 });
    expect(classPage([], 9).rows).toEqual([]);
  });
});
