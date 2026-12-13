// Même normalisation à la compilation et dans le navigateur.
export const normalizeSearch = (text) => String(text ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr')
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const technicalFields = new Set(['id', 'src', 'small', 'url', 'type', 'kind', 'version', 'model', 'questionType']);

export function lessonVocabulary(content) {
  const words = new Set();
  function collect(value) {
    if (typeof value === 'string') {
      for (const word of normalizeSearch(value).split(' ')) {
        if (word) words.add(word);
      }
    } else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        if (!technicalFields.has(key)) collect(child);
      }
    }
  }
  collect(content);
  return [...words].sort().join(' ');
}

// Un exemplaire de chaque terme suivi de la liste des leçons correspondantes.
// Chaque référence prend un caractère (A pour la première, B pour la deuxième…).
// L’espace sépare les champs, il n’apparaît ni dans un mot ni dans les références.
const firstRef = 'A'.charCodeAt(0);

export function packVocabulary(vocabulary) {
  const ids = Object.keys(vocabulary);
  const index = new Map();
  ids.forEach((id, i) => {
    const letter = String.fromCharCode(firstRef + i);
    for (const word of vocabulary[id].split(' ')) {
      if (word) index.set(word, (index.get(word) || '') + letter);
    }
  });
  const entries = [...index.keys()].sort().map(word => word + ' ' + index.get(word));
  return { ids, text: entries.join(' ') };
}

export function unpackVocabulary({ ids, text }) {
  const words = ids.map(() => []);
  const fields = text.split(' ');
  for (let i = 0; i + 1 < fields.length; i += 2) {
    for (const ref of fields[i + 1]) words[ref.charCodeAt(0) - firstRef].push(fields[i]);
  }
  return Object.fromEntries(ids.map((id, i) => [id, words[i].join(' ')]));
}

// L’ordre des mots est celui de lessonVocabulary. Une lettre par mot suffit
// pour pointer vers une partie du cours ou une activité sans envoyer le texte.
export function sectionIndex(lesson, words) {
  const parts = lesson.course.parts;
  const activities = lesson.guided.activities;
  const sections = [...parts, ...activities];
  const refs = new Map();
  for (let i = sections.length - 1; i >= 0; i--) {
    for (const word of lessonVocabulary(sections[i]).split(' ')) refs.set(word, i + 1);
  }
  // Une mention dans un titre est plus utile qu’une simple occurrence.
  for (let i = sections.length - 1; i >= 0; i--) {
    for (const word of normalizeSearch(sections[i].title).split(' ')) refs.set(word, i + 1);
  }
  return {
    titles: sections.map(item => item.title),
    course: parts.length,
    definitions: lesson.review.vocabulary.map(v => v.term),
    refs: words.split(' ').map(word => String.fromCharCode(firstRef + (refs.get(word) || 0))).join(''),
  };
}

export function linkSections(index, words) {
  const refs = new Map();
  words.split(' ').forEach((word, i) => {
    const ref = index.refs.charCodeAt(i) - firstRef;
    if (ref) refs.set(word, ref);
  });
  const clean = title => ({ title, text: normalizeSearch(title) });
  return { refs, course: index.course, titles: index.titles.map(clean), definitions: index.definitions.map(clean) };
}
