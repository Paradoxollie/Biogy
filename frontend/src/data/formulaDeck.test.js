import { describe, expect, it } from 'vitest';
import { cleanContent, forCourse, formulaCourses } from '../../../backend/learning/formulas.mjs';
import { courseIndex } from './courseIndex';
import { formulas, families } from './formulas';
import { checkNumber, formulaDeck, formulaTokens, searchDeck, suggestedTerms } from './formulaDeck';
import { challenges } from './formulaChallenges.mjs';

const courses = new Map(courseIndex.filter(c => c.content).map(c => [c.id, c]));
const decks = data => formulaDeck(data, {});
const all = decks({});
const personal = 'perso-' + 'e'.repeat(32);

describe('le carnet de formules', () => {
  it('propose pour chaque formule deux situations distinctes avec indice et calcul vérifiable', () => {
    const expected = [
      70 * 150 / 1000, 0.004 * 0.75 * 1000, 25 / 1000 * 180, 27 / 180,
      240 / 30, 20 * 350 / 1000, 0.06 * 20 / 0.1, 0.35 * 40, 100 * 10 ** -3, 0.36 / (180 * 2) * 1000,
      0.05 * 6 + 0.02, 0.65 * 8 * 10, 75 * 400 / 10000, 25 * 1000 / 500, 36 / 15 * 5, 650 / 1000,
      12 * 3 - 11 - 14, (19 - 18.2) / 2, (190 - 200) / 200 * 100, 528 - 500, 0.35 * 80,
      160 / 0.8, -2 - 7.5, (50 - 65) / (7 - 2), 3 / (90 / 60), 2.8 * 100 / 40,
      (16 * 4 + 8 * 9 + 4 * 4) / 2, 0.24 * 125,
    ];
    expect(Object.keys(challenges).sort()).toEqual(formulas.map(f => f.id).sort());
    expect(expected).toHaveLength(formulas.length);
    formulas.forEach(({ id, practice: p }, i) => {
      expect(p.hint).toBeTruthy();
      expect(p.transfer.hint).toBeTruthy();
      expect(p.transfer.task).not.toBe(p.task);
      expect(p.transfer.correction).toBeTruthy();
      expect(p.transfer.result, id).toBeCloseTo(expected[i], 9);
    });
  });
  it('propose des légendes sans inventer des unités ni écraser les significations saisies', () => {
    expect(suggestedTerms('ρ = m ÷ V', [['', '', '']])).toEqual(['ρ', 'm', 'V']);
    expect(suggestedTerms('C₀ = F × C₁', [['F', 'Facteur', '']])).toEqual(['C₀', 'C₁']);
    expect(suggestedTerms('t = (v₁ − v₀) ÷ v₀ × 100', [])).toEqual(['t', 'v₁', 'v₀']);
    expect(suggestedTerms('A = −log₁₀(T)', [])).toEqual(['A', 'T']);
    expect(suggestedTerms('A = x²', [])).toEqual(['A', 'x']);
    expect(suggestedTerms('C₀', [])).toEqual([]);
    expect(suggestedTerms('a=b+c+d+e+f+g+h+i', [])).toEqual([]);
  });
  it('conserve des explications complètes et accessibles pour les deux niveaux', () => {
    expect(formulas.map(f => f.id).sort()).toEqual(Object.keys(formulaCourses).sort());
    expect(new Set(formulas.flatMap(f => f.courses.map(c => courses.get(c).levelId)))).toEqual(new Set(['premiere', 'terminale']));
    for (const { id, family, content, practice } of formulas) {
      expect(families[family]).toBeDefined();
      expect(cleanContent(content)).toEqual(content);
      expect(content.example).toBeTruthy();
      expect(practice.correction).toBeTruthy();
      const tokens = formulaTokens(content.formula, content.terms);
      expect(tokens.map(token => token.text).join('')).toBe(content.formula);
      content.terms.forEach(([symbol], i) => expect(tokens.some(t => t.index === i), id + ' · ' + symbol).toBe(true));
      expect(checkNumber(String(practice.result).replace('.', ','), practice.result)).toBe(true);
    }
  });
  it('relie les données des applications aux valeurs numériques prévues', () => {
    // Calcul indépendant des énoncés, dans l’ordre du jeu des fiches.
    const expected = [4 / 0.5, .03 / .25, 36 / 180, .05 * 180, 60 / 12, 4 * 1.5, .2 * 10 / 25,
      3 / 12, -Math.log10(.01), 300 * 1 * .002, (.43 - .03) / .08, 24 / 60,
      10000 / 50, 9000 / 300, 10 * 20 / 4, .042 * 1000, (6.1 + 5.8 + 6.1) / 3, 8.4 + .3,
      (52 - 50) * 100 / 50, 39.20 - 12.80, 18 * 100 / 24, (60 - 80) * 100 / 80, 23 - 18,
      (14 - 5) / (4 - 1), (8 - 2) / (5 - 1), 6 * 125 / 100, 4 * 20 + 9 * 3 + 4 * 4, 24 / 60];
    expect(formulas).toHaveLength(expected.length);
    formulas.forEach((f, i) => expect(f.practice.result).toBeCloseTo(expected[i], 9));
  });
  it('ne mélange pas un signe moins et un tiret et ne transforme pas le texte en zéro', () => {
    for (const bad of ['', ' ', '-', '2+2', '1e3', '10 kg', '0x10', '1,2.4']) expect(checkNumber(bad, 0)).toBe(null);
    expect(checkNumber(' −25 ', -25)).toBe(true);
    expect(checkNumber('0,35', 35)).toBe(false);
  });
  it('alimente le carnet depuis les anciens cours et quiz sans doublons', () => {
    const results = decks({ 'course:module-5-solutions': { openedAt: '2026-03-10' },
      'quiz:t8-concentration': { last: 0 }, 'cards:bbd-4-utiliser-echelle': { seen: [0] } });
    const lessons = ['module-5-solutions', 't8-concentration', 'bbd-4-utiliser-echelle'];
    const ids = results.filter(x => x.included).map(x => x.id);
    expect([...new Set(lessons.flatMap(forCourse))].sort()).toEqual(ids.sort());
    expect(all.some(x => x.included)).toBe(false);
  });
  it('permet de masquer une fiche, la personnaliser, en créer une et retrouver le modèle intact', () => {
    const original = formulas[0].content;
    const modified = { ...original, formula: 'm = ρ × V' };
    const custom = formulaDeck({ 'course:module-5-solutions': { reviewed: true } }, {
      [personal]: { content: modified }, 'concentration-masse': { hidden: true, content: modified },
    });
    expect(custom.find(x => x.id === personal).included).toBe(true);
    expect(custom.find(x => x.id === 'concentration-masse')).toMatchObject({
      included: false, custom: true, auto: true, content: modified, original, practice: null,
    });
    expect(all[0].content.formula).toBe('ρ = m ÷ V');
  });
  it('recherche aussi dans les symboles, unités et noms de chapitres', () => {
    expect(searchDeck(all, 'etalonnage', courses).some(f => f.id === 'etalonnage')).toBe(true);
    expect(searchDeck(all, 'ρ', courses).some(f => f.id === 'concentration-masse')).toBe(true);
    expect(searchDeck(all, 'micrometre', courses).some(f => f.id === 'longueur')).toBe(true);
    expect(searchDeck(all, 'spectrophotometrie', courses).some(f => f.id === 'beer-lambert')).toBe(true);
  });
});
