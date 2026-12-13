import { describe, expect, it } from 'vitest';
import { applyProgress, catalog, mergeProgress } from '../../../../backend/learning/progress.mjs';
import { progressSummary } from '../progressSummary';
import { studyShortcuts } from '../studyShortcuts';
import { writingGroups } from '../writingGroups';
import { blueDocuments, blueSections, blueQuestions, skills } from './blueExam';
import { annals, references } from './references';
import { relecture } from './relecture';
import {
  countWords, differentText, displayTime, dossiers, evidenceDocs, hasWork, paperText, readExam, readWork,
  remainingTime, studentText, timings,
} from './work';

const decimal = s => Number(s.replaceAll(' ', '').replace(',', '.').replace(/[^.\d-]/g, ''));
const byId = id => dossiers.find(d => d.id === id);
const table = (id, number) => byId(id).documents.find(doc => doc.n === number).table.slice(1);
const series = n => blueDocuments[n - 1].table.slice(1);

describe('Sujets et corrigés de synthèse', () => {
  it.each(dossiers)('$title · lie les phrases du corrigé aux données utilisées', item => {
    expect(item.documents).toHaveLength(3);
    const numbers = item.documents.map(doc => doc.n);
    expect(new Set(numbers).size).toBe(3);
    expect(item.choices[item.target][1].length).toBeGreaterThan(30);
    expect(item.choices).toHaveLength(3);
    expect(item.plan).toHaveLength(3);
    expect(item.checks).toHaveLength(3);
    expect(item.model).toHaveLength(6);
    expect(item.facts.filter(fact => fact[2] === -1).length).toBeGreaterThan(0);
    expect(item.model.map(s => s[0])).toEqual([...new Set(item.model.map(s => s[0]))]);
    const used = item.model.flatMap(([role, sentence, proof, reason]) => {
      expect(role).toBeTruthy();
      expect(sentence.length).toBeGreaterThan(25);
      expect(proof.length).toBeGreaterThan(0);
      expect(reason.length).toBeGreaterThan(30);
      for (const index of proof) expect(item.facts[index]?.[2]).toBeGreaterThanOrEqual(0);
      return proof;
    });
    item.facts.forEach(([n, line, slot, why], index) => {
      expect(numbers).toContain(n);
      expect(evidenceDocs(item, index).every(doc => numbers.includes(doc))).toBe(true);
      expect(line.length).toBeGreaterThan(17);
      expect(why).toBeTruthy();
      if (slot !== -1) {
        expect(item.plan[slot]).toBeTruthy();
        expect(used).toContain(index);
      }
    });
    item.plan.forEach((_, i) => expect(item.facts.some(f => f[2] === i)).toBe(true));
    for (const name of item.sources) expect(references[name].href).toMatch(/^https:/);
    expect(catalog['synthese:' + item.id]).toEqual({ level: 'terminale', total: 3 });
  });

  it('conserve les numéros et les valeurs des documents dans les différents supports', () => {
    expect(blueDocuments.map(doc => doc.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(byId('bleu').documents.map(({ short, ...rest }) => rest)).toEqual(blueDocuments.slice(4));
    for (const doc of [...blueDocuments, ...dossiers.flatMap(d => d.documents)]) {
      if (doc.table) {
        expect(doc.table.length).toBeGreaterThan(1);
        for (const row of doc.table) expect(row).toHaveLength(doc.table[0].length);
      }
    }
    expect(annals).toHaveLength(3);
    expect(timings.reduce((n, [time]) => n + parseInt(time, 10), 0)).toEqual(30);
    expect(blueSections.reduce((n, section) => n + section.minutes, 0)).toBe(150);
    expect(blueQuestions.length).toBe(catalog['bac:bleu'].total);
    expect(blueQuestions).toHaveLength(16);
    for (const q of blueQuestions) {
      expect(skills[q.skill]).toBeTruthy();
      expect(q.answer.length).toBeGreaterThan(80);
      expect(q.check.length).toBeGreaterThan(25);
    }
    expect(new Set(blueSections.flatMap(s => s.docs))).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });

  it('vérifie les pertes relatives et le recouvrement des intervalles de fermeté', () => {
    const losses = table('pommes', 2).map(([, a, b]) => (decimal(a) - decimal(b)) / decimal(a) * 100);
    expect(losses).toEqual([4, 4, 2, 2]);
    const intervals = table('pommes', 3).map(([, a, b]) => (decimal(a) + decimal(b)) / 2)
      .map(value => [value - 2, value + 2]);
    expect(intervals).toEqual([[68, 72], [65, 69]]);
    expect(intervals[1][1]).toBeGreaterThan(intervals[0][0]);
  });

  it('distingue l’effet de la lactase de la décision de conformité', () => {
    const values = table('lactose', 2).map(([, a]) => Math.round((decimal(a) - 0.020) / 0.2 * 10 * 10) / 10);
    expect(values).toEqual([44, 2, 43]);
    expect(100 * (values[0] - values[1]) / values[0]).toBeCloseTo(95.5, 1);
    expect(values[1] - .4).toBeLessThan(2.2);
    expect(values[1] + .4).toBeGreaterThan(2.2);
  });

  it('compare les masses pour 1 000 desserts au lieu de confondre masse et origine', () => {
    const weights = table('pots', 2).map(([, mass, bio]) => [decimal(mass), decimal(mass) * (1 - decimal(bio) / 100)]);
    expect(weights).toEqual([[12, 12], [15, 6]]);
    expect((weights[1][0] / weights[0][0] - 1) * 100).toBe(25);
  });

  it('recalcule le signal, le dosage, les incertitudes et le coût de la stratégie', () => {
    const spectrum = series(2).map(row => row.map(decimal));
    expect(spectrum.toSorted((a, b) => b[1] - a[1])[0]).toEqual([620, .6, .01]);
    for (const [c, a] of series(3)) expect(decimal(a)).toBeCloseTo(.01 * decimal(c) + .02, 5);
    const average = series(4).reduce((sum, [, a]) => sum + decimal(a), 0) / series(4).length;
    const c = (average - .02) / .01 * 5;
    expect(c).toBeCloseTo(250, 6);
    expect(c - 8).toBeGreaterThanOrEqual(240);
    expect(c + 8).toBeLessThanOrEqual(260);
    expect(c * .330).toBeCloseTo(82.5, 5);
    const ratios = series(5).map(([, start, , last]) => decimal(last) / decimal(start) * 100);
    expect(ratios).toEqual([72, 94, 96]);
    expect(ratios.map(n => [n - 3, n + 3])).toEqual([[69, 75], [91, 97], [93, 99]]);
    expect(ratios[1] - ratios[0]).toBe(22);
    expect(decimal(series(5)[0][2]) / decimal(series(5)[0][1]) * 100).toBe(87);
    const costs = series(7).map(([, count]) => decimal(count) / 1000 * 18);
    expect(costs[0]).toBe(90);
    expect(costs[0] + costs[1]).toBe(360);
    expect(costs[0]).toBeLessThanOrEqual(120);
  });
});

describe('Carnet local de rédaction', () => {
  const item = dossiers[0];
  it('tolère un ancien brouillon abîmé sans déclarer une relecture', () => {
    const invalid = readWork(item, { first: {}, handed: true, step: 4, choice: 13, kept: [-1, 0, 0, 27], slots: [5, 0], review: ['x'], revised: true });
    expect(invalid).toMatchObject({ first: '', step: 3, choice: -1, kept: [0], handed: false, reviewed: false, revised: false });
    expect(invalid.slots.slice(0, 2)).toEqual([-1, 0]);
    expect(hasWork(readWork(item))).toBe(false);
    expect(readExam(blueQuestions, { answers: ['Q1', null, 2] }).answers.slice(0, 3)).toEqual(['Q1', '', '']);
  });

  it('garde le premier jet et la version retravaillée séparés pour la copie personnelle', () => {
    const original = 'Je choisis le nouveau conditionnement.';
    const work = { ...readWork(item), step: 4, handed: true, first: original, final: original + '  ',
      reviewed: true, revised: true, review: Array(7).fill('edit') };
    expect(readWork(item, work).revised).toBe(false);
    work.final += 'Les pertes sont plus faibles avec B.';
    expect(readWork(item, work)).toEqual(work);
    expect(studentText(item, work)).toContain(work.first);
    expect(studentText(item, work)).toContain(work.final);
    expect(studentText(item, work)).not.toContain(item.model[0][1]);
    expect(paperText(blueQuestions, readExam(blueQuestions))).not.toContain(blueQuestions[0].answer);
    expect(countWords('   Un essai,  à 2,0 g/L.  ')).toBe(5);
    expect(differentText('Mon texte', ' Mon \n texte ')).toBe(false);
  });

  it('conserve toutes les lettres et repère les connecteurs sans couper les mots', () => {
    const source = 'Or, on voit que les pommes de B perdent 2 % contre 4 % dans A. En effet, ça marche ! 1 100 g, −3,5 g/L.';
    const tokens = relecture(source);
    expect(tokens.map(token => token.text).join('')).toBe(source);
    const parts = kind => tokens.filter(token => token.kind === kind).map(token => token.text);
    expect(parts('number')).toEqual(['2 %', '4 %', '1 100 g', '−3,5 g/L']);
    expect(parts('link')).toEqual(['Or', 'contre', 'En effet']);
    expect(parts('phrase')).toEqual(['on voit que', 'ça marche']);
    expect(relecture('Le corps est encore intact.')).toEqual([{ text: 'Le corps est encore intact.' }]);
  });

  it('un minuteur expiré reste à zéro, un minuteur en pause ne décompte plus', () => {
    const max = 180 * 60_000;
    expect(displayTime(remainingTime(null, max, 5000))).toBe('3 h 00 min 00 s');
    expect(displayTime(remainingTime({ end: 100 }, max, 5000))).toBe('00 min 00 s');
    expect(remainingTime({ remaining: 14000 }, max, 23000)).toBe(14000);
    expect(displayTime(remainingTime({ end: 65001 }, max, 5000))).toBe('01 min 01 s');
  });

  it('signale les étapes dans l’ordre sans score ni texte, y compris au retour en ligne', () => {
    const key = 'synthese:pommes';
    const mark = index => ({ key, index, checked: true, text: 'Copie privée' });
    expect(applyProgress(undefined, mark(2))).toBeUndefined();
    const records = mergeProgress({}, [mark(0), mark(2), mark(1), mark(2), { ...mark(0), checked: false }]);
    expect(records[key].marked).toEqual([0, 1, 2]);
    expect(JSON.stringify(records)).not.toContain('Copie privée');
    const row = progressSummary({ records }).rows[0];
    expect(row).toMatchObject({ finished: true, grade: false, path: '/bac/synthese/pommes' });
    expect(row.detail).toContain('Réécriture');
    const half = mergeProgress({}, [{ key: 'bac:bleu', index: 0, checked: true }]);
    expect(progressSummary({ records: half }).rows[0].path).toBe('/bac/blanc#question-2');
  });

  it('retrouve les outils depuis la recherche globale, avec et sans accents', () => {
    expect(studyShortcuts('synthese')[0][0]).toBe('/bac/synthese');
    expect(studyShortcuts('BAC BLANC')[0][0]).toBe('/bac/blanc');
    expect(studyShortcuts('synthèse', 'premiere')).toEqual([]);
    expect(studyShortcuts('formule', 'premiere')[0][0]).toBe('/formules');
  });

  it('situe chaque élève une seule fois dans chaque dossier sélectionné', () => {
    const students = [3, 0, 1, 2].map(n => {
      const actions = Array.from({ length: n }, (_, index) => ({ key: 'synthese:pommes', checked: true, index }));
      if (n === 1) actions.push({ key: 'bac:bleu', checked: true, index: 4 });
      return { _id: String(n), username: 'Exemple' + n, summary: progressSummary({ records: mergeProgress({}, actions) }) };
    });
    const [apples, milk, , blue] = writingGroups(students);
    expect(apples.active).toBe(3);
    expect(apples.groups.map(g => g.pupils.map(p => p.id))).toEqual([['0'], ['1'], ['2'], ['3']]);
    expect(milk.active).toBe(0);
    expect(blue.active).toBe(1);
    expect(blue.groups[0].pupils.find(p => p.id === '1').questions).toEqual([1, 16]);
  });
});
