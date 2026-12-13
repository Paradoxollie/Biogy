import { courseIndex } from './courseIndex';
import { loadAllLessons } from './lessonRegistry';
import { figureChecks } from './figureChecks';
import { revisionQuestions } from './revisionQuestions';
import { workshops } from './workshops';
import { learningPaths } from './learningPaths';
import { appleQuestions } from './bacPommes';
import { lactoseQuestions } from './bacLactose';
import { synthesisCases, writingMilestones } from './synthesisIndex';
import { blueQuestions } from './synthesis/blueExam';
import resources from './scienceWatchResources.json';
import { readingQuestions } from './readingQuestions';
import { dailyPools } from '../../../backend/learning/daily.mjs';

// Repères et barèmes extraits des données de cours, sans les réponses rédigées.
export async function makeProgressCatalog() {
  const lessons = await loadAllLessons();
  const catalog = {};
  function add(key, level, total, fields = {}) {
    if (!total || catalog[key]) throw new Error(`Ressource vide ou dupliquée : ${key}`);
    catalog[key] = { level, total, ...fields };
  }
  for (const { id, levelId, content } of courseIndex.filter((entry) => entry.content)) {
    const { course, guided, review } = lessons[content.id];
    add('course:' + id, levelId, course.parts.length);
    const figure = figureChecks[id];
    if (figure) add('figure:' + id, levelId, 1, {
      title: figure.title, expected: [figure.answer], options: [figure.choices.length],
    });
    add('critique:' + id, levelId, 2);
    const sizes = guided.activities.map(a => a.questions.length);
    add('guide:' + id, levelId, sizes.reduce((n, size) => n + size, 0), { sizes });
    add('self:' + id, levelId, review.selfCheck.length);
    add('cards:' + id, levelId, review.vocabulary.length + review.exercises.length);
    add('quiz:' + id, levelId, review.quiz.length, {
      types: review.quiz.map(q => q.questionType),
      expected: review.quiz.map((q) => q.answer), options: review.quiz.map((q) => q.choices.length),
    });
  }
  for (const [level, series] of Object.entries(revisionQuestions)) {
    const pools = dailyPools[level];
    for (const { lesson, index } of pools.flat()) {
      const source = catalog['quiz:' + lesson];
      if (source?.level !== level || !source.options[index]) throw new Error('Question du défi introuvable dans ' + lesson);
    }
    add('daily:' + level, level, pools.length);
    add('revision:' + level, level, series.length, {
      types: series.map(q => q.questionType),
      expected: series.map((q) => q.choices ? q.correct : q.expected),
      options: series.map((q) => q.choices?.length || 0),
    });
    for (const [id, path] of Object.entries(learningPaths[level])) {
      add(`path:${level}-${id}`, level, path.stages.length, { criteria: path.stages.map(stage => stage.criteria.length) });
    }
  }
  for (const { lesson, title, source } of resources) {
    const course = catalog['course:' + lesson];
    if (!course) throw new Error('Dossier sans cours associé : ' + title);
    add('reading:' + lesson, course.level, readingQuestions.length, { title, source });
  }
  for (const { id, course, questions } of workshops) {
    add('workshop:' + id, course.path.split('/')[2], questions.length, {
      expected: questions.map((q) => q.answer), options: questions.map((q) => q.options?.length || 0),
    });
  }
  add('bac:lactose', 'terminale', lactoseQuestions.length);
  add('bac:pommes', 'terminale', appleQuestions.length);
  add('bac:bleu', 'terminale', blueQuestions.length);
  for (const { id } of synthesisCases) add('synthese:' + id, 'terminale', writingMilestones.length);
  add('notebook:raisin', 'terminale', 3);
  add('notebook:libre', 'terminale', 3);
  return catalog;
}
