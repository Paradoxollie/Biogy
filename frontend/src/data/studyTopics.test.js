import { expect, test } from 'vitest';
import { courseIndex, searchCourses } from './courseIndex';
import { chapterLabels, identifyTopic, studyTopics, sharedTopics } from './studyTopics';

const lessons = courseIndex.filter(item => item.content);
test('chaque chapitre a un repère de thème, un titre court et une consigne compréhensible', () => {
  expect(Object.keys(chapterLabels).sort()).toEqual(lessons.map(item => item.code).sort());
  expect(new Set(lessons.map(item => identifyTopic(item)?.id))).toEqual(new Set(studyTopics.map(t => t.id)));
  for (const item of lessons) {
    expect(identifyTopic(item)?.level, item.id).toBe(item.levelId);
    const [title, focus] = chapterLabels[item.code];
    expect(title.length).toBeLessThan(56);
    expect(focus).toMatch(/^[A-ZÉÀ].{18,115}\.$/);
    expect(searchCourses(title).map(r => r.id)).toContain(item.id);
    if (sharedTopics[item.sectionId]) expect(sharedTopics[item.sectionId]).toContain(identifyTopic(item).id);
  }
});
