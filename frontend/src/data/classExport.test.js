import { describe, it, expect } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { catalog, mergeProgress } from '../../../backend/learning/progress.mjs';
import { progressSummary, taskProgress } from './progressSummary';
import { chapterSummaries } from './classChapters';
import { classTables, asCsv, legacyCsv } from './classExport';
import { classWorkbook, excelDate } from '../services/classWorkbook';
import { csvText } from '../services/classDownload';

const id = 's1-enzymes-voies';
const key = 'quiz:' + id;
const spec = catalog[key];
const stamp = '2026-03-29T01:15:00Z';
const answers = spec.expected.map((x, i) => (x + 1) % spec.options[i]);
function student(username, events = []) {
  const records = mergeProgress({}, events);
  return { username, group: 'STL', _id: 'privé', token: 'secret', records, summary: progressSummary({ records }),
    work: taskProgress({ lesson: id, group: 'STL', steps: ['course', 'quiz', 'retry'], due: '2026-12-01' }, records) };
}
const pupils = [
  student('0012', [{ key, attempt: 'serie-difficile', answers }]),
  student('Partiel', [{ key, attempt: 'serie-partielle', answers: answers.slice(0, 3) }]),
  student('SansActe'),
];
const byName = (tables, name) => tables.find(t => t.id === name);

describe('Résultats exportés', () => {
  it('distingue les trois déclarations de synthèse sans exposer de copies ni de notes', () => {
    const writer = (pseudo, count) => student(pseudo, Array.from({ length: count }, (_, index) =>
      ({ key: 'synthese:lactose', index, checked: true, draft: 'brouillon très privé' })));
    const tables = classTables({ students: [writer('Élève A', 1), writer('Élève B', 2), writer('Élève C', 3), pupils[2]] });
    const writing = byName(tables, 'syntheses');
    expect(writing.rows.map(row => row.slice(3, 7))).toEqual([
      ['Oui', 'Non signalé', 'Non signalé', 'Relecture'],
      ['Oui', 'Oui', 'Non signalé', 'Réécriture'],
      ['Oui', 'Oui', 'Oui', 'Terminée'],
    ]);
    expect(writing.rows.every(row => row.length === writing.columns.length)).toBe(true);
    expect(asCsv(writing)[0]).toEqual(['Pseudo', 'Groupe', 'Dossier', 'Premier jet', 'Relecture', 'Réécriture',
      'Étape suivante', 'Dernière déclaration (UTC)']);
    expect(JSON.stringify(tables)).not.toContain('brouillon très privé');
    expect(byName(tables, 'quiz')).toBeUndefined();
    expect(byName(classTables({ students: pupils }), 'syntheses')).toBeUndefined();
  });
  it('sépare zéro, travail en cours et absence de résultat', () => {
    const sheets = classTables({ students: pupils });
    expect(sheets[0].rows.map(row => row.slice(5, 10))).toEqual([
      [1, 0, spec.total, 0, spec.total], [0, null, null, null, null], [0, null, null, null, null],
    ]);
    const quiz = byName(sheets, 'quiz');
    expect(quiz.rows[1].slice(8, 12)).toEqual([undefined, spec.total, null, 3]);
    expect(asCsv(quiz)[1][10]).toBe('0');
    expect(asCsv(quiz)[2][10]).toBe('');
    expect(byName(sheets, 'reprises').rows).toHaveLength(spec.total);
    for (const { columns, rows } of sheets) for (const row of rows) expect(row).toHaveLength(columns.length);
  });
  it('limite les consignes au niveau et au chapitre retenus', () => {
    const other = { students: pupils, selected: { id: 'l4-numerique' } };
    expect(byName(classTables(other), 'consignes')).toBeUndefined();
    expect(byName(classTables({ students: pupils, level: 'premiere' }), 'consignes')).toBeUndefined();
    expect(csvText(legacyCsv(other))).not.toContain('2026-12-01');
    expect(byName(classTables({ students: pupils }), 'consignes').rows).toHaveLength(9);
  });
  it('n’exporte aucun identifiant dans les résultats groupés', () => {
    const selection = { students: pupils, chapters: chapterSummaries(pupils).filter(row => row.active) };
    const tables = classTables(selection);
    expect(tables.map(t => t.id)).toEqual(['chapitres', 'resultats', 'questions']);
    const data = JSON.stringify([tables, legacyCsv(selection)]);
    for (const s of pupils) expect(data).not.toContain(s.username);
    expect(data).not.toContain('secret');
    expect(data).not.toContain('privé');
  });
  it('garde le vrai numéro des dix essais les plus récents et distingue les corrections', () => {
    const events = Array.from({ length: 14 }, (_, i) => ({ key, attempt: 'nouvel-essai-' + i, answers }));
    events.push({ key, round: 'nouvel-essai-13', index: 0, value: spec.expected[0] });
    const tables = classTables({ students: [student('Jade', events)] });
    const history = byName(tables, 'essais').rows;
    expect(history[0][5]).toBe(5);
    expect(history[9][5]).toBe(14);
    expect(tables[0].rows[0].slice(6, 10)).toEqual([0, spec.total, 0, spec.total - 1]);
    expect(byName(tables, 'reprises').rows[0][6]).toBe('Corrigée');
  });
  it('préserve les accents, les séparateurs et les guillemets, neutralise les formules CSV', () => {
    const text = csvText([['Pseudo', 'Groupe', 'Sur'], ['\t=1+2', 'A;"É"', 0], ['＠demo', '', null]]);
    expect(text).toBe('\uFEFF"Pseudo";"Groupe";"Sur"\r\n"\'\t=1+2";"A;""É""";"0"\r\n"\'＠demo";"";""');
  });
  it('conserve les dates civiles et les changements d’heure à Paris', () => {
    const midnight = excelDate('2026-03-29', true);
    expect(excelDate(stamp) - midnight).toBeCloseTo(3.25 / 24, 8);
    expect(excelDate('2026-03-29T00:15:00Z') - midnight).toBeCloseTo(1.25 / 24, 8);
    expect(excelDate('2026-10-25T02:15:00Z') - excelDate('2026-10-25', true)).toBeCloseTo(3.25 / 24, 8);
    expect(excelDate('invalide')).toBeNull();
  });
  it('sort de vrais nombres et des pseudonymes littéraux, sans texte privé ni accès externe', async () => {
    const tables = classTables({ students: [...pupils, student('=A7*&<>_x000A_')] });
    const file = classWorkbook(tables, { count: 4, stamp });
    const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
    const summary = strFromU8(zip['xl/worksheets/sheet1.xml']);
    expect(summary).toContain('state="frozen"');
    expect(summary).toContain('autoFilter ref="B6:L10"');
    expect(summary).toContain('=A7*&amp;&lt;&gt;_x005F_x000A_');
    expect(summary).toContain('>0012</t>');
    expect(summary).toContain('<f>IFERROR(H7/I7,"n.a.")</f><v>0</v>');
    expect(summary).not.toContain('IFERROR(H8');
    const all = Object.values(zip).map(v => strFromU8(v)).join('');
    expect(all).not.toContain('secret');
    expect(all).not.toContain('serie-difficile');
    expect(all).not.toContain('TargetMode="External"');
  });
});
