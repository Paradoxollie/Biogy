import { describe, it, expect } from 'vitest';
import {
  carbonBalance, combinations, compareInterval, curve, dataMean, filterLight, intervalSlope,
  parentTypes, particleFrame, particleMotion, portion, excretion, thermostat, cellStages,
  antibodyData, dnaDistribution, communityShare, chartY, leafAccuracy, parkExample, filesWithMilk, foodLabel, posters,
} from './figureMath';

describe('figures interactives des cours', () => {
  it('multiplie les transmittances et additionne les absorbances des filtres indépendants', () => {
    expect([0, 1, 2, 3, 4].map(n => filterLight(n).percent)).toEqual([100, 50, 25, 12.5, 6.25]);
    for (let count = 0; count <= 4; count++) {
      const { transmission, absorbance } = filterLight(count);
      expect(absorbance).toBeCloseTo(-Math.log10(transmission), 12);
      expect(absorbance).toBeCloseTo(count * filterLight(1).absorbance, 12);
    }
  });
  it('fait coïncider les lectures de courbes avec les valeurs annoncées', () => {
    expect(antibodyData.map(data => data[2])).toEqual([3,21]);
    expect(antibodyData.map(data => Math.max(...data))).toEqual([19,39]);
    expect(dnaDistribution.reduce((a,b) => a+b,0)).toBe(100);
    expect(dnaDistribution.slice(1,-1).reduce((a,b) => a+b,0)).toBe(28);
    expect(communityShare(6)).toBe(40);
    expect(communityShare(1)).toBe(80);
    expect([10,100,1000].map(n => chartY(n, true))).toEqual([177,107,37]);
    expect(chartY(0,false)).toBe(177);
  });
  it('change de dénominateur sans modifier les observations', () => {
    expect(leafAccuracy(0).percent).toBe(87);
    expect(leafAccuracy(2).percent).toBe(40);
    expect([0,1,2].map(zone => parkExample(zone).mean)).toEqual([5,1,1.8]);
    expect(filesWithMilk.flat().reduce((a,b) => a+b,0)).toBe(30);
    expect(filesWithMilk[0][0]+filesWithMilk[1][0]).toBe(12);
    expect(foodLabel(40)).toEqual({ grams:60, asSold:10, dry:30 });
  });
  it('impose les deux critères et accepte les valeurs limites', () => {
    expect(posters(16, 40)).toEqual([false,false,true]);
    expect(posters(15, 44)).toEqual([true,true,true]);
    expect(posters(18, 30)).toEqual([false,false,false]);
  });
  it('conserve les bilans de quantité entre les compartiments du modèle', () => {
    expect(portion(75)).toBe(18);
    for (let taken = 0; taken <= 40; taken += 5) for (let secreted = 0; secreted <= 20; secreted += 5) {
      expect(taken + excretion(taken, secreted)).toBe(40 + secreted);
    }
    expect(excretion(15, 10)).toBe(35);
  });
  it('choisit une réponse qui réduit les deux types d’écart', () => {
    for (const start of [16, 24]) {
      expect(thermostat(start, 2).action).toBe(start < 20 ? 'Chauffer' : 'Refroidir');
      expect(thermostat(start, 3)).toEqual({ temperature: 20, offset: 0, action: 'En veille' });
    }
  });
  it('conserve le total des chromatides au fil des deux divisions', () => {
    expect(cellStages.map(stage => stage.count * stage.chromosomes * stage.copies)).toEqual([4,8,8,8]);
    expect(cellStages.map(stage => stage.chromosomes)).toEqual([4,4,2,2]);
  });
  it('donne quatre cases équiprobables pour chaque couple et ne confond pas Aa et aa', () => {
    for (const first of parentTypes) for (const second of parentTypes) {
      const { grid, recessive } = combinations(first, second);
      expect(grid.flat()).toHaveLength(4);
      expect(grid.flat().every(pair => parentTypes.includes(pair))).toBe(true);
      expect(recessive).toBe([...first].filter(c => c === 'a').length * [...second].filter(c => c === 'a').length);
      expect(combinations(second, first).recessive).toBe(recessive);
    }
    expect(combinations('Aa','Aa').grid).toEqual([['AA','Aa'],['Aa','aa']]);
  });
  it('donne les pentes avec leur signe et tient compte de la durée', () => {
    const intervals = curve.slice(1).map((_, i) => intervalSlope(i));
    expect(intervals.map(r => r.slope)).toEqual([4,2,0,0,-3,-4]);
    expect(intervals.reduce((sum, r) => sum + r.delta, 0)).toBe(curve.at(-1) - curve[0]);
    expect(intervals.at(-1)).toMatchObject({ start: 10, end: 12, delta: -8 });
  });
  it('accepte les bornes exactes de la tolérance et sépare recouvrement et exclusion', () => {
    expect(compareInterval(2012, 8)).toEqual({ left: 2004, right: 2020, inside: true, outside: false });
    expect(compareInterval(1988, 8).inside).toBe(true);
    expect(compareInterval(2016, 8)).toMatchObject({ inside: false, outside: false });
    expect(compareInterval(2023, 3).outside).toBe(false);
    expect(compareInterval(1975, 2).outside).toBe(true);
  });
  it('conserve les douze particules et garde de vrais échanges à l’équilibre', () => {
    for (let i=0; i<particleMotion.length; i++) {
      const { left, right, moves } = particleFrame(i);
      expect(new Set([...left, ...right]).size).toBe(12);
      expect(left.length).toBe([9,7,6,6,6][i]);
      if (i) {
        const previous = particleFrame(i-1);
        for (const n of moves.right) expect(previous.left.includes(n) && right.includes(n)).toBe(true);
        for (const n of moves.left) expect(previous.right.includes(n) && left.includes(n)).toBe(true);
        if (i>=3) expect(moves.left.length).toBeGreaterThan(0);
      }
    }
  });
  it('prend en compte les sorties et distingue les données absentes des zéros', () => {
    expect([0,2600,3200].map(carbonBalance)).toEqual([2600,0,-600]);
    expect(dataMean(false)).toEqual({ count: 3, total: 45, mean: 15 });
    expect(dataMean(true)).toEqual({ count: 4, total: 45, mean: 11.25 });
  });
});
