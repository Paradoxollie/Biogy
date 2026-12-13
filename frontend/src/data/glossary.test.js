import { describe, expect, it } from 'vitest';
import { findTerms, glossaryFor, termKey } from './glossary';
import { courseIndex } from './courseIndex';
import { readCard } from './revisionCards';
import { loadAllLessons } from './lessonRegistry';

const courses = ['a', 'b'].map(id => ({ id, content: { id } }));
const words = glossaryFor(courses, {
  a: [['Échelle', 'Un rapport de longueurs.'], ['Lumière', 'Espace intérieur.']],
  b: [['Barre d’échelle', 'Un trait.'], ['Lumière', 'Rayonnement visible.']],
});

describe('Lexique de lecture', () => {
  it('limite la liste initiale au chapitre et conserve l’ordre des cartes', () => {
    expect(findTerms(words, ' ', 'b').map(item => item.term)).toEqual(['Barre d’échelle', 'Lumière']);
    expect(findTerms(words, 'd echelle', 'a').map(item => item.index)).toEqual([0]);
  });
  it('distingue les homonymes et fait passer le mot exact devant le contexte', () => {
    expect(findTerms(words, 'lumiere', 'b').map(item => item.course.id)).toEqual(['b', 'a']);
    expect(findTerms(words, 'echelle', 'b').map(item => item.term)).toEqual(['Échelle', 'Barre d’échelle']);
    expect(findTerms(words, 'espace interieur', 'b')[0].term).toBe('Lumière');
    expect(termKey("BARRE d'échelle")).toBe('barre d’échelle');
    expect(termKey('Cote')).not.toBe(termKey('Côte'));
  });
  it('retrouve la bonne carte et la bonne définition dans tous les cours', async () => {
    const lessons = await loadAllLessons();
    const { default: dictionary } = await import('virtual:biogy-glossary');
    const entries = glossaryFor(courseIndex, dictionary);
    expect(entries).toHaveLength(Object.values(lessons).reduce((n, l) => n + l.review.vocabulary.length, 0));
    for (const entry of entries) {
      const card = readCard(lessons[entry.course.content.id], entry);
      expect([card.question, card.answer]).toEqual([entry.term, entry.definition]);
      expect(findTerms(entries, entry.term, entry.course.content.id)).toContain(entry);
    }
  }, 20000);
});
