import { describe, it, expect } from 'vitest';
import { newsArticles, selectArticles, newsEdition, excerpt } from './newsEdition';

const item = (n, date, other = {}) => ({ title: 'L’océan et la lumière', link: 'https://exemple.fr/' + n,
  pubDate: date, imageUrl: null, source: 'Revue', description: 'Un sujet à lire.', biotechColor: 'blue', ...other });
const imageUrl = 'https://exemple.fr/image.webp';

describe('Une et fil de presse', () => {
  it('garde la date de la source, sépare les dossiers et écarte les liens incorrects', () => {
    const rows = newsArticles([item(1, null), item(3, '2026-03-01'), item(4, null, { fallback: true }),
      item(2, '2026-03-02', { imageUrl: 'data:text/html,non' }), null, item(1, null),
      item(7, null, { link: 'https://autre.fr@exemple.fr' }), item(9, null, { link: 'javascript:void(0)' })]);
    expect(rows.map(row => row.pubDate)).toEqual(['2026-03-02', '2026-03-01', null]);
    expect(rows[0].imageUrl).toBeNull();
  });
  it('ne reprend pas deux fois le même sujet et conserve toutes les publications dans l’ordre', () => {
    const rows = [item(1, '2026-08-20'), item(2, '2026-08-19', { imageUrl }), item(3, '2026-08-16'),
      item(4, '2026-08-10'), item(5, '2026-08-02')];
    const { lead, wire, next } = newsEdition(rows);
    expect(lead).toBe(rows[1]);
    expect(wire.concat(next)).toEqual([rows[0], ...rows.slice(2)]);
    expect(newsEdition([rows[0], item(6, '2026-08-12', { imageUrl })]).lead).toBe(rows[0]);
    expect(newsEdition([rows[0], item(6, null, { imageUrl })]).lead).toBe(rows[0]);
  });
  it('croise domaine, période et recherche sans accent', () => {
    const rows = newsArticles([item(1, '2026-03-05'), item(2, null), item(3, '2025-03-04'), item(4, '2026-03-05', { biotechColor: 'red' })]);
    expect(selectArticles(rows, { topic: 'blue', period: '30', query: 'ocean REVUE' }, Date.parse('2026-03-10'))).toEqual([rows[0]]);
  });
  it('coupe le chapeau à une phrase quand c’est possible', () => {
    expect(excerpt('La revue de la semaine. Voici une autre phrase.', 33)).toBe('La revue de la semaine.');
    expect(excerpt('Les nuages […]')).toBe('Les nuages…');
  });
});
