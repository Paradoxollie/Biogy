import { normalizeSearch } from './searchText.mjs';

const skip = new Set(('l le la les du de des d un une et ou a au aux en sur dans pour par ce ces son sa ses que qu comment ' +
  'avec quelle quel quelles quels est il elle s cours quiz qcm stl').split(' '));
const levels = { premiere: 'premiere', '1ere': 'premiere', '1re': 'premiere', terminale: 'terminale' };
const plural = word => word.length > 4 && word.endsWith('s') ? word.slice(0, -1) : word;
const exact = (text, word) => (' ' + text + ' ').includes(' ' + word + ' ');
const contains = (text, word) => word.length <= 2 ? exact(text, word) : text.startsWith(word) || text.includes(' ' + word);

export function parseSearch(query) {
  const phrase = normalizeSearch(query).replace(/\b([stl]|at) (\d+)\b/g, '$1$2');
  const tokens = phrase.split(' ').filter(Boolean);
  const scope = tokens.find(token => Object.hasOwn(levels, token));
  const significant = tokens.filter(w => w !== scope && !skip.has(w));
  const terms = significant.length || scope ? significant : tokens;
  const codeText = tokens.filter(w => !['cours', 'stl', 'quiz', 'qcm', 'en', 'de', scope].includes(w)).join(' ');
  const moduleCode = /^module ([a-d]|\d+)$/.exec(codeText)?.[1];
  const code = /^(?:\d+(?: \d+)?|[abcd] ?\d+[a-z]?|(?:[stl]|at)\d+)$/.test(codeText) ? codeText : '';
  return { phrase, code, moduleCode, terms, words: [...new Set(terms.map(plural))], level: levels[scope] || '' };
}

function wordFound(text, word) {
  if (word.length <= 2) return exact(text, word);
  return contains(text, word) || (word.length >= 5 && text.includes(word));
}

export function searchScore(item, query) {
  const { words, phrase, code, level } = query;
  if (level && item.levelId !== level) return -1;
  if (query.moduleCode) return item.moduleCode === query.moduleCode ? 100 : -1;
  const label = normalizeSearch(item.code);
  if (code) {
    if (label === code) return 100;
    if (item.moduleCode === code) return 98;
    if (label.replace(' ', '') === code) return 95;
    return /^\d+$/.test(code) && label.startsWith(code + ' ') ? 90 : -1;
  }
  if (!words.length) return 0;
  if (item.heading === phrase || label === phrase) return 100;
  if (!words.every(word => wordFound(item.search, word))) return -1;
  if (contains(item.heading, phrase)) return 90;
  if (words.every(word => contains(item.heading, word))) return 80;
  const definitions = item.sections?.definitions;
  if (definitions?.some(entry => words.every(word => contains(entry.text, word)))) {
    return item.sections.titles.some(entry => words.every(word => contains(entry.text, word))) ? 75 : 70;
  }
  if (item.sections?.titles.some(entry => words.every(word => contains(entry.text, word)))) return 60;
  if (words.every(word => contains(item.description, word))) return 50;
  if (words.every(word => item.sections?.refs.has(word) || item.sections?.refs.has(word + 's'))) return 40;
  if (words.every(word => contains(item.search, word))) return 30;
  return 20;
}

// Les libellés montrés dans les résultats viennent de la leçon elle-même.
// Une réponse au quiz n’est jamais utilisée comme extrait.
export function findPassage(item, query) {
  if (!item.sections) return null;
  const { words, code, moduleCode } = parseSearch(query);
  if (moduleCode || code || !words.length || words.every(w => w.length < 2)) return null;
  const { definitions, titles, course, refs } = item.sections;
  const matches = text => words.every(w => contains(text, w));
  const precise = definitions.findIndex(({ text }) => matches(text) && text.split(' ').length === words.length);
  const term = precise === -1 ? definitions.findIndex(({ text }) => matches(text)) : precise;
  if (term >= 0) return {
    path: item.path + '?onglet=bilan#mot-' + (term + 1), title: definitions[term].title, label: 'Définition',
  };
  let target = titles.findIndex(({ text }) => matches(text)) + 1;
  if (!target) {
    // Pour les requêtes de plusieurs mots, une partie qui en contient
    // plusieurs passe avant une mention isolée. À égalité, le mot le plus long l’emporte.
    const scores = new Map();
    for (const word of words) {
      const index = refs.get(word) || refs.get(word + 's');
      if (index) scores.set(index, (scores.get(index) || 0) + 1 + Math.min(word.length, 20) / 100);
    }
    target = [...scores].sort((a, b) => b[1] - a[1])[0]?.[0];
  }
  if (!target) return null;
  const activity = target > course;
  const number = activity ? target - course : target;
  return {
    path: item.path + (activity ? '?onglet=guide#activite-' : '#partie-') + number,
    title: titles[target - 1].title, label: (activity ? 'Activité ' : 'Partie ') + number,
  };
}

// Une faute de frappe ne change jamais silencieusement la requête.
function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let before;
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(prev[j] + 1, current[j - 1] + 1, prev[j - 1] + Number(a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) current[j] = Math.min(current[j], 1 + before[j-2]);
    }
    before = prev;
    prev = current;
  }
  return prev[b.length];
}

export function suggestSearch(items, query, level) {
  const { terms, code, level: scope } = parseSearch(query);
  if (code || terms.length !== 1 || terms[0].length < 4 || terms[0].length > 32) return '';
  const token = terms[0];
  const distance = token.length >= 8 ? 2 : 1;
  const candidates = new Map();
  for (const item of items) {
    if (!item.content || ((level || scope) && item.levelId !== (level || scope))) continue;
    const phrases = [item.title, ...(item.sections ? [...item.sections.definitions, ...item.sections.titles].map(s => s.title) : [])];
    for (const title of phrases) {
      for (const raw of title.match(/[\p{L}]+/gu) || []) {
        const word = normalizeSearch(raw);
        if (word === token) return '';
        if (word.length < 4 || Math.abs(word.length - token.length) > distance || skip.has(word)) continue;
        if (!candidates.has(word)) candidates.set(word, { display: raw.toLocaleLowerCase('fr'), count: 0 });
        candidates.get(word).count++;
      }
    }
  }
  return [...candidates].map(([word, value]) => ({ ...value, diff: editDistance(word, token) }))
    .filter(x => x.diff <= distance).sort((a, b) => a.diff - b.diff || b.count - a.count)[0]?.display || '';
}
