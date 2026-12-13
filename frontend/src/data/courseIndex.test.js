import { beforeAll, describe, it, expect } from 'vitest';
import { courseIndex, loadFullTextIndex, searchCourses, suggestCourse } from './courseIndex';
import { findPassage } from './searchMatch';
import { getCourseChapter, getCourseLesson, resolveCourseSelection } from './stlCurriculum';
import { lessonVocabulary, packVocabulary, unpackVocabulary } from './searchText.mjs';
import { loadAllLessons, loadLesson } from './lessonRegistry';

// Le premier import lit les modules de cours, leurs médias et l’index Vite.
// Isoler la compilation des assertions, notamment sur les machines de CI.
beforeAll(async () => {
  await Promise.all([loadAllLessons(), loadFullTextIndex()]);
}, 30000);

describe('course catalogue', () => {
  it('opens every Terminale chapter and exposes its corrected activity and revision material', async () => {
    const entries = courseIndex.filter((entry) => entry.levelId === 'terminale');
    const lessons = await loadAllLessons('terminale');
    expect(entries).toHaveLength(18);
    expect(Object.keys(lessons).sort()).toEqual(entries.map((entry) => entry.id).sort());
    for (const entry of entries) {
      expect(entry.available).toBe(true);
      const lesson = await loadLesson(entry.content.id);
      expect(lesson.id).toBe(entry.id);
      expect(lesson.course.parts.length).toBeGreaterThan(0);
      expect(lesson.guided.activities.length).toBeGreaterThan(0);
      for (const activity of lesson.guided.activities) {
        expect(activity.questions.length).toBeGreaterThan(0);
        expect(activity.questions.every((question) => question.answer?.length)).toBe(true);
      }
      expect(lesson.review.exercises.length).toBeGreaterThan(0);
      expect(lesson.review.quiz.every((q) => Number.isInteger(q.answer) && q.choices[q.answer] && q.explanation)).toBe(true);
    }
    await loadFullTextIndex();
    expect(searchCourses('semi-conservative', { level: 'terminale' }).some((entry) => entry.code === 'S3')).toBe(true);
  });
  it('préserve les anciens liens vers C8 tout en ouvrant le sommaire du module seul', () => {
    const module = 'module-8-concentration';
    for (const id of [module, 'bt8-concentration']) {
      expect(resolveCourseSelection('premiere', id).lessonId).toBeNull();
      for (const route of [{ search: '?onglet=quiz' }, { hash: '#partie-2' }, { hash: '#qcm' }]) {
        expect(resolveCourseSelection('premiere', id, undefined, route)).toMatchObject({
          chapterId: module, lessonId: 'c8-dosage-volumetrique', redirected: true,
        });
        expect(resolveCourseSelection('premiere', id, 'c8b-spectrophotometrie', route).lessonId).toBe('c8b-spectrophotometrie');
      }
    }
    const visible = q => searchCourses(q).filter(item => item.content).map(item => item.code);
    for (const q of ['8', 'Module 8', 'module 8 en Première']) expect(visible(q)).toEqual(['C8', 'C8b']);
    expect(visible('Module B')).toEqual(['C4', 'AT7']);
    expect(visible('C8b')).toEqual(['C8b']);
  });
  it('links every indexed resource to a real chapter or lesson', () => {
    expect(courseIndex.length).toBeGreaterThan(36);
    expect(new Set(courseIndex.map((item) => item.path)).size).toBe(courseIndex.length);
    for (const item of courseIndex) {
      const [, , level, chapter, lesson] = item.path.split('/');
      expect(getCourseChapter(level, chapter)).toBeTruthy();
      if (lesson) expect(getCourseLesson(level, chapter, lesson)).toBeTruthy();
    }
  });
  it('keeps every searchable word in the correct lesson, including empty and shared vocabularies', async () => {
    const lessons = await loadAllLessons();
    const words = Object.fromEntries(Object.entries(lessons).map(([id, lesson]) => [id, lessonVocabulary(lesson)]));
    expect(unpackVocabulary(packVocabulary({ ...words, empty: '' }))).toEqual({ ...words, empty: '' });
    expect(await loadFullTextIndex()).toBe(true);
    for (const item of courseIndex.filter(x => x.content?.lazy)) {
      expect(item.search.endsWith(' ' + words[item.content.id])).toBe(true);
    }
  });
  it('finds notions inside the course and ignores accents and case', () => {
    expect(searchCourses('microscope').length).toBeGreaterThan(0);
    expect(searchCourses('DENOMBREMENT')).toEqual(searchCourses('dénombrement'));
    expect(searchCourses('DENOMBREMENT').length).toBeGreaterThan(0);
  });
  it('searches inside lazily loaded lessons once the full text is loaded', async () => {
    expect(await loadFullTextIndex()).toBe(true);
    const results = searchCourses('peptidoglycane');
    expect(results.some((item) => item.id === 'module-1-diversite')).toBe(true);
  });
  it('puts a matching course title first and ignores internal data keys', async () => {
    await loadFullTextIndex();
    expect(searchCourses('enzymes')[0].id).toBe('s1-enzymes-voies');
    expect(searchCourses('choices')).toEqual([]);
  });
  it('returns the lesson when a single-lesson chapter matches by its own title', () => {
    const alias = courseIndex.find((entry) => entry.singleLessonAlias);
    const matches = searchCourses(alias.title);
    expect(matches.some((entry) => entry.path === `${alias.path}/${alias.lessons[0].id}`)).toBe(true);
    expect(matches.some((entry) => entry.path === alias.path)).toBe(false);
    expect(searchCourses('', { bookmarks: [alias.path] })).toEqual([alias]);
  });
  it('combines level, content availability and personal bookmarks', () => {
    const item = courseIndex.find((entry) => entry.content);
    const results = searchCourses('', { level: item.levelId, available: true, bookmarks: [item.path] });
    expect(results.map((entry) => entry.path)).toEqual([item.path]);
    expect(searchCourses('', { bookmarks: [] })).toEqual([]);
    expect(searchCourses('absolutely-no-course-matches-this')).toEqual([]);
  });
});

describe('accès direct à une notion', () => {
  it('distingue les codes proches et les chiffres contenus dans le texte', async () => {
    await loadFullTextIndex();
    for (const [query, expected] of [['1.4', '1.4'], ['S 1', 'S1'], ['D4', 'D.4'], ['C1', 'C1'], ['C.1', 'C.1'], ['AT 7', 'AT7']]) {
      expect(searchCourses(query).find(item => item.content)?.code).toBe(expected);
    }
    expect(searchCourses('rein').every(x => x.search.includes(' rein'))).toBe(true);
    expect(searchCourses('les divisions cellulaires')[0].code).toBe('B.2');
    expect(searchCourses('enzymes en terminale').every(x => x.levelId === 'terminale')).toBe(true);
  });

  it('propose une correction sans modifier les mots tapés', async () => {
    await loadFullTextIndex();
    expect(searchCourses('mitoze')).toHaveLength(0);
    expect(suggestCourse('mitoze')).toBe('mitose');
    expect(suggestCourse('enzyem')).toBe('enzyme');
    expect(suggestCourse('mot introuvable')).toBe('');
    expect(suggestCourse('pH')).toBe('');
    expect(suggestCourse('z'.repeat(200))).toBe('');
  });

  it('relie chaque mot indexé à une partie ou à une activité qui le contient', async () => {
    await loadFullTextIndex();
    const lessons = await loadAllLessons();
    for (const item of courseIndex.filter(x => x.content)) {
      const lesson = lessons[item.id];
      const sections = [...lesson.course.parts, ...lesson.guided.activities];
      const source = sections.map(section => new Set(lessonVocabulary(section).split(' ')));
      expect(item.sections.refs.size).toBeGreaterThan(0);
      const failures = [...item.sections.refs].filter(([word, ref]) => !source[ref - 1]?.has(word));
      expect(failures).toEqual([]);
      expect(item.sections.titles.map(t => t.title)).toEqual(sections.map(s => s.title));
      expect(item.sections.definitions.map(t => t.title)).toEqual(lesson.review.vocabulary.map(v => v.term));
      expect(findPassage(item, item.code)).toBeNull();
    }
    const s1 = courseIndex.find(item => item.code === 'S1');
    expect(findPassage(s1, 'le site actif')).toMatchObject({ label: 'Définition', path: s1.path + '?onglet=bilan#mot-1' });
  });
});
