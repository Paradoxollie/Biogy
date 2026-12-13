import { describe, expect, test } from 'vitest';
import { courseIndex } from './courseIndex';
import { curriculumLink } from './curriculumLink';
import { loadAllLessons } from './lessonRegistry';
import { modelLoaders } from '../components/lesson/modelLoaders';
import { figureChecks } from './figureChecks';
import { lessonLinks, publicSite } from './lessonLinks';

// Validation des leçons de Première et Terminale au format 2 : chaque leçon doit être
// complète, cohérente et rattachée à un chapitre ou une sous-partie existante.

const BLOCK_TYPES = new Set(['p', 'definition', 'retenir', 'example', 'warning', 'note', 'list', 'steps', 'formula', 'table', 'compare', 'cards', 'flow', 'figure', 'video', 'scale', 'lineModel', 'graph', 'critique', 'explore']);
const IMAGE_KINDS = new Set(['photo', 'micro', 'schema', 'pencil']);
const nonEmpty = (value) => (Array.isArray(value) ? value.length > 0 && value.every(nonEmpty) : typeof value === 'string' && value.trim().length > 0);

function checkImage(image, where) {
  expect(image, `${where} : image manquante`).toBeTruthy();
  expect(nonEmpty(image.src), `${where} : src manquant`).toBe(true);
  if (image.small) {
    expect(nonEmpty(image.small)).toBe(true);
    expect(image.width).toBeGreaterThan(720);
    expect(image.small).not.toBe(image.src);
  }
  expect(nonEmpty(image.alt), `${where} : texte alternatif manquant`).toBe(true);
  expect(IMAGE_KINDS.has(image.kind), `${where} : kind invalide (${image.kind})`).toBe(true);
}

function checkBlock(block, where) {
  expect(BLOCK_TYPES.has(block.type), `${where} : type de bloc inconnu « ${block.type} »`).toBe(true);
  switch (block.type) {
    case 'explore':
      expect(Object.hasOwn(modelLoaders, block.model)).toBe(true);
      expect(nonEmpty(block.instruction) && nonEmpty(block.title)).toBe(true);
      break;
    case 'critique':
      for (const field of ['title', 'context', 'claim', 'prompt', 'analysis', 'rewrite']) {
        expect(nonEmpty(block[field]), where + ' · ' + field).toBe(true);
      }
      expect(Array.isArray(block.analysis)).toBe(true);
      expect(block.analysis.length).toBeGreaterThanOrEqual(2);
      expect(block.prompt.endsWith('?')).toBe(true);
      expect(block.claim).not.toBe(block.rewrite);
      break;
    case 'p': case 'example': case 'warning': case 'note':
      expect(nonEmpty(block.text), `${where} : texte vide`).toBe(true); break;
    case 'definition':
      expect(nonEmpty(block.term) && nonEmpty(block.text), `${where} : définition incomplète`).toBe(true); break;
    case 'retenir':
      expect(nonEmpty(block.text) || nonEmpty(block.items), `${where} : « À retenir » vide`).toBe(true); break;
    case 'list': case 'steps':
      expect(Array.isArray(block.items) && block.items.length > 0, `${where} : liste vide`).toBe(true); break;
    case 'formula':
      expect(nonEmpty(block.expression), `${where} : formule vide`).toBe(true); break;
    case 'graph':
      expect(block.head).toHaveLength(2);
      expect(block.rows.every(([label, number]) => nonEmpty(label) && Number.isFinite(number) && number >= 0)).toBe(true);
      expect(block.rows.some(([, number]) => number > 0)).toBe(true);
      // Un graphique propose aussi la vue tableau.
      // falls through
    case 'table':
      expect(block.head?.length > 0 && block.rows?.length > 0, `${where} : tableau vide`).toBe(true);
      expect(block.head.every(nonEmpty), where + ' · en-tête de colonne manquant').toBe(true);
      block.rows.forEach((row, index) => expect(row.length, `${where} : ligne ${index + 1} du tableau incomplète`).toBe(block.head.length));
      break;
    case 'compare':
      expect(block.columns?.length >= 2, `${where} : comparaison incomplète`).toBe(true); break;
    case 'cards':
      expect(block.items?.length > 0, `${where} : cartes vides`).toBe(true); break;
    case 'flow':
      expect(block.steps?.length >= 2, `${where} : schéma de flux trop court`).toBe(true); break;
    case 'figure':
      checkImage(block.image, where);
      expect(nonEmpty(block.caption), `${where} : légende de figure manquante`).toBe(true);
      break;
    case 'video':
      expect(/^https:\/\//.test(block.url), `${where} : lien vidéo invalide`).toBe(true); break;
    default:
  }
}

const lessons = await loadAllLessons();
const index = courseIndex.filter(item => item.content);
const ids = Object.keys(lessons);

test('les cours et le sommaire correspondent pour les deux niveaux', () => {
  expect(ids.sort()).toEqual(index.map(item => item.id).sort());
  expect(index.filter(item => item.levelId === 'premiere').length).toBeGreaterThanOrEqual(37);
  expect(index.filter(item => item.levelId === 'terminale').length).toBeGreaterThanOrEqual(18);
});

test('chaque chapitre renvoie au début du module dans le programme officiel', () => {
  const modules = new Set();
  for (const item of index) {
    const ref = curriculumLink(item.id);
    expect(ref, item.id).toBeTruthy();
    expect(ref.refId.startsWith(item.levelId + '-')).toBe(true);
    expect(ref.url).toMatch(/^https:\/\/eduscol\.education\.gouv\.fr\/.*\.pdf#page=[1-9]\d?$/);
    modules.add(ref.refId + '/' + ref.code);
  }
  expect(modules.size).toBe(12 + 6 + 18);
  expect(curriculumLink('c8b-spectrophotometrie')).toMatchObject({ code: '8', page: 18 });
  expect(curriculumLink('bb1-1-se-nourrir')).toMatchObject({ code: '01', page: 5 });
  expect(curriculumLink('s2-immunite')).toMatchObject({ code: 'S2', page: 13 });
  expect(curriculumLink('inconnu')).toBeNull();
});

test('les quiz de chapitre proposent des énoncés distincts et autonomes', () => {
  const stems = new Set();
  for (const id of ids) {
    for (const item of lessons[id].review.quiz) {
      const stem = item.question.trim().toLowerCase();
      expect(nonEmpty(stem)).toBe(true);
      expect(stems.has(stem), id + ' · ' + stem).toBe(false);
      expect(stem).not.toMatch(/dans ce scénario|du modèle de l’activité/);
      stems.add(stem);
    }
  }
});

test('le partage cible les parties et questions publiées dans chaque chapitre', () => {
  for (const lesson of Object.values(lessons)) {
    const parts = lesson.course.parts.length;
    const activities = lesson.guided.activities.length;
    const questions = lesson.guided.activities.reduce((sum, a) => sum + a.questions.length, 0);
    const link = (tab, hash) => lessonLinks(lesson, tab, hash).initial;
    expect(link('cours', '#partie-' + parts)).toBe('#partie-' + parts);
    expect(link('cours', '#partie-' + (parts + 1))).toBe('');
    expect(link('cours', '#figure-interactive')).toBe(figureChecks[lesson.id] ? '#figure-interactive' : '');
    expect(link('cours', '#copie-commentee')).toBe('#copie-commentee');
    expect(link('guide', '#activite-' + activities)).toBe('?onglet=guide#activite-' + activities);
    expect(link('guide', '#question-' + questions)).toBe('?onglet=guide#question-' + questions);
    expect(link('guide', '#question-' + (questions + 1))).toBe('?onglet=guide');
    expect(link('bilan', '#mot-1')).toBe('?onglet=bilan#mot-1');
    expect(link('bilan', '#exercice-1')).toBe('?onglet=bilan#exercice-1');
  }
});

test('les paramètres personnels restent hors du lien de partage', () => {
  const lesson = lessons['c8b-spectrophotometrie'];
  expect(publicSite('http://127.0.0.1:4178')).toBe('https://biogy.netlify.app');
  expect(publicSite('https://biogy.vercel.app')).toBe('https://biogy.vercel.app');
  expect(publicSite('https://biogy.netlify.app.example.org')).toBe('https://biogy.netlify.app');
  expect(lessonLinks(lesson, 'guide', '#question-1&classe=exemple').initial).toBe('?onglet=guide');
  expect(lessonLinks(lesson, 'quiz', '#classe=exemple').initial).toBe('?onglet=quiz');
  expect(lessonLinks(lesson, 'bilan', '#question-1').initial).toBe('?onglet=bilan');
  expect(lessonLinks(lesson, 'inconnu', '#qcm').initial).toBe('?onglet=quiz');
  expect(lessonLinks(lesson, 'toString', '#classe=exemple').initial).toBe('');
});

describe.each(index.map(item => [item.id, lessons[item.id], item.levelId]))('Leçon %s', (id, lesson, level) => {
  const terminale = level === 'terminale';
  test('est rattachée au programme et chargée sous son identifiant', () => {
    expect(lesson?.version, 'version: 2 manquante').toBe(2);
    expect(lesson.id, 'l’id doit être identique au nom du fichier').toBe(id);
  });

  test('introduction complète', () => {
    expect(nonEmpty(lesson.hook?.question), 'accroche manquante').toBe(true);
    expect(lesson.objectives?.length, 'objectifs').toBeGreaterThanOrEqual(3);
    if (lesson.hook.image) checkImage(lesson.hook.image, 'accroche');
  });

  test('cours structuré en parties', () => {
    const parts = lesson.course?.parts || [];
    const figures = parts.flatMap(p => p.blocks).filter(b => ['explore', 'scale', 'lineModel'].includes(b.type));
    const check = figureChecks[id];
    expect(figures.length).toBe(check ? 1 : 0);
    if (check) {
      expect(nonEmpty(check.title) && nonEmpty(check.paper) && nonEmpty(check.question)).toBe(true);
      expect(check.choices).toHaveLength(3);
      expect(new Set(check.choices).size).toBe(3);
      expect(nonEmpty(check.choices[check.answer])).toBe(true);
      expect(nonEmpty(check.feedback)).toBe(true);
      expect(new Set(check.feedback).size).toBe(3);
    }
    expect(parts.flatMap(p => p.blocks).filter(b => b.type === 'critique')).toHaveLength(1);
    expect(parts.length, 'nombre de parties').toBeGreaterThanOrEqual(2);
    parts.forEach((part, partIndex) => {
      expect(nonEmpty(part.title), `partie ${partIndex + 1} sans titre`).toBe(true);
      expect(part.blocks?.length, `partie ${partIndex + 1} vide`).toBeGreaterThan(0);
      part.blocks.forEach((block, blockIndex) => checkBlock(block, `partie ${partIndex + 1}, bloc ${blockIndex + 1}`));
      if (!terminale) expect(part.blocks.some((block) => block.type === 'retenir'), `partie ${partIndex + 1} sans « À retenir »`).toBe(true);
    });
  });

  test('travail guidé exploitable', () => {
    const activities = lesson.guided?.activities || [];
    expect(activities.length, 'activités').toBeGreaterThanOrEqual(terminale ? 3 : 2);
    expect(new Set(activities.map(a => a.title)).size).toBe(activities.length);
    if (terminale) {
      expect(activities.at(-1).questions.length).toBeGreaterThanOrEqual(3);
      expect(activities.at(-1).documents[0].source).toBeTruthy();
    }
    activities.forEach((activity, index) => {
      const where = `activité ${index + 1}`;
      if (terminale) {
        expect(activity.questions.length).toBeGreaterThanOrEqual(2);
        expect(activity.questions.every(q => nonEmpty(q.hint))).toBe(true);
      }
      expect(nonEmpty(activity.title), `${where} sans titre`).toBe(true);
      expect(activity.questions?.length, `${where} sans question`).toBeGreaterThan(0);
      (activity.documents || []).forEach((doc, docIndex) => {
        if (doc.image) checkImage(doc.image, `${where}, document ${docIndex + 1}`);
        (doc.blocks || []).forEach((block, blockIndex) => checkBlock(block, `${where}, document ${docIndex + 1}, bloc ${blockIndex + 1}`));
        expect(nonEmpty(doc.text) || doc.image || doc.blocks?.length || doc.link, `${where}, document ${docIndex + 1} vide`).toBeTruthy();
      });
      activity.questions.forEach((question, qIndex) => {
        expect(nonEmpty(question.text), `${where}, question ${qIndex + 1} vide`).toBe(true);
        expect(nonEmpty(question.answer), `${where}, question ${qIndex + 1} sans correction`).toBe(true);
      });
    });
  });

  test('bilan complet', () => {
    const review = lesson.review || {};
    expect(review.keyPoints?.length, 'points essentiels').toBeGreaterThanOrEqual(3);
    expect(review.vocabulary?.length, 'vocabulaire').toBeGreaterThanOrEqual(5);
    expect(review.selfCheck?.length, 'autoévaluation').toBeGreaterThanOrEqual(3);
    expect(review.quiz?.length, 'QCM').toBeGreaterThanOrEqual(8);
    expect(review.exercises?.length, 'exercices').toBeGreaterThanOrEqual(3);
    expect(review.sources?.length).toBeGreaterThan(0);
    expect(review.mistakes?.every(m => nonEmpty(m.right) && nonEmpty(m.wrong))).toBe(true);
    review.quiz.forEach((item, index) => {
      expect(item.choices?.length, `QCM ${index + 1} : choix`).toBeGreaterThanOrEqual(3);
      expect(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.choices.length, `QCM ${index + 1} : index de réponse invalide`).toBe(true);
      expect(Number.isInteger(item.studyPart) && item.studyPart >= 1 && item.studyPart <= lesson.course.parts.length).toBe(true);
      expect(item.hints).toHaveLength(item.choices.length);
      expect(item.hints.every((hint, n) => n === item.answer ? !hint : nonEmpty(hint))).toBe(true);
      expect(new Set(item.hints).size, 'chaque erreur a son propre retour').toBe(item.choices.length);
      expect(item.hints.includes(item.explanation), 'l’indice ne doit pas répéter le corrigé').toBe(false);
      expect(nonEmpty(item.explanation), `QCM ${index + 1} : explication manquante`).toBe(true);
      expect(item.choices.every(nonEmpty)).toBe(true);
      expect(new Set(item.choices).size, `QCM ${index + 1} : choix en double`).toBe(item.choices.length);
    });
    (review.exercises || []).forEach((exercise, index) => {
      expect(nonEmpty(exercise.statement) && nonEmpty(exercise.answer), `exercice ${index + 1} incomplet`).toBe(true);
    });
    (review.sources || []).forEach((source) => {
      expect(nonEmpty(source.title), 'intitulé du lien manquant').toBe(true);
      expect(/^https:\/\//.test(source.url), `source invalide : ${source.url}`).toBe(true);
    });
    expect(new Set(review.sources.map(source => source.url)).size, 'ressource en double').toBe(review.sources.length);
    expect(new Set(review.vocabulary.map((word) => word.term)).size, 'termes de vocabulaire en double').toBe(review.vocabulary.length);
  });

  test('texte en français correctement accentué', () => {
    const text = JSON.stringify(lesson, (key, value) => (['src', 'small', 'url', 'id'].includes(key) ? undefined : value));
    // Mots fréquents écrits sans accent dans l'ancien contenu (frontières Unicode, pas \b ASCII).
    const suspects = text.match(/(?<![\p{L}\p{N}])(premiere|deja|etre|tres|apres|reponse|reponses|methode|etape|etapes|systeme|molecule|molecules|proteine|proteines|ecris|decris|determine|precise|realise|reflechis|carre|genetique|biologie moleculaire)(?![\p{L}\p{N}])/giu) || [];
    expect(suspects, `mots sans accent : ${[...new Set(suspects)].join(', ')}`).toEqual([]);
    // « d abord » → « d’abord » ; on ignore les unités (« 30 s à 1 min », « 5 m au-dessus »).
    const prose = text.replace(/\/L\b|\^ m\b|\bN initial\b|\bS et G2\b/gu, ' unité ');
    const missing = prose.match(/(?<![\p{L}\p{N}])(?<!\d )[dlnsjm] [aeiouyhéèêà]\p{L}*/giu) || [];
    expect(missing, `apostrophe manquante : ${missing.slice(0, 5).join(' | ')}`).toEqual([]);
  });
});
