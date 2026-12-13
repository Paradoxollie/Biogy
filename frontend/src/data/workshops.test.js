import { describe, expect, it } from 'vitest';
import { isCorrectWorkshopAnswer, workshops } from './workshops';
import { getCourseChapter, getCourseLesson } from './stlCurriculum';

describe('laboratory workshops', () => {
  it('accepts French decimal notation and rejects partial, empty or non-numeric answers', () => {
    const decimal = { answer: 0.0125 };
    for (const answer of ['0,0125', ' .0125 ', '1,25e-2']) {
      expect(isCorrectWorkshopAnswer(decimal, answer)).toBe(true);
    }
    for (const answer of ['', ' ', '0,0125 mg', '0x0', 'NaN', '0,125', '1e1000', '1 2']) {
      expect(isCorrectWorkshopAnswer(decimal, answer)).toBe(false);
    }
    expect(isCorrectWorkshopAnswer({ options: ['A', 'B'], answer: 0 }, '')).toBe(false);
    expect(isCorrectWorkshopAnswer({ options: ['A', 'B'], answer: 0 }, '0')).toBe(true);
  });

  it('links each workshop to a course and pairs the documents with usable questions', () => {
    expect(new Set(workshops.map(item => item.id)).size).toBe(workshops.length);
    for (const workshop of workshops) {
      const [, , level, chapter, lesson] = workshop.course.path.split('/');
      expect(lesson ? getCourseLesson(level, chapter, lesson) : getCourseChapter(level, chapter)).toBeTruthy();
      expect(workshop.questions.length).toBeGreaterThan(0);
      for (const row of workshop.document.rows) expect(row.length).toBe(workshop.document.columns.length);
      for (const question of workshop.questions) {
        expect(question.hint && question.explanation).toBeTruthy();
        if (question.options) expect(question.options[question.answer]).toBeTruthy();
        expect(isCorrectWorkshopAnswer(question, String(question.answer))).toBe(true);
      }
    }
  });

  it('uses the scale of the drawing and accepts only the recorded coordinate pair', () => {
    const scaleLesson = workshops.find(item => item.id === 'barre-echelle');
    const scale = scaleLesson.document.scale;
    expect(scale.specimen / scale.reference).toBe(scaleLesson.questions[0].answer);
    const graph = workshops.find(item => item.id === 'construire-graphique');
    const point = graph.questions.find(question => question.plot);
    expect(graph.document.rows.map(row => row.join('|'))).toContain(point.answer);
    expect(isCorrectWorkshopAnswer(point, '4|')).toBe(false);
    expect(isCorrectWorkshopAnswer(point, '24|4')).toBe(false);
    expect(isCorrectWorkshopAnswer(point, '4|24')).toBe(true);
  });
});

it('reconstitue le bilan sur un autre appareil et écarte les essais locaux périmés', async () => {
  const { workshopAttempt } = await import('./workshopAttempt');
  const course = workshops.find(item => item.id === 'barre-echelle');
  const id = 'remote-workshop';
  const restore = (saved, state) => workshopAttempt(course, saved, state, () => 'new');
  const partial = { id, entries: [{ value: '9999', status: 'reviewed' }] };
  const last = { history: [{ id }], missed: [0] };
  expect(restore(null, { pending: { id, count: 1, answers: [null] } })).toMatchObject({ index: 1, id });
  const second = restore(partial, last);
  expect(second.index).toBe(course.questions.length);
  expect(second.entries[0]).toEqual(partial.entries[0]);
  expect(second.entries[1].status).toBe('correct');
  expect(restore(null, last).entries[0]).toEqual({ value: '', status: 'reviewed' });
  expect(restore({ ...partial, id: 'old' }, last).entries[0].value).toBe('');
  expect(restore({ id: 'new', after: id }, last)).toMatchObject({ id: 'new', index: 0 });
  expect(restore(null, undefined)).toMatchObject({ id: 'new', index: 0 });
});
