import { personalId } from '../../../backend/learning/formulas.mjs';
import { families, formulas } from './formulas';
import { normalizeSearch } from './searchText.mjs';

// Le même identifiant dans plusieurs chapitres ne donne qu’une seule fiche.
// Un ancien cours, un quiz direct ou un travail déjà synchronisé comptent aussi.
export function formulaDeck(records, cards) {
  const studied = new Set();
  for (const [key, progress] of Object.entries(records)) {
    const [kind, course] = key.split(':');
    if (['course', 'quiz', 'guide', 'critique', 'cards', 'figure', 'self'].includes(kind) &&
        (progress?.openedAt || progress?.reviewed || progress?.marked?.length || progress?.seen?.length ||
        progress?.pending?.count || Number.isInteger(progress?.last))) studied.add(course);
  }
  const personal = Object.entries(cards).filter(([id, entry]) => personalId(id) && entry?.content)
    .map(([id]) => ({ id, family: 'personal', courses: [] }));
  const grouped = Object.keys(families).flatMap(family => formulas.filter(source => source.family === family));
  return [...grouped, ...personal].map(source => {
    const prefs = cards[source.id];
    const content = prefs?.content ?? source.content;
    const auto = source.courses.some(course => studied.has(course));
    const included = !prefs?.hidden && (auto || Boolean(prefs));
    const practice = source.practice && content.formula === source.content.formula &&
      JSON.stringify(content.terms) === JSON.stringify(source.content.terms) ? source.practice : null;
    return {
      ...source, prefs, content, practice, original: source.content, auto, included,
      rating: prefs?.rating || '', custom: Boolean(prefs?.content),
    };
  });
}

export function searchDeck(deck, text, courseById) {
  if (!text.trim()) return deck;
  const tokens = normalizeSearch(text).split(/\s+/).filter(Boolean);
  return deck.filter(item => {
    const { content, family, courses } = item;
    const haystack = normalizeSearch([
      families[family][0], content.title, content.formula, content.purpose, ...content.terms.flat(), content.note,
      ...courses.map(id => courseById.get(id)?.heading),
    ].join(' '));
    return tokens.every(token => haystack.includes(token));
  });
}

// Accepte les écritures scolaires 0,25 et 0.25 sans interpréter une expression.
export function checkNumber(raw, expected) {
  const value = raw.trim().replace('−', '-').replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return null;
  return Math.abs(Number(value) - expected) < 1e-9;
}

// Pas de HTML généré. On associe une légende au symbole entier le plus
// long afin de ne pas confondre C avec C₀, ou un nombre avec son indice.
export function formulaTokens(line, terms) {
  const symbols = terms.map(([symbol]) => symbol).filter(Boolean).sort((a, b) => b.length - a.length);
  const tokens = [];
  let plain = '';
  for (let i = 0; i < line.length;) {
    const found = symbols.find(symbol => line.startsWith(symbol, i));
    if (!found) { plain += line[i++]; continue; }
    if (plain) tokens.push({ text: plain });
    plain = '';
    tokens.push({ text: found, index: terms.findIndex(t => t[0] === found) });
    i += found.length;
  }
  if (plain) tokens.push({ text: plain });
  return tokens;
}
