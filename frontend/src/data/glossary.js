import { normalizeSearch } from './searchText.mjs';

export function glossaryFor(courses, dictionary) {
  return courses.filter(course => course.content).flatMap(course =>
    (dictionary[course.content.id] || []).map(([term, definition], index) => ({
      course, index, term, definition, title: normalizeSearch(term), text: normalizeSearch(definition),
    })));
}

// Un mot peut avoir des sens différents selon le chapitre. On garde le contexte et
// l’index de chaque définition, qui correspond aussi à sa carte de révision.
export function findTerms(entries, query, lessonId) {
  const phrase = normalizeSearch(query);
  if (!phrase) return entries.filter(item => item.course.content.id === lessonId);
  const tokens = phrase.split(' ');
  return entries.map(item => {
    const { title, text, course } = item;
    let score;
    if (title === phrase) score = 0;
    else if (title.startsWith(phrase)) score = 1;
    else if (title.includes(phrase)) score = 2;
    else if (tokens.every(token => title.includes(token))) score = 3;
    else if (phrase.length >= 3 && tokens.every(token => title.includes(token) || (token.length > 1 && text.includes(token)))) score = 4;
    else return null;
    return { item, score: score * 2 + Number(course.content.id !== lessonId) };
  }).filter(Boolean).sort((a, b) => a.score - b.score || a.item.title.localeCompare(b.item.title, 'fr'))
    .map(result => result.item);
}

export const termKey = text => text.trim().toLocaleLowerCase('fr').replaceAll("'", '’');
