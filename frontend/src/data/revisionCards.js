import { catalog } from '../../../backend/learning/progress.mjs';

// Le catalogue suffit pour composer un paquet, compter les cartes à revoir
// ou mélanger un niveau entier. On ne charge que le cours de la carte visible.
export function deckFor(courses) {
  return courses.flatMap(course => {
    const key = 'cards:' + course.id;
    return Array.from({ length: catalog[key]?.total || 0 }, (_, index) =>
      ({ key, id: key + ':' + index, course, index }));
  });
}

export function readCard(content, card) {
  const { course, index } = card;
  const words = content.review.vocabulary;
  const word = words[index];
  const exercise = content.review.exercises[index - words.length];
  const path = course.path + '?onglet=bilan#';
  if (word) return {
    question: word.term, answer: word.definition, type: 'Vocabulaire', target: path + 'mot-' + (index + 1),
  };
  if (exercise) return {
    question: exercise.statement, answer: exercise.answer, type: 'Exercice', target: path + 'exercice-' + (index - words.length + 1),
  };
  throw new Error('Carte absente du chapitre.');
}

export function deckSummary(cards, records) {
  const missed = [];
  let known = 0;
  let unseen = -1;
  for (const [i, card] of cards.entries()) {
    const row = records[card.key];
    if (row?.marked?.includes(card.index)) known++;
    else if (row?.seen?.includes(card.index)) missed.push(card);
    else if (unseen === -1) unseen = i;
  }
  return { known, missed, seen: known + missed.length, start: unseen >= 0 ? unseen : Math.max(0, cards.indexOf(missed[0])) };
}
