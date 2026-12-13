// Le code officiel reste visible. Le titre court et la consigne permettent de
// retrouver un chapitre sans connaître le nom de sa rubrique dans le programme.
export const studyTopics = [
  { id: 'biotechnologies-transversal', level: 'premiere', label: 'Repères de laboratoire', art: 'verrerie', color: 'lagoon' },
  { id: 'biotechnologies-fondamentaux', level: 'premiere', label: 'Techniques et mesures', art: 'microscope', color: 'cobalt' },
  { id: 'nutrition', level: 'premiere', label: 'Nutrition et digestion', art: 'cellule', color: 'orchard' },
  { id: 'heredite', level: 'premiere', label: 'Reproduction et hérédité', art: 'cellule', color: 'berry' },
  { id: 'biomolecules', level: 'premiere', label: 'Molécules et cellules', art: 'cellule', color: 'iris' },
  { id: 'documents', level: 'premiere', label: 'Documents et graphiques', art: 'microscope', color: 'umber' },
  { id: 'partie-s', level: 'terminale', label: 'Mécanismes du vivant', art: 'microbes', color: 'marine' },
  { id: 'partie-t', level: 'terminale', label: 'Technologies du vivant', art: 'pipette', color: 'indigo' },
  { id: 'partie-l', level: 'terminale', label: 'Projet et laboratoire', art: 'verrerie', color: 'rust' },
];

export const sharedTopics = {
  'biochimie-biologie-thematiques': ['nutrition', 'heredite'],
  'biochimie-biologie-transversaux': ['biomolecules', 'documents'],
};
export function topicOf({ sectionId, code }) {
  if (sectionId === 'biochimie-biologie-thematiques') return code.startsWith('1.') ? 'nutrition' : 'heredite';
  if (sectionId === 'biochimie-biologie-transversaux') return code.startsWith('D.') ? 'documents' : 'biomolecules';
  return sectionId;
}
export function identifyTopic(item) {
  return studyTopics.find(topic => topic.id === topicOf(item));
}

// Libellés de navigation. La page conserve l’intitulé complet du chapitre.
export const chapterLabels = {
  C1: ['Découverte des biotechnologies', 'Relier un produit à son origine biologique et à son usage.'],
  C4: ['Sécurité au laboratoire', 'Distinguer ce qui est dangereux, le risque encouru et le dommage possible.'],
  AT7: ['Analyse d’une situation à risque', 'Lire une situation de travail et justifier une mesure de prévention.'],
  C: ['Fiabilité des mesures', 'Comparer des résultats et expliquer le rôle de l’incertitude.'],
  D: ['Outils numériques', 'Organiser les données d’un tableau pour les rendre lisibles.'],
  1: ['Diversité du vivant au microscope', 'Relier une observation à son échelle et comparer les tailles.'],
  2: ['Les micro-organismes et leur milieu', 'Distinguer une observation de l’explication proposée.'],
  3: ['Identification des micro-organismes', 'Distinguer ce qu’un document établit et ce qui reste incertain.'],
  4: ['Dénombrement et limites du comptage', 'Interpréter un résultat chiffré en tenant compte de son unité.'],
  5: ['Solutions et concentrations', 'Choisir la bonne grandeur et garder des unités cohérentes.'],
  6: ['Reconnaissance des biomolécules', 'Évaluer ce que permet de conclure une comparaison.'],
  7: ['Séparation des mélanges', 'Relier les propriétés des constituants aux différences observées.'],
  C8: ['Dosage volumétrique', 'Repérer l’équivalence et retrouver une concentration.'],
  C8b: ['Spectrophotométrie et absorbance', 'Suivre la lumière à travers des filtres et lire une droite d’étalonnage.'],
  '1.1': ['Équilibre alimentaire', 'Comparer une portion, une valeur pour 100 g et un apport quotidien.'],
  '1.2': ['Digestion des aliments', 'Relier les transformations digestives aux organes concernés.'],
  '1.3': ['Absorption des nutriments', 'Retrouver les trajets suivis après le passage de la paroi intestinale.'],
  '1.4': ['Rein et excrétion', 'Établir un bilan des échanges et expliquer la formation de l’urine.'],
  '1.5': ['Stabilité du milieu intérieur', 'Expliquer comment l’organisme régule une grandeur.'],
  '2.1': ['Du génotype au phénotype', 'Relier une variation de l’ADN à un caractère observable.'],
  '2.2': ['Testicules et ovaires', 'Distinguer production de gamètes et sécrétion d’hormones.'],
  '2.3': ['Régulation hormonale', 'Relier des variations hormonales aux événements du cycle.'],
  '2.4': ['Gamètes et fécondation', 'Suivre le nombre de chromosomes au cours de la reproduction.'],
  '2.5': ['Hérédité et probabilités', 'Lire un arbre généalogique et discuter des probabilités.'],
  'A.1': ['Glucides, protides et lipides', 'Reconnaître les grandes familles à partir de leur structure.'],
  'A.2': ['Structures et fonctions', 'Expliquer les rôles variés des glucides et des protéines.'],
  'A.3': ['Les acides nucléiques', 'Différencier ADN et ARN à partir de leurs constituants.'],
  'A.4': ['Les membranes biologiques', 'Relier l’organisation d’une membrane à ses fonctions.'],
  'B.1': ['Observer le vivant', 'Distinguer grossissement et pouvoir de résolution.'],
  'B.2': ['Les divisions cellulaires', 'Comparer la mitose et la méiose à partir de schémas.'],
  'C.1': ['Communication hormonale', 'Identifier la cellule qui émet le signal et celle qui y répond.'],
  'C.2': ['Transport des molécules', 'Expliquer un déplacement à l’échelle de la cellule et du tissu.'],
  'D.1': ['Lire un document scientifique', 'Distinguer données, interprétations et conclusions.'],
  'D.2': ['Lire un organigramme', 'Reconnaître la chronologie, les choix et les branches d’un schéma.'],
  'D.3': ['Analyser une courbe', 'Décrire une évolution et interpréter la pente.'],
  'D.4': ['Utiliser une échelle', 'Passer d’une longueur mesurée sur une image à la taille réelle.'],
  'D.5': ['Du dessin au schéma', 'Choisir ce que la représentation doit montrer et légender.'],
  S1: ['Enzymes et métabolisme', 'Expliquer le rôle des enzymes et dresser un bilan de matière.'],
  S2: ['Immunité et vaccination', 'Relier anticorps et mémoire immunitaire, puis interpréter une efficacité.'],
  S3: ['ADN, réplication et cycle cellulaire', 'Lire les variations de quantité d’ADN et discuter le contrôle des divisions.'],
  S4: ['Micro-organismes et santé', 'Comparer des microbiotes et vérifier le vocabulaire d’une affiche sur le VIH.'],
  T1: ['Observer la diversité du vivant', 'Comparer des objets biologiques en tenant compte des échelles.'],
  T2: ['Croissance et lecture de courbes', 'Interpréter les écarts sur un axe logarithmique.'],
  T3: ['Identification et classement', 'Discuter la fiabilité d’un classement à partir d’un tableau.'],
  T4: ['Dénombrement et représentativité', 'Expliquer ce qu’un échantillon permet de déduire sur un ensemble.'],
  T5: ['Solutions et microvolumes', 'Vérifier des conversions et lire un tableau à double entrée.'],
  T6: ['Caractériser les biomolécules', 'Faire la différence entre un indice, une mesure et une preuve.'],
  T7: ['Séparation et purification', 'Comparer une proportion dans un mélange et une quantité totale.'],
  T8: ['Concentration et étalonnage', 'Lire une droite et déterminer le domaine où une estimation reste valable.'],
  T9: ['Technologies de l’ADN', 'Évaluer la portée d’un document et les limites de son interprétation.'],
  T10: ['Biotechnologies végétales', 'Distinguer le nombre d’individus et la diversité d’une collection.'],
  L1: ['Démarche de projet', 'Formuler une question et définir des critères de décision.'],
  L2: ['Prévention des risques', 'Repérer les risques et argumenter une décision de prévention.'],
  L3: ['Mesure et incertitude', 'Confronter un intervalle de mesure à une exigence de conformité.'],
  L4: ['Données numériques', 'Interpréter un graphique en repérant les données manquantes.'],
};
