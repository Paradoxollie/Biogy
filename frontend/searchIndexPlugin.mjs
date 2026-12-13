import { readLessonData } from './scripts/read-lessons.mjs';
import { lessonVocabulary, packVocabulary, sectionIndex } from './src/data/searchText.mjs';

// Le texte intégral et le lexique se chargent séparément dans le navigateur.
// Les deux index partagent une seule lecture des leçons pendant la compilation.
function readLessons(root) {
  return readLessonData(async load => {
    const { loadAllLessons } = await load('lessonRegistry');
    return loadAllLessons();
  }, root);
}

function textIndex(lessons) {
  const words = Object.fromEntries(Object.entries(lessons).map(([key, lesson]) => {
    if (key !== lesson.id) throw new Error(`Identifiant incohérent pour la leçon ${key}`);
    return [key, lessonVocabulary(lesson)];
  }));
  const sections = Object.fromEntries(Object.entries(lessons).map(([key, lesson]) =>
    [key, sectionIndex(lesson, words[key])]));
  return { ...packVocabulary(words), sections };
}

function glossary(lessons) {
  return Object.fromEntries(Object.entries(lessons).map(([key, lesson]) =>
    [key, lesson.review.vocabulary.map(({ term, definition }) => [term, definition])]));
}

export function searchIndexPlugin() {
  const indexes = new Map([
    ['virtual:biogy-lesson-words', textIndex],
    ['virtual:biogy-glossary', glossary],
  ]);
  let root;
  let source;
  return {
    name: 'biogy-lesson-words',
    configResolved(config) { root = config.root; },
    resolveId(id) { if (indexes.has(id)) return '\0' + id; },
    async load(id) {
      const build = id.startsWith('\0') && indexes.get(id.slice(1));
      if (!build) return;
      source ||= readLessons(root).catch(error => { source = null; throw error; });
      return `export default ${JSON.stringify(build(await source))};`;
    },
    handleHotUpdate({ file, server, modules }) {
      if (!/\/src\/data\/(premiere|terminale)\//.test(file)) return;
      source = null;
      const updated = [...indexes.keys()].map(id => server.moduleGraph.getModuleById('\0' + id)).filter(Boolean);
      return [...modules, ...updated];
    },
    buildEnd() { source = null; },
  };
}
