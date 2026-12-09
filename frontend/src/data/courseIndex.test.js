import { describe, it, expect } from 'vitest';
import { courseIndex, loadFullTextIndex, searchCourses } from './courseIndex';
import { getCourseChapter, getCourseLesson } from './stlCurriculum';
import { loadAllLessons, loadLesson } from './lessonRegistry';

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
  it('links every indexed resource to a real chapter or lesson', () => {
    expect(courseIndex.length).toBeGreaterThan(36);
    expect(new Set(courseIndex.map((item) => item.path)).size).toBe(courseIndex.length);
    for (const item of courseIndex) {
      const [, , level, chapter, lesson] = item.path.split('/');
      expect(getCourseChapter(level, chapter)).toBeTruthy();
      if (lesson) expect(getCourseLesson(level, chapter, lesson)).toBeTruthy();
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
