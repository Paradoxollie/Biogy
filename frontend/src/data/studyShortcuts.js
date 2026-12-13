import { normalizeSearch } from './searchText.mjs';

const tools = [
  ['/formules', 'Mes formules', 'mes formules calculs carnet fiches bristol symboles grandeurs unites'],
  ['/bac/synthese', 'Terminale · Atelier de synthèse', 'synthese atelier de redaction bac bbb dossier terminale ecrire paragraphe argumente annales'],
  ['/bac/blanc', 'Bac blanc · La couleur bleue', 'bac blanc sujet bbb ecrit entrainement terminale phycocyanine boisson bleu 3h'],
  ['/bac', 'Dossiers courts et oral', 'bac oral dossiers entrainement terminale'],
];
export function studyShortcuts(query, level = '') {
  const clean = normalizeSearch(query);
  if (clean.length < 3) return [];
  return tools.filter(([path, , terms]) => (level !== 'premiere' || path === '/formules') &&
    clean.split(' ').every(token => terms.split(' ').some(word => word.startsWith(token))));
}
