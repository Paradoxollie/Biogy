// Jeu de données fictif pour le serveur éphémère. Ce module n’est jamais
// importé par le site ni par les routes de l’API en production.
const { randomUUID, randomBytes } = require('node:crypto');
const path = require('node:path');
const { applyProgress, catalog } = require('../learning/progress.mjs');
const { dailyPlan, parisDay } = require('../learning/daily.mjs');

const earlier = hours => new Date(Date.now() - 3_600_000 * hours).toISOString();
const terminale = 'TSTL Océan';
const premiere = '1STL Forêt';
const main = 's1-enzymes-voies';
const graph = 'bbd-3-analyser-courbe';
const usernames = ['Lumen27', 'Dune57', 'Iris04', 'Quartz', 'Azimut', 'Fjord', 'Pistache', 'Cime', 'Vega', 'Moka', 'Plume', 'Opale'];

function createWork(i) {
  const records = {};
  const topic = i < 6 ? main : graph;
  const add = (hours, key, props) => {
    records[key] = applyProgress(records[key], { key, ...props }, earlier(hours));
  };
  function complete(lesson, missed, hours, take) {
    const key = 'quiz:' + lesson;
    const { expected, options } = catalog[key];
    const answers = expected.map((value, j) => missed.includes(j)
      ? (value + 1 + (i % (options[j] - 1))) % options[j] : value);
    add(hours, key, { attempt: randomUUID(), answers: answers.slice(0, take) });
  }
  function mark(key, count, hours) {
    for (let j = 0; j < Math.min(catalog[key].total, count); j += 1) add(hours, key, { index: j, checked: true });
  }
  function correct(lesson, index, hours, result = '') {
    const key = 'quiz:' + lesson;
    const { expected, options } = catalog[key];
    const round = records[key].history.at(-1).id;
    const value = expected[index];
    add(hours, key, { round, index, value });
    if (result) add(hours - 55, key, { round, index, recall: 0, value: result === 'ok' ? value : (value + 1) % options[index] });
  }
  const n = i % 6;
  if (i === 11) return records;
  if (n < 3) {
    const level = i < 6 ? 'terminale' : 'premiere';
    for (const hours of [126, 91, 62, 33].slice(n)) {
      const day = parisDay(earlier(hours));
      const answers = dailyPlan(level, day).map(({ lesson, index }, pos) => {
        const { expected, options } = catalog['quiz:' + lesson];
        return (expected[index] + Number(pos < n)) % options[index];
      });
      add(hours, 'daily:' + level, { day, attempt: randomUUID(), answers });
    }
  }
  add(182 - i, 'course:' + topic, { open: true });
  mark('course:' + topic, n === 5 ? 1 : 8, 177 - i);
  if (n === 5) return records;
  mark('guide:' + topic, n % 2 ? 3 : 24, 151 - i);
  if (n < 3) mark('critique:' + topic, 2, 148 - i);
  if (i < 5) mark('synthese:pommes', [3, 2, 1, 3, 1][i], 64 - i);
  if (i < 3) mark('bac:bleu', [16, 11, 4][i], 42 - i);
  if (n !== 3) mark('cards:' + topic, 5 + i, 143 - i);
  if (n < 3) complete(topic, [0, 1, 2, 4], 142 - i);
  const errors = [[0, 1, 3], [0, 4], [], [0, 2, 4, 6], [1]][n];
  complete(topic, errors, 119 - i, n === 4 ? 3 : undefined);
  if (n === 0) {
    correct(topic, 0, 105 - i);
    correct(topic, 1, 104 - i);
  }
  if (n === 1) {
    correct(topic, 0, 97 - i, 'ok');
    correct(topic, 4, 95 - i, 'again');
  }
  if (n === 3) correct(topic, 2, 3);
  const other = i < 6 ? 't1-diversite-vivant' : 'bb1-1-se-nourrir';
  add(26, 'course:' + other, { open: true });
  if (n < 4) {
    mark('course:' + other, 3, 24 - i);
    complete(other, n === 3 ? [1] : [], 13 - i);
  }
  if (n === 0) {
    const extra = i < 6 ? 't8-concentration' : 'bbd-4-utiliser-echelle';
    add(1, 'course:' + extra, { open: true });
    complete(extra, [1], 0.5, 3);
  }
  return records;
}

async function discussions(teacher, pupils) {
  const Topic = require('../models/Topic');
  const Discussion = require('../models/Discussion');
  const examples = [
    ['methode', 'Comment décrire une courbe qui atteint un plateau ?', 'Je sais repérer le plateau, mais je ne sais pas quelles valeurs citer pour justifier ma phrase.',
      'Choisis deux points assez éloignés sur le plateau. Indique les deux coordonnées de chacun avec leurs unités. Que peux-tu alors dire de la variation ?'],
    ['question', 'Une barre d’échelle reste-t-elle valable sur un agrandissement ?', 'J’ai zoomé sur la photo et la barre s’est agrandie elle aussi. Est-ce que cela change le résultat du calcul ?',
      'Si la barre et l’objet ont été agrandis dans le même rapport, le rapport de leurs longueurs est conservé. Essaie sur le dessin interactif du chapitre T1.'],
    ['projet', 'Comment répartir la présentation orale de notre projet ?', 'Pour le moment, nous sommes trois à avoir rédigé une introduction. Comment faire ressortir la démarche du groupe ?'],
  ];
  for (const [i, [category, title, content, answer]] of examples.entries()) {
    const user = pupils[1 + i]._id;
    const topic = await Topic.create({ title, content, category, user, views: 14 - 3 * i });
    await Discussion.create({ topic: topic._id, content, user });
    if (answer) await Discussion.create({ topic: topic._id, content: answer, user: teacher._id });
  }
}

module.exports = async function sampleClass(local) {
  if (process.env.NODE_ENV !== 'test') throw new Error('Données réservées aux tests locaux.');
  const User = require('../models/User');
  const password = 'Biogy-demo-2026!';
  const [teacher, ...pupils] = await User.create([
    { username: 'Prof-demo', role: 'admin', password },
    ...usernames.map((username, index) => ({
      username, password: index === 0 ? password : randomBytes(16).toString('hex'),
      role: 'student', studyGroup: index < 6 ? terminale : premiere,
      studyRevision: 1, studyRecords: createWork(index),
    })),
  ]);
  await require('../models/ClassTask').create({
    group: terminale, lesson: main, part: 2, activity: 1, steps: ['course', 'guide', 'quiz', 'retry'],
    due: earlier(-72).slice(0, 10), version: randomUUID(),
  });
  await discussions(teacher, pupils);
  await require('../models/LabSubmission').create({
    user: pupils[6]._id, usernameSnapshot: usernames[6], activityId: 'exemple-de-lecture',
    activityTitle: 'Exemple fictif · Lecture d’un graphique', answerCount: 1, fieldCount: 1,
    submissionHtml: '<article><h2>Interprétation d’un graphique</h2><p>Le signal passe de 2 à 5 unités entre les deux premières dates. Il augmente de 3 unités. Je ne peux pas en déduire la cause.</p></article>',
  });
  local.get('/demo', (_, res) => res.set('Cache-Control', 'no-store').sendFile(path.join(__dirname, 'sample-class.html')));
  local.get('/demo-cover.webp', (_, res) => res.sendFile(path.join(__dirname, '../../frontend/src/assets/visuals/diatomees-720.webp')));
};
