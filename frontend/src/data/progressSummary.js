import { courseIndex, normalizeSearch } from './courseIndex';
import { workshopIndex } from './workshopIndex';
import { learningPathIndex, learningPathUrl } from './learningPathIndex';
import { catalog } from '../services/progress';
import { parisDay } from '../../../backend/learning/daily.mjs';
import { writingSteps, writingStepsFor } from '../../../backend/learning/writingTask.mjs';
import { synthesisCases, synthesisUrl, writingMilestones } from './synthesisIndex';

const courses = new Map(courseIndex.filter(c => c.content).map(c => [c.id, c]));
const linkedWorkshops = new Map(workshopIndex.map(item => [item.id, courseIndex.find(c => item.course.path === c.path)]));
const kinds = {
  course: 'Cours', self: 'Autoévaluation', quiz: 'Quiz', guide: 'Activités guidées', cards: 'Cartes', workshop: 'Atelier',
  critique: 'Copie commentée', figure: 'Figure interactive', reading: 'Fiche de lecture', daily: 'Défi du jour',
  revision: 'Série de révision', bac: 'Bac', synthese: 'Synthèse', path: 'Parcours', submission: 'TP', notebook: 'Carnet de projet',
};
const labels = { premiere: 'Première', terminale: 'Terminale' };
export const readingPath = lesson => '/actualites?lecture=ressources#fiche-' + lesson;
const formatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export function dateLabel(iso) {
  return iso && Number.isFinite(Date.parse(iso)) ? formatter.format(new Date(iso)) : '—';
}

function describe(key, data) {
  const [kind, id] = key.split(':');
  const spec = catalog[key];
  const course = courses.get(id);
  if (!spec || !data || !kinds[kind] || spec.total !== data.total) return null;
  const { level } = spec;
  const { marked = [], pending } = data;
  let title = course?.title;
  let path = course?.path;
  let detail = '';
  let finished = false;
  const grade = Number.isInteger(data.last);
  const remaining = (data.missed || []).filter(index => !data.corrected?.includes(index));
  const retry = remaining.length > 0 || (kind === 'cards' && data.seen?.length > marked.length);
  if (kind === 'course') {
    finished = data.reviewed || marked.length === data.total;
    detail = marked.length ? `${marked.length}/${data.total} parties lues` : 'Consulté';
    if (data.reviewed) detail += ' · marqué comme revu';
    if (marked.length && marked.length < data.total) {
      const firstUnread = Array.from({ length: data.total }, (_, i) => i).find(i => !marked.includes(i));
      if (!data.reviewed) path += '#partie-' + (firstUnread + 1);
    }
  } else if (kind === 'daily') {
    title = 'Défis de ' + labels[level];
    path = '/quiz/defi?niveau=' + level;
    const last = data.days?.at(-1);
    finished = !pending && Boolean(last);
    const when = data.day?.split('-').reverse().join('/');
    detail = pending ? when + ' · ' + pending.count + '/' + data.total + ' réponses' :
      when + ' · ' + last?.score + '/' + data.total + ' au premier essai';
  } else if (kind === 'figure') {
    title = spec.title;
    path += '#figure-interactive';
    finished = data.last === 1;
    detail = finished ? (data.first === 1 ? 'Réussie au premier essai' : 'Réussie en ' + data.attempts + ' essais')
      : data.attempts ? 'À reprendre · ' + data.attempts + (data.attempts > 1 ? ' essais' : ' essai') : 'Manipulée · question à faire';
  } else if (spec.expected) {
    if (kind === 'quiz') path += '?onglet=quiz';
    if (kind === 'workshop') {
      title = workshopIndex.find(w => w.id === id)?.title;
      path = '/laboratoire/entrainement/' + id;
    }
    if (kind === 'revision') {
      title = 'Calculs et interprétation de données';
      path = '/revisions?mode=quiz&niveau=' + level;
    }
    finished = grade && !pending;
    detail = pending ? `En cours · ${pending.count}/${data.total}` :
      `${data.last}/${data.total} · ${data.attempts} essai${data.attempts > 1 ? 's' : ''}`;
  } else {
    finished = marked.length === data.total;
    if (kind === 'guide') {
      path += '?onglet=guide';
      if (marked.length && !finished) {
        const firstBlank = Array.from({ length: data.total }, (_, i) => i).find(i => !marked.includes(i));
        path += '#question-' + (firstBlank + 1);
      }
      detail = 'réponses rédigées';
    }
    if (kind === 'self') { path += '?onglet=bilan#autoevaluation'; detail = 'objectifs cochés'; }
    if (kind === 'reading') {
      title = spec.title;
      path = readingPath(id);
      detail = 'réponses rédigées · ' + spec.source;
    }
    if (kind === 'critique') {
      path += '#copie-commentee';
      detail = finished ? 'Réponse rédigée et comparée' : marked.includes(0) ? 'Réponse rédigée, comparaison à faire' : 'Réponse à rédiger';
    }
    if (kind === 'cards') {
      path = `/revisions?mode=cartes&niveau=${level}&cours=${id}`;
      detail = `comprises · ${(data.seen?.length || 0) - marked.length} à revoir`;
    }
    if (kind === 'path') {
      const entry = learningPathIndex.find(x => level + '-' + x.id === id);
      title = entry?.title;
      const step = Array.from({ length: data.total }, (_, i) => i).find(i => !marked.includes(i));
      path = learningPathUrl(level, entry?.id, finished ? 'bilan' : step + 1);
      const written = data.written ?? Object.values(data.stages || {}).filter(item => item.written).length;
      detail = 'étapes validées · ' + written + (written > 1 ? ' réponses rédigées' : ' réponse rédigée');
    }
    if (kind === 'notebook') {
      title = id === 'libre' ? 'Sujet de mon équipe' : 'Enquête sur le raisin';
      path = '/projets/carnet' + (id === 'libre' ? '?sujet=libre' : '');
      const step = Array.from({ length: data.total }, (_, i) => i).find(i => !marked.includes(i));
      if (step !== undefined) path += '#projet-' + (step + 1);
      detail = 'séances validées' + (marked.length && !finished ? ' · ' + marked.map(i => 'séance ' + (i + 1)).join(', ') : '');
    }
    if (kind === 'synthese') {
      title = synthesisCases.find(item => item.id === id)?.title;
      path = synthesisUrl(id);
      detail = 'étapes déclarées';
      if (marked.length) detail += ' · ' + writingMilestones.filter((_, i) => marked.includes(i)).join(', ');
    }
    if (kind === 'bac') {
      title = { pommes: 'Conservation des pommes', lactose: 'Lait et lactose', bleu: 'Bac blanc · La couleur bleue · Partie I' }[id];
      path = id === 'bleu' ? '/bac/blanc' : '/bac?dossier=' + id;
      const firstBlank = Array.from({ length: data.total }, (_, i) => i).find(i => !marked.includes(i));
      if (firstBlank !== undefined) path += '#question-' + (firstBlank + 1);
      detail = 'réponses rédigées';
    }
    if (kind !== 'critique') detail = `${marked.length}/${data.total} ${detail}`;
  }
  if (data.corrected?.length) detail += data.missed.length === 1 ? ' · erreur corrigée' :
    ' · ' + data.corrected.length + '/' + data.missed.length + ' erreurs corrigées';
  return { ...data, key, kind, title, path, detail, grade, retry, remaining, finished, level, label: kinds[kind], levelLabel: labels[level] };
}

function belongsToLesson(key, lesson) {
  const [kind, id] = key.split(':');
  if (kind === 'workshop') return workshopIndex.find(w => w.id === id)?.course.path === lesson.path;
  if (kind === 'notebook') return lesson.id === 'l1-projet';
  return id === lesson.id;
}

// Inclure le code et l’intitulé du cours même quand l’activité a son propre titre.
export function searchRecords(entries, query) {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  if (!words.length) return entries;
  return entries.filter(row => {
    const id = row.key.split(':')[1];
    const lesson = row.kind === 'workshop' ? linkedWorkshops.get(id) : courses.get(row.kind === 'notebook' ? 'l1-projet' : id);
    const code = normalizeSearch(lesson?.code);
    const haystack = normalizeSearch([code, code.replaceAll(' ', ''), lesson?.title, row.levelLabel, row.title, row.label].join(' '));
    return words.every(word => haystack.includes(word));
  });
}

export function progressSummary({ records = {}, submissions = [] }, level = '', lesson = null) {
  const rows = Object.entries(records)
    .filter(([key]) => !lesson || belongsToLesson(key, lesson))
    .map(([key, data]) => describe(key, data)).filter(Boolean);
  for (const copy of (lesson ? [] : submissions)) {
    rows.push({
      key: 'submission:' + copy.activityId, title: copy.activityTitle, label: 'TP', kind: 'submission',
      path: '/mes-copies' + (copy._id ? '#copie-' + copy._id : ''),
      teacherPath: '/admin?onglet=lab' + (copy._id ? '&copie=' + encodeURIComponent(copy._id) : ''),
      updatedAt: copy.lastSubmittedAt, version: copy.version, level: 'premiere', levelLabel: 'Première', finished: true,
      detail: ({ 'follow-up': 'À reprendre', reviewed: 'Corrigé', submitted: 'Envoyé' })[copy.review?.status] || 'Envoyé',
      retry: copy.review?.status === 'follow-up',
    });
  }
  const visible = rows.filter(r => !level || level === r.level)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const read = visible.filter(row => row.kind === 'course');
  const quizzes = visible.filter(row => ['quiz', 'revision'].includes(row.kind) && row.grade);
  const activities = visible.filter(row => !['quiz', 'course', 'revision', 'daily'].includes(row.kind));
  const corrected = quizzes.reduce((n, item) => n + (item.corrected?.length || 0), 0);
  const score = quizzes.reduce((total, item) => total + item.last, 0);
  const possible = quizzes.reduce((total, item) => total + item.total, 0);
  return {
    corrected, rows: visible, latest: visible[0], courses: read.length, reviewed: read.filter(row => row.finished).length,
    quizzes: quizzes.length, correct: score, possible, score: possible ? score * 100 / possible : null,
    activities: activities.length, done: activities.filter(row => row.finished).length,
    retry: visible.filter(row => row.retry),
    pending: visible.filter(row => !row.finished && (row.kind !== 'daily' || row.day === parisDay())),
  };
}

// Le lien de reprise dépend du travail encore utile, et non du meilleur score.
export function studyAction(row) {
  const { path, kind, pending, remaining = [], total, marked = [] } = row;
  if (kind === 'daily' && row.day !== parisDay()) return { path, label: 'Défi du jour', hint: row.detail };
  if (kind === 'daily' && row.finished) return { path, label: 'Voir le bilan', hint: row.detail };
  if (pending) return { path, label: 'Reprendre', hint: `Question ${pending.count + 1} sur ${total}` };
  if (kind === 'submission') return { path, label: 'Voir ma copie', hint: row.detail };
  if (row.retry && ['quiz', 'revision', 'cards'].includes(kind)) {
    const count = kind === 'cards' ? row.seen.length - marked.length : remaining.length;
    return {
      path: path + '&reprise=1', label: kind === 'cards' ? 'Revoir les cartes' : 'Reprendre mes erreurs',
      hint: count + (kind === 'cards' ? (count === 1 ? ' carte à revoir' : ' cartes à revoir') :
        count === 1 ? ' erreur à reprendre' : ' erreurs à reprendre'),
    };
  }
  if (kind === 'workshop') return { path, label: row.retry ? 'Revoir l’atelier' : 'Voir le bilan', hint: row.detail };
  if (kind === 'figure') return { path, label: row.finished ? 'Revoir la figure' : 'Reprendre la figure', hint: row.detail };
  if (row.grade) return { path, label: 'Refaire', hint: row.detail };
  const blank = Array.from({ length: total }, (_, i) => i).find(i => !marked.includes(i));
  if (!row.finished && kind === 'course') {
    return { path, label: marked.length ? 'Poursuivre' : 'Lire', hint: `Partie ${blank + 1} sur ${total}` };
  }
  if (!row.finished && ['guide', 'bac', 'reading'].includes(kind)) return { path, label: 'Continuer', hint: `Question ${blank + 1} sur ${total}` };
  if (!row.finished && kind === 'notebook') return { path, label: 'Continuer', hint: `Séance ${blank + 1} sur ${total}` };
  return { path, label: row.finished ? 'Relire' : 'Reprendre', hint: row.detail };
}

export function nextStudyStep(summary) {
  // D’abord la série interrompue, puis la correction d’erreurs. Lorsque tout
  // est terminé, proposer un quiz associé à une leçon déjà travaillée.
  const row = summary.pending.find(item => item.pending) || summary.retry[0] || summary.pending[0];
  if (row) return { ...row, ...studyAction(row) };
  const completed = new Set(summary.rows.map(item => item.key));
  for (const item of summary.rows) {
    if (!['course', 'guide', 'self', 'cards', 'critique', 'figure', 'reading'].includes(item.kind)) continue;
    const id = item.key.split(':')[1];
    if (completed.has('quiz:' + id) || !courses.has(id)) continue;
    return { title: item.title, label: 'Tester mes connaissances', hint: 'Quiz du chapitre',
      path: courses.get(id).path + '?onglet=quiz' };
  }
  return null;
}

// Une voix par élève et par série. Ceux qui n'ont pas encore fini ne sont pas notés.
export function difficultQuizzes(summaries) {
  const groups = new Map();
  for (const summary of summaries) {
    for (const row of summary.rows) {
      if (!row.grade || !['quiz', 'revision'].includes(row.kind)) continue;
      const group = groups.get(row.key) || { ...row, count: 0, correct: 0, errors: new Map(), repairs: new Map() };
      group.count += 1;
      group.correct += row.last;
      for (const index of row.missed) group.errors.set(index, (group.errors.get(index) || 0) + 1);
      for (const index of row.corrected || []) group.repairs.set(index, (group.repairs.get(index) || 0) + 1);
      groups.set(row.key, group);
    }
  }
  return [...groups.values()].filter(g => g.errors.size).map(g => {
    const outstanding = ([i, total]) => total - (g.repairs.get(i) || 0);
    const ordered = [...g.errors].sort((a, b) => outstanding(b) - outstanding(a) || b[1] - a[1] || a[0] - b[0]);
    return {
      ...g, rate: 100 * g.correct / (g.total * g.count),
      hardest: ordered[0], indices: ordered.map(([i]) => i), toReview: outstanding(ordered[0]),
    };
  }).sort((a, b) => b.toReview - a.toReview || a.rate - b.rate || b.count - a.count);
}

// Seulement les élèves du filtre courant et leur dernier quiz entier. On
// conserve le choix initial après une reprise pour suivre le raisonnement.
export function questionFollowUp(students, key) {
  const questions = new Map();
  for (const { _id, username, summary } of students) {
    const quiz = summary.rows.find(r => r.key === key && r.grade);
    if (!quiz) continue;
    for (const i of quiz.missed) {
      if (!questions.has(i)) questions.set(i, new Map());
      const byOption = questions.get(i);
      const option = quiz.wrongOptions?.[i] ?? null;
      if (!byOption.has(option)) byOption.set(option, { option, open: [], fixed: [] });
      const target = quiz.corrected?.includes(i) ? 'fixed' : 'open';
      const recall = quiz.recall?.[i];
      byOption.get(option)[target].push({ _id, username, ...(recall?.tries && { recall }) });
    }
  }
  return new Map([...questions].map(([i, groups]) => [i, [...groups.values()].sort((a, b) =>
    b.open.length - a.open.length || b.fixed.length - a.fixed.length)]));
}

export function classSummary(students) {
  const count = students.length;
  const active = students.filter(s => s.summary.rows.length).length;
  const started = students.filter(s => s.summary.rows.some(r => r.kind === 'quiz' || r.kind === 'revision')).length;
  const completed = students.filter(s => s.summary.quizzes).length;
  const results = students.flatMap(s => s.summary.rows.filter(r => ['quiz','revision'].includes(r.kind) && r.grade));
  const attempts = results.filter(r => r.attempts > 1);
  const possible = attempts.reduce((sum, row) => sum + row.total, 0);
  const recomputedRate = field => possible ? 100 * attempts.reduce((sum, row) => sum + row[field], 0) / possible : null;
  return {
    count, active, started, completed, notStarted: count - active,
    repeats: attempts.length, firstRate: recomputedRate('first'), lastRate: recomputedRate('last'),
  };
}

export const taskSteps = [
  { id: 'course', title: 'Lire le cours', help: 'Toutes les parties lues ou cours marqué comme revu.' },
  { id: 'figure', title: 'Interpréter la figure', help: 'Réussir la question sous la figure interactive. Plusieurs essais sont possibles.' },
  { id: 'critique', title: 'Corriger une copie', help: 'Rédiger une correction de la réponse fictive et la comparer au corrigé.' },
  { id: 'guide', title: 'Rédiger les activités', help: 'Une réponse par question. Les textes restent sur l’appareil.' },
  { id: 'reading', title: 'Faire la fiche de lecture', help: 'Lire le dossier de référence et répondre aux trois questions. Les textes restent sur l’appareil.' },
  { id: 'cards', title: 'Revoir les cartes', help: 'Chaque carte doit avoir été évaluée au moins une fois.' },
  { id: 'quiz', title: 'Terminer le quiz', help: 'Un essai complet, quel que soit le score.' },
  { id: 'retry', title: 'Corriger les erreurs', help: 'Réussir les questions manquées du dernier quiz, sans modifier le score initial.' },
];

export const writingTaskSteps = [
  { id: 'exam', title: 'Renseigner la partie I', help: 'Écris tes réponses aux 16 questions du bac blanc. Seules les questions renseignées sont signalées.' },
  { id: 'draft', title: 'Rédiger un premier jet', help: 'Rédige ton paragraphe, puis conserve-le pour le relire. Tu peux aussi déclarer une copie sur papier.' },
  { id: 'proofread', title: 'Relire la synthèse', help: 'Après le premier jet, vérifie chaque critère puis valide ta relecture.' },
  { id: 'rewrite', title: 'Réécrire la synthèse', help: 'Une fois ta relecture validée, améliore ta réponse et confirme la réécriture.' },
];

function writingProgress(task, records, allowed) {
  if (task.part != null || task.activity != null || !Array.isArray(task.steps) || !task.steps.length ||
    new Set(task.steps).size !== task.steps.length || task.steps.some(step => !allowed.includes(step))) return null;
  const item = synthesisCases.find(c => task.lesson === 'synthese:' + c.id);
  if (!item) return null;
  const full = task.steps.includes('exam');
  const course = { id: task.lesson, levelId: 'terminale', levelTitle: 'Terminale STL',
    code: full ? 'Bac blanc' : 'Synthèse', title: item.title, path: full ? '/bac/blanc' : synthesisUrl(item.id) };
  const marked = describe(task.lesson, records[task.lesson])?.marked || [];
  const steps = writingTaskSteps.filter(step => task.steps.includes(step.id)).map(step => {
    if (step.id === 'exam') {
      const exam = describe('bac:bleu', records['bac:bleu']);
      const n = exam?.marked?.length || 0;
      const total = catalog['bac:bleu'].total;
      return { ...step, path: exam?.path || '/bac/blanc', done: n === total, started: n > 0,
        detail: n + '/' + total + ' réponses renseignées' };
    }
    const index = writingSteps.indexOf(step.id);
    const done = marked.includes(index);
    const waiting = ['Premier jet à rédiger', 'Relecture à valider', 'Réécriture à terminer'];
    const detail = done ? writingMilestones[index] + (index ? ' déclarée' : ' déclaré') : waiting[index];
    return { ...step, path: synthesisUrl(item.id) + (full ? '?mode=bac' : ''), done, started: marked.length > 0, detail };
  });
  return taskState(task, course, steps);
}

function taskState(task, course, steps) {
  if (!steps.length) return null;
  const count = steps.filter(s => s.done).length;
  return { ...task, course, steps, count, started: steps.some(s => s.started), finished: count === steps.length,
    remaining: steps.filter(s => !s.done).map(s => s.title), next: steps.find(s => !s.done) };
}

const dueFormatter = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
export function taskDate(due) {
  return due ? 'Pour le ' + dueFormatter.format(new Date(due + 'T12:00:00Z')) : 'Sans date limite';
}

// Les lectures, rédactions et cartes restent déclaratives. L’étape de reprise
// utilise les corrections validées séparément du dernier score complet.
export function taskProgress(task, records = {}) {
  const writing = writingStepsFor(task?.lesson);
  if (writing) return writingProgress(task, records, writing);
  const course = courses.get(task?.lesson);
  if (!course || !Array.isArray(task.steps)) return null;
  if (task.steps.some(step => step !== 'retry' && !catalog[step + ':' + course.id])) return null;
  const { part, activity } = task;
  const sizes = catalog['guide:' + course.id].sizes;
  if (part != null && (!Number.isInteger(part) || part < 1 || part > catalog['course:' + course.id].total)) return null;
  if (activity != null && (!Number.isInteger(activity) || activity < 1 || activity > sizes.length)) return null;
  const steps = taskSteps.filter(s => task.steps.includes(s.id)).map(step => {
    const kind = step.id === 'retry' ? 'quiz' : step.id;
    const key = kind + ':' + course.id;
    const row = describe(key, records[key]);
    const total = catalog[key].total;
    let path = row?.path || course.path;
    let done = Boolean(row?.finished);
    let started = Boolean(row);
    let { title, help } = step;
    let detail = '';
    if (kind === 'course' && part) {
      title = 'Lire la partie ' + part;
      help = 'Coche la partie ' + part + ' à la fin de ta lecture.';
      done = Boolean(row?.reviewed || row?.marked?.includes(part - 1));
      detail = done ? 'Partie lue' : 'Partie ' + part + ' sur ' + total;
      path = course.path + '#partie-' + part;
    } else if (kind === 'course') {
      detail = row?.reviewed ? 'Cours revu' : (row?.marked?.length || 0) + '/' + total + ' parties lues';
    } else if (kind === 'figure') {
      path = course.path + '#figure-interactive';
      detail = row?.detail || catalog[key].title;
    } else if (kind === 'critique') {
      path = course.path + '#copie-commentee';
      detail = done ? 'Réponse comparée' : row?.marked?.includes(0) ? 'Comparer ma réponse' : 'Réponse à rédiger';
    } else if (kind === 'guide' && activity) {
      const start = sizes.slice(0, activity - 1).reduce((a, b) => a + b, 0);
      const size = sizes[activity - 1];
      const pending = Array.from({ length: size }, (_, i) => start + i).filter(i => !row?.marked?.includes(i));
      const written = size - pending.length;
      done = !pending.length;
      started = written > 0;
      title = 'Rédiger l’activité ' + activity;
      help = 'Réponds aux questions de cette activité. Tes textes restent sur cet appareil.';
      detail = written + '/' + size + ' réponses rédigées · ' +
        (size === 1 ? 'Q' + (start + 1) : 'Q' + (start + 1) + ' à Q' + (start + size));
      path = course.path + '?onglet=guide#' + (started && !done ? 'question-' + (pending[0] + 1) : 'activite-' + activity);
    } else if (kind === 'guide') {
      if (!row) path += '?onglet=guide';
      detail = (row?.marked?.length || 0) + '/' + total + ' réponses rédigées';
    } else if (kind === 'reading') {
      path = readingPath(course.id);
      detail = row?.detail || catalog[key].title + ' · ' + catalog[key].source;
    } else if (kind === 'cards') {
      path = '/revisions?mode=cartes&niveau=' + course.levelId + '&cours=' + course.id;
      done = row?.seen?.length === total;
      detail = (row?.seen?.length || 0) + '/' + total + ' cartes vues';
    } else {
      path = course.path + '?onglet=quiz';
      done = Boolean(row?.grade);
      detail = done ? row.last + '/' + total + ' au dernier essai' : row?.pending ? row.detail : total + ' questions';
      if (step.id === 'retry') {
        done = done && !row.remaining.length;
        if (row?.grade && !done) path = studyAction(row).path;
        detail = !row?.grade ? 'Après le quiz' : done ? 'Aucune erreur à reprendre' : studyAction(row).hint;
      }
    }
    return { ...step, title, help, detail, path, done, started };
  });
  return taskState(task, course, steps);
}
