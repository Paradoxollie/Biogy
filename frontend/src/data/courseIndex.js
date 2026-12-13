import { chapterLabels } from './studyTopics';
import { getCourseLevels } from './stlCurriculum';
import { parseSearch, searchScore, suggestSearch } from './searchMatch';
import { lessonVocabulary, linkSections, normalizeSearch, unpackVocabulary } from './searchText.mjs';

export { normalizeSearch };

export const courseIndex = getCourseLevels().flatMap((level) => level.sections.flatMap((section) => section.chapters.flatMap((chapter) => {
  const base = `/apprendre/${level.id}/${chapter.id}`;
  const items = [{ ...chapter, path: base }, ...(chapter.lessons || []).map((lesson) => ({ ...lesson, path: `${base}/${lesson.id}` }))];
  return items.map((item) => {
    const singleLesson = !chapter.content && chapter.lessons?.length === 1;
    const moduleCode = chapter.id.startsWith('module-') ? normalizeSearch(chapter.code) : '';
    const alias = item.path !== base ? [chapter.code, chapter.title, ...(singleLesson ? [chapter.summary] : [])] : [];
    const heading = normalizeSearch(item.title);
    const description = normalizeSearch([item.code, item.title, item.summary, ...(item.content ? chapterLabels[item.code] || [] : []), ...(item.skills || []), ...alias].join(' '));
    return {
      ...item, levelId: level.id, levelTitle: level.title, sectionId: section.id, sectionTitle: section.title,
      available: Boolean(item.content || item.lessons?.some((lesson) => lesson.content)),
      singleLessonAlias: Boolean(singleLesson && item.path === base),
      heading, description, moduleCode,
      search: [description, normalizeSearch(section.title), item.content?.lazy ? '' : lessonVocabulary(item.content)].join(' '),
    };
  });
})));

// Un seul petit module, chargé à la première recherche. Une panne n’empêche
// ni la consultation du catalogue, ni un nouvel essai.
let fullText = null;
export function loadFullTextIndex() {
  if (!fullText) {
    fullText = import('virtual:biogy-lesson-words').then(({ default: packed }) => {
      const words = unpackVocabulary(packed);
      for (const item of courseIndex) {
        if (item.content?.lazy) {
          item.sections = linkSections(packed.sections[item.content.id], words[item.content.id]);
          item.search = [item.description, normalizeSearch(item.sectionTitle), words[item.content.id]].join(' ');
        }
      }
      return true;
    }).catch(() => { fullText = null; return false; });
  }
  return fullText;
}

export function searchCourses(query, { level = '', available = false, bookmarks } = {}) {
  const search = parseSearch(query);
  const candidates = courseIndex.filter((item) => (!level || item.levelId === level)
    && (!available || item.available)
    && (!item.singleLessonAlias || bookmarks?.includes(item.path))
    && (!bookmarks || bookmarks.includes(item.path)));
  if (!search.phrase) return candidates;
  return candidates.map(item => ({ item, score: searchScore(item, search) }))
    .filter(result => result.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map(result => result.item);
}

export const suggestCourse = (query, level) => suggestSearch(courseIndex, query, level);
