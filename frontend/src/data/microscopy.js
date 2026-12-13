import diatomsSm from '../assets/visuals/diatomees-720.webp';
import diatoms from '../assets/visuals/diatomees-1520.webp';
import cellsSm from '../assets/visuals/hela-720.webp';
import cells from '../assets/visuals/hela-1520.webp';
import stemSm from '../assets/visuals/xyleme-720.webp';
import stem from '../assets/visuals/xyleme-1520.webp';

const observation = '/apprendre/premiere/bbb-structures-fonctions/bbb-1-observer-vivant';

export const plates = [
  {
    title: 'Diatomées', technique: 'Microscopie sur fond noir',
    src: diatoms, small: diatomsSm, width: 1520, height: 999,
    alt: 'Formes circulaires et allongées de diatomées aux contours lumineux sur fond sombre.',
    credit: 'Gordon T. Taylor, Stony Brook University',
    url: 'https://commons.wikimedia.org/wiki/File:Diatoms_through_the_microscope.jpg',
    question: 'Vois-tu deux formes différentes ?',
    text: 'Cherche un disque, puis une forme en fuseau. Les diatomées sont des algues unicellulaires entourées d’une enveloppe de silice, le frustule. Un même objet peut aussi changer d’allure selon son orientation.',
    path: '/apprendre/premiere/module-1-diversite', course: 'La diversité du vivant',
  },
  {
    title: 'Cellules HeLa', technique: 'Microscopie à fluorescence',
    src: cells, small: cellsSm, width: 1520, height: 1140,
    alt: 'Noyaux bleus de cellules HeLa au milieu de faisceaux de filaments rouges et cyan.',
    credit: 'National Institutes of Health (NIH)',
    url: 'https://commons.wikimedia.org/wiki/File:HeLa-II.jpg',
    question: 'Que représentent les couleurs ?',
    text: 'Les noyaux apparaissent en bleu. Le cyan signale les microtubules et le rouge les filaments d’actine. Ces deux réseaux font partie du cytosquelette. Les couleurs servent ici à distinguer des structures dans la cellule.',
    path: observation, course: 'Observer le vivant',
  },
  {
    title: 'Coupe de tige', technique: 'Microscopie optique',
    src: stem, small: stemSm, width: 1520, height: 1140,
    alt: 'Coupe transversale d’une tige végétale où se distinguent de grandes ouvertures circulaires.',
    credit: 'Dante, Wikimedia Commons',
    url: 'https://commons.wikimedia.org/wiki/File:Xylem.jpg',
    question: 'Que sont les grandes ouvertures ?',
    text: 'La tige est coupée en travers. Les ouvertures correspondent à la lumière des vaisseaux du xylème. Ce tissu conduit l’eau et les sels minéraux dans la plante. Le cliché montre la structure du tissu, sans renseigner sur la vitesse de circulation.',
    path: observation, course: 'Observer le vivant',
  },
];

export function plateFigure(index, caption) {
  const { src, alt, small, width, height, credit, url } = plates[index];
  return { type: 'figure', image: { src, alt, small, width, height, url, kind: 'micro' }, caption, credit };
}
