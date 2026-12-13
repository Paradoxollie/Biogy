import { catalog } from '../../../backend/learning/progress.mjs';
import { courseIndex } from './courseIndex';
import { questionTypes, typesFor } from './questionTypes';
import { chapterSummaries, chapterExport, lessonId } from './classChapters';
import { recallCounts } from './practicePlan';
import { percentageNumber } from './percentage';
import { writingMilestones } from './synthesisIndex';

const byId = new Map(courseIndex.filter(row => row.content).map(row => [row.id, row]));
const quizRow = row => row.kind === 'quiz' || row.kind === 'revision';
const ratio = (value, total) => total ? value / total : null;
const inScope = (work, selected, level) => Boolean(work && (!selected || work.course.id === selected.id) &&
  (!level || work.course.levelId === level));

const text = (label, width = 17) => ({ label, width, kind: 'text' });
const number = (label, width = 12) => ({ label, width, kind: 'number' });
const rate = (label = 'Réussite', width = 14) => ({ label, width, kind: 'rate' });
const date = (label, day = false) => ({ label, width: day ? 17 : 23, kind: day ? 'date' : 'time' });
const state = (label, width = 21) => ({ label, width, kind: 'state' });
const pupil = [text('Pseudo', 21), text('Groupe', 17)];
const subject = [text('Niveau', 15), text('Code', 11), text('Chapitre', 40)];
const sheet = (id, name, color, title, note, columns) => ({ id, name, color, title, note, columns, rows: [] });
const topics = {
  class: '0F6559', lessons: '225198', tasks: '6A408C', events: '715515', quizzes: '873052',
  results: '234D76', mistakes: '9A411E', reviews: '514690', lab: '096686', groups: '3D6526', writing: '41488A',
};

function breakdown(students, rows) {
  const chapters = sheet('chapitres', 'Chapitres', topics.lessons, 'Participation par chapitre',
    'Effectifs par chapitre. Un même élève compte une seule fois dans chaque colonne.',
    [...subject, number('Élèves retenus'), number('Actifs'), number('Cours ouverts'), number('Cours revus'),
      number('Activités commencées', 16), number('Activités terminées', 16), date('Dernier travail')]);
  const results = sheet('resultats', 'Résultats', topics.results, 'Résultats des quiz par chapitre',
    'La réussite porte sur les derniers essais complets. Les corrections restent séparées.',
    [...subject, number('Quiz commencés', 15), number('Quiz finis'), number('Justes'), number('Sur'), rate(),
      number('Élèves avec reprise à faire', 18), number('Erreurs corrigées', 15)]);
  const types = sheet('questions', 'Questions', topics.reviews, 'Résultats par type de question',
    'La comparaison des premier et dernier essais porte uniquement sur les mêmes séries refaites.',
    [text('Type de question', 32), number('Élèves'), number('Justes'), number('Sur'), rate(),
      number('Corrigées en reprise', 15), number('À reprendre', 14), number('Comparables', 15),
      number('Justes au premier essai', 18), number('Justes au dernier essai', 18)]);
  for (const r of rows) {
    const title = [r.course.levelTitle, r.course.code, r.course.title];
    chapters.rows.push([...title, students.length, r.active, r.read, r.reviewed, r.drafting, r.written, r.latest]);
    results.rows.push([...title, r.started, r.completed, r.total ? r.correct : null, r.total || null, ratio(r.correct, r.total), r.retry, r.corrected]);
  }
  for (const row of typesFor(students)) {
    types.rows.push([row.title, row.students, row.correct, row.total, ratio(row.correct, row.total),
      row.fixed, row.remaining, row.compared, row.compared ? row.first : null, row.compared ? row.last : null]);
  }
  return [chapters, results, types];
}

const progressUnits = {
  guide: 'Réponses renseignées', reading: 'Réponses renseignées', cards: 'Cartes comprises', critique: 'Étapes effectuées',
  self: 'Objectifs cochés', bac: 'Réponses renseignées', synthese: 'Étapes déclarées', notebook: 'Séances validées', path: 'Étapes validées',
  figure: 'Question réussie', workshop: 'Réponses justes',
};

function studentTables({ students, selected, level }) {
  const overview = sheet('eleves', 'Élèves', topics.class, 'Suivi individuel de la sélection',
    'Réussite sur les derniers quiz et séries complets. Activités avec TP, hors défis. Sans résultat, la case reste vide.',
    [...pupil, number('Cours ouverts'), number('Cours revus'), number('Activités finies', 13),
      number('Quiz finis'), number('Justes', 11), number('Sur', 10), rate(), number('Erreurs à reprendre', 15), date('Dernier travail')]);
  const tasks = sheet('consignes', 'Consignes', topics.tasks, 'Travail demandé à chaque groupe',
    'Une ligne par étape et par élève. Les travaux antérieurs comptent pour la consigne en cours.',
    [...pupil, text('Code', 11), text('Chapitre', 34), date('Date souhaitée', true),
      number('Ordre', 10), text('Étape demandée', 31), state('État de l’étape'), number('Étapes faites'), number('Sur', 10)]);
  const courses = sheet('cours', 'Cours', topics.lessons, 'Lecture des chapitres',
    'Un cours est revu si toutes ses parties ont été cochées ou si l’élève l’a déclaré revu.',
    [...pupil, ...subject, number('Parties lues', 14), number('Sur', 10), state('Lecture'), date('Dernier travail')]);
  const quizzes = sheet('quiz', 'Quiz', topics.quizzes, 'Quiz et séries de révision',
    'Les scores correspondent à des essais complets. La colonne « En cours » compte les réponses du nouvel essai.',
    [...pupil, ...subject, number('Essais finis'), number('Premier'), number('Meilleur'), number('Dernier'), number('Sur', 9),
      rate(), number('En cours'), date('Dernier travail')]);
  const errors = sheet('reprises', 'Reprises', topics.mistakes, 'Questions à retravailler',
    'Erreurs du dernier essai complet. Le rappel différé devient disponible 48 h après une correction réussie.',
    [...pupil, text('Code', 14), text('Chapitre ou série', 34), number('Question n°', 14),
      text('Type de question', 27), state('Correction'), state('Rappel différé', 23), number('Rappels tentés', 14)]);
  const attempts = sheet('essais', 'Essais', topics.results, 'Historique des essais complets',
    'Jusqu’aux dix derniers essais par série, sans les corrections ciblées. Le numéro conserve le rang réel.',
    [...pupil, ...subject, number('Essai n°'), date('Fin de l’essai'), number('Justes'), number('Sur'), rate()]);
  const activities = sheet('activites', 'Activités', topics.groups, 'Activités et travaux personnels',
    'Le suivi compte les réponses renseignées, les étapes ou les réussites selon l’activité. Les textes restent privés.',
    [...pupil, text('Niveau', 14), text('Code', 11), text('Activité', 22), text('Titre', 35), text('Unité', 23),
      number('Réalisé', 11), number('Sur', 9), state('État', 17), date('Dernier travail')]);
  const writing = sheet('syntheses', 'Synthèses', topics.writing, 'Terminale · Suivi des synthèses commencées',
    'Une ligne par dossier avec au moins une étape déclarée par l’élève. Ces déclarations incluent le travail sur papier. Aucun texte ni aucune note.',
    [...pupil, text('Dossier', 37), ...writingMilestones.map(label => state(label, 17)), state('Étape suivante', 21), date('Dernière déclaration')]);
  const challenges = sheet('defis', 'Défis', topics.events, 'Défis quotidiens',
    'Premier score de la journée pour les 28 derniers défis terminés par niveau. Les défis sont séparés des quiz.',
    [...pupil, text('Niveau', 16), date('Jour du défi', true), number('Justes'), number('Sur'), rate(),
      number('Réponses en cours', 15), date('Enregistrement')]);
  const copies = sheet('tp', 'TP', topics.lab, 'Copies de travaux pratiques',
    'Seule la dernière version de chaque copie figure ici. Le contenu et les commentaires ne sont pas exportés.',
    [...pupil, text('Travail pratique', 48), number('Version'), date('Dernier dépôt'), state('État de la copie')]);

  for (const { username, group, summary, work } of students) {
    const identity = [username, group];
    const complete = summary.rows.filter(row => quizRow(row) && row.grade);
    const sum = field => complete.reduce((n, row) => n + row[field], 0);
    const total = sum('total');
    const correct = sum('last');
    const remaining = complete.reduce((n, row) => n + row.remaining.length, 0);
    overview.rows.push([...identity, summary.courses, summary.reviewed, summary.done, summary.quizzes,
      total ? correct : null, total || null, ratio(correct, total), total ? remaining : null, summary.latest?.updatedAt]);
    if (inScope(work, selected, level)) {
      work.steps.forEach((step, index) => tasks.rows.push([...identity, work.course.code, work.course.title, work.due, index + 1,
        step.title, step.done ? 'Terminée' : step.started ? 'En cours' : 'À commencer', work.count, work.steps.length]));
    }
    for (const row of summary.rows) {
      const course = byId.get(lessonId(row));
      const code = course?.code || (row.kind === 'revision' ? 'Rév. ' + (row.level === 'terminale' ? 'Tle' : '1re') : '');
      const head = [...identity, row.levelLabel, code, row.title];
      if (row.kind === 'course') {
        courses.rows.push([...head, row.marked?.length || 0, row.total, row.finished ? 'Revu' : row.marked?.length ? 'En cours' : 'Consulté', row.updatedAt]);
      } else if (row.kind === 'daily') {
        if (row.pending) challenges.rows.push([...identity, row.levelLabel, row.day, null, row.total, null, row.pending.count, row.updatedAt]);
        for (const entry of [...row.days].reverse()) challenges.rows.push([...identity, row.levelLabel, entry.day,
          entry.score, row.total, ratio(entry.score, row.total), null, entry.at]);
      } else if (row.kind === 'submission') {
        copies.rows.push([...identity, row.title, row.version, row.updatedAt, row.detail]);
      } else if (quizRow(row)) {
        quizzes.rows.push([...head, row.attempts || 0, row.first, row.best, row.last, row.total,
          row.grade ? ratio(row.last, row.total) : null, row.pending?.count, row.updatedAt]);
        for (const [i, attempt] of (row.history || []).entries()) {
          attempts.rows.push([...head, row.attempts - row.history.length + i + 1, attempt.at, attempt.score, row.total, ratio(attempt.score, row.total)]);
        }
        for (const index of row.missed || []) {
          const fixed = row.corrected?.includes(index);
          const recall = row.recall?.[index];
          const type = questionTypes[catalog[row.key]?.types?.[index]];
          errors.rows.push([...identity, code, row.title, index + 1, type?.title,
            fixed ? 'Corrigée' : row.practiced?.includes(index) ? 'À retenter' : 'À reprendre',
            !recall ? null : recall.passed ? 'Réussi' : recall.tries ? 'À retenter' : 'Pas encore tenté', recall?.tries]);
        }
      } else {
        const scored = row.kind === 'figure' || row.kind === 'workshop';
        const value = scored ? row.last : row.marked?.length || 0;
        const status = row.retry ? 'À reprendre' : row.finished ? 'Terminée' : 'En cours';
        activities.rows.push([...identity, row.levelLabel, code, row.label, row.title, progressUnits[row.kind],
          value, row.total, status, row.updatedAt]);
        if (row.kind === 'synthese' && value) {
          const next = writingMilestones.find((_, i) => !row.marked.includes(i));
          writing.rows.push([...identity, row.title, ...writingMilestones.map((_, i) => row.marked.includes(i) ? 'Oui' : 'Non signalé'),
            next || 'Terminée', row.updatedAt]);
        }
      }
    }
  }
  return [overview, tasks, courses, quizzes, errors, attempts, activities, writing, copies, challenges];
}

export function classTables(selection) {
  const { students, chapters, level, selected } = selection;
  if (chapters) {
    const allowed = new Set(chapters.map(row => row.course.id));
    const scoped = students.map(({ summary }) => ({
      summary: { rows: summary.rows.filter(row => allowed.has(lessonId(row))) },
    }));
    return breakdown(scoped, chapters).filter(table => table.rows.length);
  }
  const touched = chapterSummaries(students, level).filter(row => selected ? row.course.id === selected.id : row.active);
  return [...studentTables(selection), ...breakdown(students, touched)].filter(table => table.rows.length);
}

export function asCsv(table) {
  const heading = table.columns.map(({ label, kind }) => label + (kind === 'time' ? ' (UTC)' : kind === 'rate' ? ' (%)' : ''));
  const values = table.rows.map(row => row.map((value, i) => {
    if (value == null || value === '') return '';
    if (table.columns[i].kind === 'rate') return percentageNumber(100 * value);
    return value;
  }));
  return [heading, ...values];
}

// L’ancien format détaillé reste disponible pour les traitements existants.
export function legacyCsv({ students, chapters, selected, level }) {
  return chapters ? chapterExport(chapters, students.length) : detailedCsv(students, selected, level);
}

function detailedCsv(students, selected, level) {
  const values = [['Pseudo', 'Groupe', 'Niveau', 'Type', 'Titre', 'Avancement', 'Premier', 'Dernier', 'Meilleur', 'Sur', 'Essais', 'Dernier travail (UTC)', 'Erreurs au premier essai', 'Erreurs au dernier essai', 'Corrigées en reprise',
    'Questions vérifiées après 48 h', 'Réponses retrouvées après 48 h', 'Nouvelles erreurs après 48 h',
    'Chapitre demandé', 'Étapes faites', 'Étapes restantes', 'Date souhaitée']];
  for (const { username, group, summary, work } of students) {
    const start = values.length;
    if (!summary.rows.length) values.push([username, group, selected?.levelTitle, '', selected?.title, 'Aucune activité']);
    for (const row of summary.rows) {
      const recall = recallCounts([row]);
      values.push([username, group, row.levelLabel, row.label, row.title, row.detail,
        row.first, row.last, row.best, row.grade ? row.total : null, row.attempts, row.updatedAt, row.firstMissed?.map(i => i + 1).join(', '),
        row.missed?.map(i => i + 1).join(', '), row.corrected?.map(i => i + 1).join(', '),
        ...(row.recall ? [recall.tried, recall.passed, recall.retry] : [])]);
    }
    if (inScope(work, selected, level)) for (let i = start; i < values.length; i++) {
      values[i].length = values[0].length - 4;
      values[i].push(work.course.title, work.count + '/' + work.steps.length, work.remaining.join(', '), work.due);
    }
  }
  return values;
}
