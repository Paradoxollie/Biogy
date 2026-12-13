import { catalog } from '../../../backend/learning/progress.mjs';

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
