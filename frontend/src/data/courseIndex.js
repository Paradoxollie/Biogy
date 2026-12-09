import { getCourseLevels } from './stlCurriculum';
import { loadAllLessons } from './lessonRegistry';

export const normalizeSearch = (text) => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('fr').replace(/[’']/g, ' ');

const technicalFields = new Set(['id', 'src', 'url', 'type', 'kind', 'version']);
function searchableText(content) {
  const text = [];
  function collect(value) {
    if (typeof value === 'string') text.push(value);
    else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        if (!technicalFields.has(key)) collect(child);
      }
    }
  }
  collect(content);
  return text.join(' ');
}

export const courseIndex = getCourseLevels().flatMap((level) => level.sections.flatMap((section) => section.chapters.flatMap((chapter) => {
  const base = `/apprendre/${level.id}/${chapter.id}`;
  const items = [{ ...chapter, path: base }, ...(chapter.lessons || []).map((lesson) => ({ ...lesson, path: `${base}/${lesson.id}` }))];
  return items.map((item) => {
    const singleLesson = !chapter.content && chapter.lessons?.length === 1;
    const alias = singleLesson && item.path !== base ? [chapter.code, chapter.title, chapter.summary] : [];
    const heading = normalizeSearch(item.title);
    const description = normalizeSearch([item.code, item.title, item.summary, ...(item.skills || []), ...alias].join(' '));
    return {
      ...item, levelId: level.id, levelTitle: level.title, sectionTitle: section.title,
      available: Boolean(item.content || item.lessons?.some((lesson) => lesson.content)),
      singleLessonAlias: Boolean(singleLesson && item.path === base),
      heading, description,
      search: [description, normalizeSearch(section.title), item.content?.lazy ? '' : normalizeSearch(searchableText(item.content))].join(' '),
    };
  });
})));

// Les leçons au format 2 sont chargées à la demande : la première recherche
// télécharge leur texte pour chercher aussi à l'intérieur des cours.
let fullText = null;
export function loadFullTextIndex() {
  if (!fullText) {
    fullText = loadAllLessons().then((lessons) => {
      courseIndex.forEach((item) => {
        const lesson = item.content?.lazy ? lessons[item.content.id] : null;
        if (lesson) item.search = [item.description, normalizeSearch(item.sectionTitle), normalizeSearch(searchableText(lesson))].join(' ');
      });
      return true;
    }).catch(() => { fullText = null; return false; });
  }
  return fullText;
}

export function searchCourses(query, { level = '', available = false, bookmarks } = {}) {
  const phrase = normalizeSearch(query).trim();
  const words = phrase.split(/\s+/).filter(Boolean);
  const matches = courseIndex.filter((item) => (!level || item.levelId === level)
    && (!available || item.available)
    && (!item.singleLessonAlias || bookmarks?.includes(item.path))
    && (!bookmarks || bookmarks.includes(item.path))
    && words.every((word) => item.search.includes(word)));
  if (!words.length) return matches;
  function priority(item) {
    if (item.heading === phrase || normalizeSearch(item.code) === phrase) return 4;
    if (item.heading.includes(phrase)) return 3;
    if (words.every((word) => item.heading.includes(word))) return 2;
    if (words.every((word) => item.description.includes(word))) return 1;
    return 0;
  }
  return matches.sort((a, b) => priority(b) - priority(a));
}
