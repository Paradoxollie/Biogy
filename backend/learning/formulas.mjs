// Le carnet ne contient que les choix et les textes personnels. Les fiches
// du cours restent dans le client, avec un identifiant stable par relation.
const solutions = 'module-5-solutions';
const scales = 'bbd-4-utiliser-echelle';
const plots = 'bbd-3-analyser-courbe';
const food = 'bb1-1-se-nourrir';
const mass = 'module-c-mesures';
const optics = 'c8b-spectrophotometrie';
const dosage = 'c8-dosage-volumetrique';
const terminal = 't8-concentration';
const metrology = 'l3-mesures';
const graph = 'l4-numerique';
const data = 'module-d-numerique';
const separation = 'module-7-separation';
const read = 'bbd-1-analyser-document';
const drawing = 'bbd-5-representer-observation';
const microscope = 'bbb-1-observer-vivant';
const quantities = 't5-solutions-biologie-moleculaire';
const speed = 's1-enzymes-voies';

export const formulaCourses = {
  'concentration-masse': [solutions, mass, terminal, quantities],
  'concentration-molaire': [solutions, dosage, optics, terminal, quantities],
  'quantite-matiere': [solutions, dosage, quantities],
  'masse-molaire': [solutions, terminal, quantities],
  'facteur-dilution': [solutions, terminal, quantities],
  'concentration-initiale': [terminal, solutions, quantities],
  'equivalence': [dosage, terminal],
  'transmittance': [optics, 'module-6-biomolecules'],
  'absorbance': [optics, 'module-6-biomolecules', terminal],
  'beer-lambert': [optics, terminal],
  'etalonnage': [optics, terminal, data, graph],
  'rapport-frontal': [separation, 't7-extraire-separer-purifier'],
  'agrandissement': [scales, microscope, drawing, 'module-1-diversite'],
  'taille-reelle': [scales, microscope, drawing, 'module-1-diversite'],
  'barre-echelle': [scales, drawing, 'module-1-diversite'],
  'longueur': [scales, microscope],
  'moyenne': [mass, data, metrology, graph],
  'incertitude': [mass, metrology, terminal],
  'ecart-relatif': [mass, metrology, read],
  'masse-nette': [metrology, mass],
  'proportion': [food, read, 'bb2-5-transmission-caracteres', 'bbb-2-divisions-cellulaires', 'l1-projet'],
  'evolution': [read, plots, graph, 't2-culture-croissance', 'bb1-5-stabilite-milieu-interieur'],
  'variation': [read, plots, graph, 'bb1-4-rein-excretion'],
  'pente': [plots, data, graph, speed],
  'vitesse': [plots, speed, 'bbc-2-transport-molecules'],
  'portion': [food, 'bb1-2-aliments-nutriments'],
  'energie': [food],
  'frequence': ['bb2-5-transmission-caracteres', 'bbb-2-divisions-cellulaires', 't1-diversite-vivant'],
};

export const forCourse = lesson => Object.keys(formulaCourses).filter(id => formulaCourses[id].includes(lesson));
export const limits = Object.freeze({
  personal: 120, title: 54, formula: 78, purpose: 124, symbol: 12, description: 60,
  unit: 20, terms: 8, note: 220, example: 162,
});

export const personalId = id => typeof id === 'string' && /^perso-[a-f0-9]{32}$/.test(id);
export const validCardId = id => typeof id === 'string' && (Object.hasOwn(formulaCourses, id) || personalId(id));

export class CardError extends Error {}
function requireField(condition, message = 'Fiche invalide. Vérifie les informations saisies.') {
  if (!condition) throw new CardError(message);
}
function text(value, field, optional = false) {
  requireField(typeof value === 'string');
  const clean = value.trim().replace(/\s+/gu, ' ');
  requireField(optional || clean.length > 0, 'Complète le titre, la formule, son utilité et la légende de chaque symbole.');
  requireField(clean.length <= limits[field] && !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(clean),
    'Un champ est trop long ou contient un caractère invisible.');
  return clean;
}

export function cleanContent(input) {
  requireField(input && typeof input === 'object' && !Array.isArray(input));
  const { title, formula, purpose, terms, example = '', note = '' } = input;
  requireField(Array.isArray(terms) && terms.length > 0 && terms.length <= limits.terms, 'Ajoute une ligne par symbole.');
  const symbols = new Set();
  return {
    title: text(title, 'title'), formula: text(formula, 'formula'), purpose: text(purpose, 'purpose'),
    terms: terms.map(row => {
      requireField(Array.isArray(row) && row.length === 3);
      const symbol = text(row[0], 'symbol');
      requireField(!symbols.has(symbol), 'Ce symbole a déjà une légende.');
      symbols.add(symbol);
      return [symbol, text(row[1], 'description'), text(row[2], 'unit', true)];
    }),
    example: text(example, 'example', true), note: text(note, 'note', true),
  };
}

// Une liste blanche commune à l'API et au cache local. Jamais de champ
// utilisateur, de note de classe ou de version fourni par la fiche.
export function cleanCard(id, input) {
  requireField(validCardId(id));
  if (input === null) return null;
  requireField(input && typeof input === 'object' && !Array.isArray(input));
  const { hidden = false, rating = '', content = null } = input;
  requireField(typeof hidden === 'boolean' && ['', 'review', 'known'].includes(rating));
  requireField(!personalId(id) || (content && !hidden));
  return { hidden, rating, content: content === null ? null : cleanContent(content) };
}
