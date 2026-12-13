import { describe, it, expect } from 'vitest';
import { mergeProgress, catalog } from '../../../backend/learning/progress.mjs';
import { taskProgress, taskDate, taskSteps } from './progressSummary';
import { lessonTask } from './lessonTask';
import { writingLinks } from './lessonLinks';
import { courseIndex } from './courseIndex';

const id = 's1-enzymes-voies';
const full = { lesson: id, steps: taskSteps.map(s => s.id).filter(step => !['figure', 'reading'].includes(step)) };
const series = { lesson: id, steps: ['quiz', 'retry'] };
const quiz = 'quiz:' + id;
const spec = catalog[quiz];
const wrong = spec.expected.map((v, i) => i === 0 ? (v + 1) % spec.options[i] : v);
const attempt = 'one-complete-attempt';
const event = { key: quiz, answers: wrong, attempt };
function checks(kind, checked) {
  const key = kind + ':' + id;
  return Array.from({ length: catalog[key].total }, (_, index) => ({ key, checked, index }));
}

describe('travail de la classe', () => {
  it('partage le support voulu sans le corrigé, les paramètres privés ni une fausse question', () => {
    expect(writingLinks('autre', 'exam')).toBeNull();
    expect(writingLinks('pommes', 'chrono').menu.initial).toBe('/bac/synthese/pommes?mode=chrono');
    expect(writingLinks('bleu', 'bac').menu.initial).toBe('/bac/synthese/bleu?mode=bac');
    expect(writingLinks('bleu', 'exam', '#question-99').menu.initial).toBe('/bac/blanc');
    expect(writingLinks('bleu', 'exam', '#question-14&code=exemple').menu.initial).toBe('/bac/blanc');
    const { menu } = writingLinks('bleu', 'exam', '#question-14');
    expect(menu.initial).toBe('/bac/blanc#question-14');
    expect(menu.groups.flatMap(([, choices]) => choices.map(([link]) => link)).every(link =>
      /^\/(?:supports\/biogy-|bac\/)/.test(link) && !link.includes('corrige'))).toBe(true);
  });
  it('donne chaque dossier en utilisant les étapes déjà déclarées, sans le texte des élèves', () => {
    for (const lesson of Object.keys(catalog).filter(key => key.startsWith('synthese:'))) {
      const task = { lesson, ...lessonTask(lesson, 'writing') };
      expect(task.steps).toEqual(['draft', 'proofread', 'rewrite']);
      const course = taskProgress(task).course;
      expect(course.levelId).toBe('terminale');
      expect(course.path).toBe('/bac/synthese/' + lesson.split(':')[1]);
      for (let count = 0; count <= 3; count++) {
        const row = { total: 3, marked: [0, 1, 2].slice(0, count), text: 'ma rédaction privée' };
        const work = taskProgress(task, { [lesson]: row });
        expect(work.count).toBe(count);
        expect(work.next?.id).toBe(task.steps[count]);
        expect(work.finished).toBe(count === 3);
        expect(JSON.stringify(work)).not.toContain(row.text);
        expect(work.steps.every(s => s.path === course.path && s.title && s.help && s.detail)).toBe(true);
      }
    }
  });

  it('reprend la première question vide du bac blanc puis passe à la synthèse', () => {
    const lesson = 'synthese:bleu';
    const task = { lesson, ...lessonTask(lesson, 'exam') };
    expect(task.steps).toEqual(['exam', 'draft', 'proofread', 'rewrite']);
    const records = { 'bac:bleu': { total: 16, marked: [0, 2, 6] } };
    expect(taskProgress(task).next.path).toBe('/bac/blanc');
    expect(taskProgress(task, records).next.path).toBe('/bac/blanc#question-2');
    expect(taskProgress(task, records).next.detail).toContain('3/16');
    records['bac:bleu'].marked = Array.from({ length: 16 }, (_, i) => i);
    expect(taskProgress(task, records).next.path).toBe('/bac/synthese/bleu?mode=bac');
    expect(taskProgress({ lesson, steps: ['exam'] }, records).finished).toBe(true);
    expect(taskProgress(task, records).finished).toBe(false);
    expect(taskProgress({ lesson: 'synthese:lactose', steps: ['exam'] })).toBeNull();
    expect(taskProgress({ lesson: 'synthese:inconnu', steps: ['draft'] })).toBeNull();
    for (const invalid of [{ steps: [] }, { steps: ['draft', 'draft'] }, { steps: ['quiz'] }, { part: 1 }, { activity: 2 }]) {
      expect(taskProgress({ ...task, ...invalid })).toBeNull();
    }
  });
  it('propose toutes les étapes de chacun des cours publiés', () => {
    const lessons = courseIndex.filter(c => c.content);
    for (const course of lessons) {
      const work = taskProgress({ ...full, lesson: course.id });
      expect(work.next.path).toBe(course.path);
      expect(work.remaining).toHaveLength(6);
      expect(work.steps.every(s => s.path && s.detail && !s.done && !s.started)).toBe(true);
      expect(work.steps[1].path).toBe(course.path + '#copie-commentee');
      expect(work.steps[2].path).toBe(course.path + '?onglet=guide');
      expect(work.steps[3].path).toContain('&cours=' + course.id);
      expect(work.steps[4].path).toBe(course.path + '?onglet=quiz');
    }
    expect(taskProgress(null)).toBeNull();
    expect(taskProgress({ ...full, lesson: 'ancienne-lecon' })).toBeNull();
    expect(taskDate('2027-01-21')).toBe('Pour le 21 janvier 2027');
    expect(taskDate('')).toBe('Sans date limite');
  });

  it('associe les figures publiées à une validation indépendante du quiz', () => {
    for (const course of courseIndex.filter(c => c.content)) {
      const key = 'figure:' + course.id;
      const task = { lesson: course.id, steps: ['figure'] };
      if (!catalog[key]) {
        expect(taskProgress(task)).toBeNull();
        continue;
      }
      const touched = mergeProgress({}, [{ key, open: true }]);
      expect(taskProgress(task, touched)).toMatchObject({
        finished: false, started: true, next: { path: course.path + '#figure-interactive' },
      });
      const passed = mergeProgress(touched, [{ key, attempt, answers: catalog[key].expected }]);
      expect(taskProgress(task, passed).finished).toBe(true);
      expect(taskProgress(series, passed).count).toBe(0);
    }
  });

  it('distingue ouverture, lecture, rédaction et cartes à revoir', () => {
    const key = 'course:' + id;
    const opened = mergeProgress({}, [{ key, open: true }]);
    expect(taskProgress(full, opened)).toMatchObject({ started: true, count: 0 });
    const read = mergeProgress(opened, [...checks('course', true), ...checks('critique', true)]);
    expect(taskProgress(full, read).next.id).toBe('guide');
    const partial = mergeProgress(read, checks('guide', true).slice(0, 2));
    expect(taskProgress(full, partial).next.path).toContain('#question-3');
    const records = mergeProgress({}, [{ key, reviewed: true }, ...checks('critique', true), ...checks('guide', true), ...checks('cards', false)]);
    expect(taskProgress(full, records)).toMatchObject({ count: 4, finished: false, next: { id: 'quiz' } });
    expect(taskProgress({ ...full, steps: ['cards'] }, records).finished).toBe(true);
  });

  it('cible une partie et une activité, avec les numéros réels des questions de la leçon', () => {
    const task = { lesson: id, steps: ['course', 'guide'], part: 2, activity: 3 };
    const other = mergeProgress({}, [checks('course', true)[0], ...checks('guide', true).slice(0, 5)]);
    const initial = taskProgress(task, other);
    expect(initial.count).toBe(0);
    expect(initial.next.path).toContain('#partie-2');
    expect(initial.steps[1]).toMatchObject({ title: 'Rédiger l’activité 3', started: false, detail: '0/3 réponses rédigées · Q6 à Q8' });
    expect(initial.steps[1].path).toContain('?onglet=guide#activite-3');
    const some = mergeProgress({}, [checks('course', true)[1], checks('guide', true)[5]]);
    expect(taskProgress(task, some).next.path).toContain('#question-7');
    const done = mergeProgress(some, checks('guide', true).slice(6));
    expect(taskProgress(task, done)).toMatchObject({ count: 2, finished: true });
    expect(taskProgress(full, done).count).toBe(0);
    expect(taskProgress({ ...task, part: 9 }, done)).toBeNull();
    expect(taskProgress({ ...task, activity: 0 }, done)).toBeNull();
  });

  it('ne valide pas une série commencée, distingue quiz et reprise, conserve le score initial', () => {
    const partial = mergeProgress({}, [{ ...event, answers: wrong.slice(0, 1) }]);
    expect(taskProgress(series, partial).count).toBe(0);
    const scored = mergeProgress(partial, [event]);
    const work = taskProgress(series, scored);
    expect(work.count).toBe(1);
    expect(work.next.path).toContain('reprise=1');
    const fixed = mergeProgress(scored, [{ key: quiz, round: attempt, index: 0, value: spec.expected[0] }]);
    expect(taskProgress(series, fixed)).toMatchObject({ count: 2, finished: true, remaining: [] });
    expect(fixed[quiz].last).toBe(7);
    const retried = mergeProgress(fixed, [{ ...event, attempt: 'a-new-full-attempt' }]);
    expect(taskProgress(series, retried).count).toBe(1);
    const perfect = mergeProgress(scored, [{ ...event, answers: spec.expected, attempt: 'perfect-new-attempt' }]);
    expect(taskProgress(series, perfect).finished).toBe(true);
  });
});

it('relie chaque fiche de lecture à son chapitre, sa consigne et son dossier', () => {
  for (const course of courseIndex.filter(c => c.content)) {
    const key = 'reading:' + course.id;
    const task = { lesson: course.id, steps: ['reading'] };
    if (!catalog[key]) {
      expect(taskProgress(task)).toBeNull();
      continue;
    }
    const path = '/actualites?lecture=ressources#fiche-' + course.id;
    expect(taskProgress(task)).toMatchObject({ started: false, finished: false, next: { path } });
    const partial = mergeProgress({}, [{ key, index: 0, checked: true }]);
    expect(taskProgress(task, partial)).toMatchObject({ started: true, next: { path } });
    const records = mergeProgress(partial, [1, 2].map(index => ({ key, index, checked: true })));
    expect(taskProgress(task, records)).toMatchObject({ finished: true, count: 1 });
  }
});

describe('consigne préparée depuis la leçon ouverte', () => {
  it('propose le bon passage et écarte les numéros invalides', () => {
    expect(lessonTask('inconnu')).toBeNull();
    expect(lessonTask(id, 'quiz')).toEqual({ steps: ['quiz', 'retry'] });
    expect(lessonTask(id, null, '#qcm')).toEqual({ steps: ['quiz', 'retry'] });
    expect(lessonTask(id, 'bilan')).toEqual({ steps: ['cards'] });
    expect(lessonTask(id, null, '#copie-commentee')).toEqual({ steps: ['critique'] });
    expect(lessonTask(id, null, '#partie-2')).toEqual({ steps: ['course'], part: 2 });
    expect(lessonTask(id, null, '#partie-99').part).toBeUndefined();
    expect(lessonTask(id, 'guide', '#activite-99').activity).toBeUndefined();
    expect(lessonTask(id, 'guide', '#partie-1').activity).toBeUndefined();
    expect(lessonTask(id, 'guide', '#activite-2').activity).toBe(2);
  });

  it('retrouve l’activité qui contient chaque question et uniquement les figures et dossiers présents', () => {
    for (const { id } of courseIndex.filter(c => c.content)) {
      let number = 0;
      const sizes = catalog['guide:' + id].sizes;
      sizes.forEach((size, index) => {
        for (let n = 0; n < size; n++) expect(lessonTask(id, 'guide', '#question-' + ++number).activity).toBe(index + 1);
      });
      for (const [hash, key] of [['#figure-interactive', 'figure'], ['#fiche-lecture', 'reading']]) {
        expect(lessonTask(id, 'cours', hash).steps).toEqual([catalog[key + ':' + id] ? key : 'course']);
      }
    }
  });
});
