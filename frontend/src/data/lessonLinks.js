import { catalog } from '../../../backend/learning/progress.mjs';
import { forCourse } from '../../../backend/learning/formulas.mjs';
import { synthesisCases, synthesisUrl } from './synthesisIndex';
import { revisionPdf } from './revisionPdf.mjs';

// Reconstruire les liens à partir du chapitre publié empêche de transmettre
// un paramètre de session, une reprise personnelle ou un code d’invitation.
const publicSites = ['https://biogy.netlify.app', 'https://biogy.vercel.app', 'https://imaginative-empanada-2acc34.netlify.app'];

export const publicSite = origin => publicSites.includes(origin) ? origin : publicSites[0];

const tabPaths = { guide: '?onglet=guide', bilan: '?onglet=bilan', quiz: '?onglet=quiz' };
const text = value => String(value).replace(/[*~^]/g, '').trim();

export function lessonLinks(lesson, tab, hash = '', sections = []) {
  const { course, guided, review } = lesson;
  const intro = [
    ['', 'Le cours'],
    [tabPaths.guide, 'Les activités guidées'],
    [tabPaths.bilan, 'La fiche bilan'],
    [tabPaths.quiz, 'Le quiz du chapitre'],
  ];
  if (catalog['figure:' + lesson.id]) intro.push(['#figure-interactive', 'La figure interactive']);
  if (catalog['critique:' + lesson.id]) intro.push(['#copie-commentee', 'La copie à corriger']);
  if (catalog['reading:' + lesson.id]) intro.push(['#fiche-lecture', 'La fiche de lecture']);
  if (forCourse(lesson.id).length) intro.push(['/formules?cours=' + lesson.id, 'Les formules du chapitre']);
  const groups = [
    ['Accès direct', intro],
    ['Parties du cours', course.parts.map((part, i) => [
      '#partie-' + (i + 1), 'Partie ' + (i + 1) + ' · ' + text(part.title),
    ])],
    ['Activités', guided.activities.map((activity, i) => [
      tabPaths.guide + '#activite-' + (i + 1), 'Activité ' + (i + 1) + ' · ' + text(activity.title),
    ])],
    ['Bilan', sections.map(({ id, title }) => [tabPaths.bilan + '#' + id, text(title)])],
  ];

  const base = hash === '#qcm' ? tabPaths.quiz : Object.hasOwn(tabPaths, tab) ? tabPaths[tab] : '';
  // Un lien qui vise une définition ou une question précise doit pouvoir être
  // transmis tel quel, sans ajouter les dizaines de lignes du glossaire au menu.
  const match = /^#(question|mot|exercice)-([1-9]\d*)$/.exec(hash);
  if (match) {
    const [, kind, number] = match;
    if (base === tabPaths.guide && kind === 'question' && number <= catalog['guide:' + lesson.id].total) {
      intro.unshift([base + hash, 'Activités · Question ' + number]);
    }
    if (base === tabPaths.bilan && kind === 'mot' && number <= review.vocabulary.length) {
      intro.unshift([base + hash, 'Définition · ' + text(review.vocabulary[number - 1].term)]);
    }
    if (base === tabPaths.bilan && kind === 'exercice' && number <= review.exercises.length) {
      intro.unshift([base + hash, 'Exercice ' + number]);
    }
  }
  const exact = groups.some(([, items]) => items.some(([suffix]) => suffix === base + hash));
  return { groups, initial: exact ? base + hash : base };
}

// Construire les choix à partir du catalogue. On ne reprend jamais l’URL
// courante, le contenu de la copie ou les paramètres d'une connexion.
export function writingLinks(id, mode, hash = '') {
  const found = synthesisCases.find(item => item.id === id);
  if (!found) return null;
  const exam = id === 'bleu' && mode === 'exam';
  const path = synthesisUrl(id);
  const guided = [path, 'Parcours guidé'];
  const timed = [path + '?mode=chrono', 'Synthèse en 30 min'];
  const groups = [['Synthèse', [guided, timed, [revisionPdf(id), 'Sujet de synthèse · PDF']]]];
  let initial = mode === 'chrono' ? timed[0] : path;
  if (id === 'bleu') {
    const partII = path + '?mode=bac';
    const questions = Array.from({ length: catalog['bac:bleu'].total }, (_, i) =>
      ['/bac/blanc#question-' + (i + 1), 'Question ' + (i + 1)]);
    groups.unshift(['Bac blanc', [
      ['/bac/blanc', 'Sujet complet · 3 h'], [partII, 'Question 17 · Synthèse'],
      [revisionPdf('blanc'), 'Sujet complet · PDF'],
    ]]);
    groups.push(['Partie I du bac blanc', questions]);
    if (exam) initial = questions.find(([url]) => url === '/bac/blanc' + hash)?.[0] || '/bac/blanc';
    else if (mode === 'bac') initial = partII;
  }
  groups.push(['Méthode', [[synthesisUrl(), 'Atelier de synthèse'], [revisionPdf('methode'), 'Fiche méthode · PDF']]]);
  return {
    item: { id: 'synthese-' + id, path: '', levelTitle: 'Terminale STL', code: exam ? 'Bac blanc' : 'Synthèse', title: found.title },
    menu: { groups, initial, prompt: 'Quel support ouvrir ?' },
  };
}
