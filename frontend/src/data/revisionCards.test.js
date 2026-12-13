import { expect, it } from 'vitest';
import { courseIndex } from './courseIndex';
import { loadLesson } from './lessonRegistry';
import { deckFor, deckSummary, readCard } from './revisionCards';

const courses = courseIndex.filter(x => x.content);
const all = deckFor(courses);
it('chaque carte du catalogue correspond à un mot ou exercice consultable dans le bilan', async () => {
  const chapters = new Map(await Promise.all(courses.map(async course => [course.id, await loadLesson(course.content.id)])));
  const unique = new Set();
  for (const card of all) {
    const { question, answer, target } = readCard(chapters.get(card.course.id), card);
    expect(question).toBeTruthy();
    expect(answer).toBeTruthy();
    expect(target.startsWith(card.course.path + '?onglet=bilan#')).toBe(true);
    expect(target).toMatch(/#(mot|exercice)-[1-9]\d*$/);
    unique.add(target);
  }
  expect(unique.size).toBe(all.length);
  expect(unique.size).toBeGreaterThan(750);
}, 20000);
it('reprend la première carte inédite ou la première à revoir dans un paquet multi-chapitres', () => {
  const cards = [all[4], all.at(-1), all[1]];
  const first = { [cards[0].key]: { seen: [1,4], marked: [4] } };
  expect(deckSummary(cards, first)).toEqual({ known: 1, missed: [cards[2]], seen: 2, start: 1 });
  const done = { ...first, [cards[1].key]: { seen: [cards[1].index], marked: [cards[1].index] } };
  expect(deckSummary(cards, done)).toEqual({ known: 2, missed: [cards[2]], seen: 3, start: 2 });
});
