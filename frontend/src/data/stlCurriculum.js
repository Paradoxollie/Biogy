import { hasLesson } from './lessonRegistry';
import { BIOBIO_LESSONS } from './premiere/biobioLessons';

export const COURSE_REFERENCES = [
  {
    id: 'stl-hub',
    title: 'Programmes et ressources en série STL',
    source: 'Éduscol',
    url: 'https://eduscol.education.gouv.fr/5859/programmes-et-ressources-en-serie-stl',
  },
  {
    id: 'premiere-biobio',
    title: 'Programme de biochimie-biologie de Première STL',
    source: 'Éduscol',
    url: 'https://eduscol.education.gouv.fr/sites/default/files/document/spe645annexe11063584pdf-82689.pdf',
  },
  {
    id: 'premiere-biotech',
    title: 'Programme de biotechnologies de Première STL',
    source: 'Éduscol',
    url: 'https://eduscol.education.gouv.fr/sites/default/files/document/spe645annexe222-11063862pdf-82692.pdf',
  },
  {
    id: 'terminale-bbb',
    title: 'Programme de biochimie, biologie et biotechnologies de Terminale STL',
    source: 'Éduscol',
    url: 'https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf',
  },
  {
    id: 'discipline',
    title: 'Biotechnologies, sciences et techniques médico-sociales',
    source: 'Éduscol',
    url: 'https://eduscol.education.gouv.fr/4404/biotechnologies-sciences-et-techniques-medico-sociales',
  },
  {
    id: 'delagrave-biotech-1re',
    title: 'Biotechnologies 1re STL, édition 2016 — fiche de l’éditeur',
    source: 'Delagrave',
    url: 'https://www.editions-delagrave.fr/site/302881',
  },
  {
    id: 'lecture-programme-premiere',
    title: 'Explications pour la lecture du programme de Première STL biotechnologies',
    source: 'Académie de Grenoble',
    url: 'https://sti-biotechnologies-pedagogie.web.ac-grenoble.fr/sites/default/files/Media/document/1btk-1_btk-explications-lecture-du-programme-biotechnologies_0.pdf',
  },
  {
    id: 'grenoble-microscope',
    title: 'Microscopie optique',
    source: 'Académie de Grenoble',
    url: 'https://sti-biotechnologies-pedagogie.web.ac-grenoble.fr/travailler-au-laboratoire/microscopie-optique',
  },
  {
    id: 'mesure-microscope',
    title: 'Mesurer les dimensions d’un objet au microscope photonique (PDF)',
    source: 'Académie de Grenoble',
    url: 'https://sti-biotechnologies-pedagogie.web.ac-grenoble.fr/sites/default/files/Media/document/2_-_mesure_au_microscope.pdf',
  },
  {
    id: 'edubase-techniques',
    title: 'Accompagnement des techniques de biotechnologies',
    source: 'Edubase',
    url: 'https://edubase.eduscol.education.fr/fiche/21971',
  },
  {
    id: 'edubase-decouverte',
    title: 'À la découverte des biotechnologies — Éléa',
    source: 'Edubase',
    url: 'https://edubase.eduscol.education.fr/fiche/22146',
  },
  {
    id: 'normandie-decouverte',
    title: 'Dossier : découverte des biotechnologies',
    source: 'Académie de Normandie',
    url: 'https://sms-bse-bgb.ac-normandie.fr/Dossier-decouverte-des-biotechnologies',
  },
];

const COURSE_LEVELS = [
  {
    id: 'premiere',
    title: 'Première STL',
    shortTitle: 'Première',
    intro:
      'En Première STL, les cours sont rangés pour retrouver clairement les modules de biotechnologies, les thèmes de biochimie-biologie et les repères transversaux à mobiliser dans les deux spécialités.',
    sourceIds: [
      'stl-hub',
      'premiere-biobio',
      'premiere-biotech',
      'lecture-programme-premiere',
      'delagrave-biotech-1re',
    ],
    sections: [
      {
        id: 'biotechnologies-transversal',
        title: 'Travailler ensemble au laboratoire de biotechnologies',
        chapters: [
          {
            id: 'module-a-projet',
            code: 'A',
            title: "S'initier à la recherche expérimentale et à la démarche de projet en biotechnologies",
            summary:
              'Module transversal A : découvrir la spécialité, questionner une situation et s’initier à la démarche de projet.',
            skills: [
              'questionner une situation de biotechnologies',
              'analyser un document scientifique simple',
              'relier un exemple au domaine biotech correspondant',
            ],
            lessons: [
              {
                id: 'c1-decouverte-biotechnologies',
                code: 'C1',
                title: 'Découverte des biotechnologies',
                summary:
                  'Premier cours de la spécialité : définition, domaines d’application, exemples et enjeux des biotechnologies.',
              },
            ],
          },
          {
            id: 'module-b-risques',
            code: 'B',
            title: 'Prévenir les risques au laboratoire de biotechnologies',
            summary:
              'Module transversal B : prévenir les risques, travailler en sécurité et gérer les déchets au laboratoire.',
            skills: [
              'identifier un danger',
              'analyser une situation de travail',
              'choisir une prevention adaptee',
            ],
            lessons: [
              {
                id: 'c4-risques-securite-laboratoire',
                code: 'C4',
                title: 'Risques et sécurité au laboratoire de biotechnologies',
                summary:
                  'Danger, risque et dommage, méthode des 5 M, dangers chimiques et biologiques, prévention.',
              },
              {
                id: 'at7-gestion-risques-laboratoire',
                code: 'AT7',
                title: 'Gestion des risques au laboratoire',
                summary:
                  'Activité technologique : analyse a priori des risques d’une manipulation et choix des mesures de prévention.',
              },
            ],
          },
          {
            id: 'module-c-mesures',
            code: 'C',
            title: 'Obtenir des résultats de mesure fiables',
            summary:
              'Module transversal C : qualité des mesures, erreurs, incertitudes et validation des résultats.',
            skills: [
              'analyser une mesure',
              'repérer une source d’erreur',
              'ameliorer la fiabilite d une procedure',
            ],
          },
          {
            id: 'module-d-numerique',
            code: 'D',
            title: 'Utiliser des outils numériques en biotechnologies',
            summary:
              'Module transversal D : utiliser le numérique pour traiter, organiser et communiquer des données.',
            skills: [
              'organiser des données',
              'traiter une information numérique',
              'presenter un resultat clairement',
            ],
          },
        ],
      },
      {
        id: 'biotechnologies-fondamentaux',
        title: 'Acquérir les fondamentaux technologiques et scientifiques des biotechnologies',
        chapters: [
          {
            id: 'module-1-diversite',
            code: '1',
            title: "Observer la diversité du vivant à l'échelle microscopique",
            summary:
              'Microscope optique, état frais, coloration de Gram, mesure de taille, dessin d’observation et diversité cellulaire.',
            skills: [
              'observer au laboratoire',
              'comparer des organisations biologiques',
              'decrire avec precision',
            ],
          },
          {
            id: 'module-2-culture',
            code: '2',
            title: 'Cultiver des micro-organismes',
            summary:
              'Asepsie, stérilisation, milieux de culture, ensemencement et isolement des micro-organismes.',
            skills: [
              'respecter l’asepsie',
              'cultiver un micro-organisme',
              'choisir des conditions de culture',
            ],
          },
          {
            id: 'module-3-identification',
            code: '3',
            title: 'Caractériser pour identifier les micro-organismes',
            summary:
              'Caractères morphologiques, nomenclature et classification au service de l’identification microbienne.',
            skills: [
              'observer une culture',
              'relier un test à une information',
              'construire une conclusion prudente',
            ],
          },
          {
            id: 'module-4-denombrement',
            code: '4',
            title: 'Réaliser un dénombrement de micro-organismes présents dans un produit biologique',
            summary:
              'Dilutions en série, méthodes de dénombrement et expression d’un résultat en microbiologie.',
            skills: [
              'choisir une méthode de dénombrement',
              'compter et exprimer un résultat',
              'exploiter un critere microbiologique simple',
            ],
          },
          {
            id: 'module-5-solutions',
            code: '5',
            title: 'Préparer des solutions utilisables au laboratoire',
            summary:
              'Concentrations, préparation de solutions par dissolution ou dilution, verrerie et rigueur.',
            skills: [
              'calculer une concentration',
              'réaliser une dilution',
              'tracer une preparation',
            ],
          },
          {
            id: 'module-6-biomolecules',
            code: '6',
            title: 'Détecter et caractériser les biomolécules',
            summary:
              'Tests de détection et caractérisation des biomolécules au laboratoire.',
            skills: [
              'choisir un test',
              'observer un résultat',
              'relier un test a une biomolecule',
            ],
          },
          {
            id: 'module-7-separation',
            code: '7',
            title: "Séparer les composants d'un mélange",
            summary:
              'Principes et mise en œuvre des techniques de séparation, dont la chromatographie.',
            skills: [
              'choisir une technique de séparation',
              'justifier une méthode',
              'interpreter une separation simple',
            ],
          },
          {
            id: 'module-8-concentration',
            code: '8',
            title: "Déterminer la concentration d'une biomolécule dans un produit biologique",
            summary:
              'Stratégies de dosage et exploitation quantitative des résultats.',
            skills: [
              'choisir une méthode de dosage',
              'exploiter une relation quantitative',
              'conclure sur une concentration',
            ],
            lessons: [
              {
                id: 'c8-dosage-volumetrique',
                code: 'C8',
                title: 'Dosage volumétrique',
                summary:
                  'Vocabulaire de la volumétrie, réaction support du dosage, équivalence et calcul de concentration.',
              },
              {
                id: 'c8b-spectrophotometrie',
                code: 'C8b',
                title: 'Spectrophotométrie et absorbance',
                summary:
                  'Transmission de la lumière, loi de Beer-Lambert, spectre, courbe d’étalonnage et interpolation.',
              },
            ],
          },
        ],
      },
      {
        id: 'biochimie-biologie-thematiques',
        title: 'Biochimie-biologie — thèmes',
        chapters: [
          {
            id: 'bb1-nutrition',
            code: '01',
            title: 'Mécanismes moléculaires et physiologiques de la nutrition',
            summary:
              'Thème 1 : des besoins nutritionnels à la digestion, puis à l’absorption, l’excrétion et l’homéostasie.',
            skills: [
              'expliquer digestion et absorption',
              'relier organes, tissus et molécules',
              'mettre en relation nutrition et milieu interieur',
            ],
            lessons: BIOBIO_LESSONS.theme1,
          },
          {
            id: 'bb2-reproduction-genetique',
            code: '02',
            title:
              'Mécanismes physiologiques et moléculaires de la reproduction et de la transmission des caractères héréditaires',
            summary:
              'Thème 2 : du génotype au phénotype, organes reproducteurs, régulation hormonale, gamétogenèse et hérédité.',
            skills: [
              'décrire la reproduction',
              'relier gène et caractère',
              'argumenter a partir de documents',
            ],
            lessons: BIOBIO_LESSONS.theme2,
          },
        ],
      },
      {
        id: 'biochimie-biologie-transversaux',
        title: 'Biochimie-biologie — modules transversaux',
        chapters: [
          {
            id: 'bba-biomolecules',
            code: 'A',
            title: 'Relations structures et propriétés des biomolécules',
            summary:
              'Module transversal A : les bases structurales des biomolécules, utiles dans tous les thèmes.',
            skills: [
              'identifier les grandes familles de biomolécules',
              'relier structure et propriété',
              'reutiliser ces notions dans un contexte biologique',
            ],
            lessons: BIOBIO_LESSONS.transversalA,
          },
          {
            id: 'bbb-structures-fonctions',
            code: 'B',
            title: 'Relations structures et fonctions physiologiques',
            summary:
              'Module transversal B : relier observation, organisation du vivant et fonction biologique.',
            skills: [
              'décrire un niveau d’organisation',
              'relier structure et fonction',
              'justifier une fonction par une observation',
            ],
            lessons: BIOBIO_LESSONS.transversalB,
          },
          {
            id: 'bbc-homeostasie',
            code: 'C',
            title: 'Milieu intérieur et homéostasie',
            summary:
              'Module transversal C : les repères utiles pour comprendre les échanges et les grandes régulations.',
            skills: [
              'définir l’homéostasie',
              'repérer une régulation',
              'analyser une perturbation simple',
            ],
            lessons: BIOBIO_LESSONS.transversalC,
          },
          {
            id: 'bbd-information-communication',
            code: 'D',
            title: 'Information et communication',
            summary:
              'Module transversal D : les méthodes pour lire, traiter et présenter un résultat scientifique.',
            skills: [
              'lire un document scientifique',
              'faire un schéma utile',
              'rediger une explication precise',
            ],
            lessons: BIOBIO_LESSONS.transversalD,
          },
        ],
      },
    ],
  },
  {
    id: 'terminale',
    title: 'Terminale STL',
    shortTitle: 'Terminale',
    intro: 'Étudie les concepts de biochimie et de biologie, puis mets-les à l’épreuve dans des études de documents et des exercices corrigés.',
    sourceIds: ['stl-hub', 'terminale-bbb', 'discipline'],
    sections: [
      {
        id: 'partie-s',
        title: 'Partie S · Concepts scientifiques',
        chapters: [
          {
            id: 's1-enzymes-voies',
            code: 'S1',
            title: 'Enzymes et voies métaboliques',
            summary: 'Suivre la matière, les électrons et l’énergie dans le métabolisme cellulaire.',
            skills: ['Relier enzyme et vitesse de réaction', 'Calculer un bilan énergétique', 'Comparer respiration et fermentation'],
          },
          {
            id: 's2-immunite',
            code: 'S2',
            title: 'Immunité cellulaire et moléculaire',
            summary: 'Relier les acteurs de l’immunité à la cinétique de deux réponses successives.',
            skills: ['Distinguer immunité innée et adaptative', 'Interpréter un signal d’anticorps', 'Expliquer la mémoire immunitaire'],
          },
          {
            id: 's3-adn-replication',
            code: 'S3',
            title: 'Propriétés de l’ADN et réplication',
            summary: 'Expliquer comment une cellule copie son ADN et le répartit lors de la division.',
            skills: ['Décrire la réplication semi-conservative', 'Interpréter une quantité d’ADN', 'Distinguer chromosome et chromatide'],
          },
          {
            id: 's4-microorganismes-applications',
            code: 'S4',
            title: 'Micro-organismes et applications des biotechnologies',
            summary: 'Comparer des organisations cellulaires et interpréter un inventaire de microbiote.',
            skills: ['Comparer des micro-organismes', 'Distinguer proportion et effectif', 'Relier biomasse et service rendu'],
          },
        ],
      },
      {
        id: 'partie-t',
        title: 'Partie T · Pratiques biotechnologiques',
        chapters: [
          {
            id: 't1-diversite-vivant',
            code: 'T1',
            title: 'Observer la diversité du vivant',
            summary: 'Interpréter une image de microscopie en tenant compte de son échelle et de sa résolution.',
            skills: ['Utiliser une barre d’échelle', 'Comparer des documents microscopiques', 'Décrire et justifier une observation'],
          },
          {
            id: 't2-culture-croissance',
            code: 'T2',
            title: 'Suivre et interpréter la croissance des micro-organismes',
            summary: 'Modéliser une croissance de levures à partir de données et discuter les limites du modèle.',
            skills: ['Repérer la phase exponentielle', 'Calculer un temps de doublement', 'Comparer des indicateurs de croissance'],
          },
          {
            id: 't3-identification',
            code: 'T3',
            title: 'Caractériser pour identifier des micro-organismes',
            summary: 'Confronter des profils et formuler une conclusion limitée au référentiel étudié.',
            skills: ['Lire une matrice de caractères', 'Choisir un indice discriminant', 'Discuter une donnée manquante'],
          },
          {
            id: 't4-denombrement',
            code: 'T4',
            title: 'Dénombrer des micro-organismes dans un produit biologique',
            summary: 'Calculer une concentration en nombre et distinguer cellule visible et unité formant colonie.',
            skills: ['Rapporter un comptage à un volume', 'Appliquer un facteur de dilution', 'Interpréter les unités'],
          },
          {
            id: 't5-solutions-biologie-moleculaire',
            code: 'T5',
            title: 'Solutions et microvolumes au laboratoire de biologie moléculaire',
            summary: 'Vérifier des calculs de dilution, des microvolumes et la traçabilité d’une préparation.',
            skills: ['Convertir des microvolumes', 'Contrôler un calcul de dilution', 'Vérifier une étiquette'],
          },
          {
            id: 't6-biomolecules',
            code: 'T6',
            title: 'Détecter et caractériser les biomolécules',
            summary: 'Lire un signal de détection et vérifier les témoins qui permettent de l’interpréter.',
            skills: ['Comparer des témoins', 'Discuter une spécificité', 'Interpréter un signal'],
          },
          {
            id: 't7-extraire-separer-purifier',
            code: 'T7',
            title: 'Extraire, séparer et purifier les composants d’un mélange',
            summary: 'Suivre la répartition des constituants d’un mélange et évaluer une purification.',
            skills: ['Interpréter une séparation', 'Calculer un rendement', 'Comparer des fractions'],
          },
          {
            id: 't8-concentration',
            code: 'T8',
            title: 'Déterminer la concentration d’une biomolécule dans un produit biologique',
            summary: 'Exploiter une gamme de dosage et retrouver la concentration de l’échantillon initial.',
            skills: ['Lire une gamme d’étalonnage', 'Corriger une dilution', 'Distinguer concentration et activité'],
          },
          {
            id: 't9-technologies-adn',
            code: 'T9',
            title: 'Utiliser les technologies de l’ADN',
            summary: 'Interpréter un résultat d’analyse de l’ADN, ses témoins et ses limites.',
            skills: ['Lire un profil de fragments', 'Vérifier des témoins', 'Formuler une conclusion bornée'],
          },
          {
            id: 't10-technologies-vegetales',
            code: 'T10',
            title: 'Découvrir les technologies cellulaires végétales',
            summary: 'Relier développement végétal, diversité des cellules et applications biotechnologiques.',
            skills: ['Interpréter des observations', 'Comparer des lots', 'Discuter les limites d’une conclusion'],
          },
        ],
      },
      {
        id: 'partie-l',
        title: 'Partie L · Travailler ensemble au laboratoire',
        chapters: [
          {
            id: 'l1-projet',
            code: 'L1',
            title: 'Conduire un projet en biotechnologies',
            summary: 'Transformer une question en hypothèse vérifiable et communiquer une conclusion argumentée.',
            skills: ['Définir un objectif', 'Planifier un projet', 'Défendre une conclusion'],
          },
          {
            id: 'l2-risques',
            code: 'L2',
            title: 'Prévenir les risques au laboratoire',
            summary: 'Relier une situation de travail, une exposition possible et des mesures de prévention.',
            skills: ['Repérer un danger', 'Décrire une exposition', 'Hiérarchiser des mesures de prévention'],
          },
          {
            id: 'l3-mesures',
            code: 'L3',
            title: 'Obtenir des résultats de mesure fiables',
            summary: 'Examiner fidélité, justesse et incertitude avant de valider un résultat.',
            skills: ['Comparer des mesures', 'Interpréter une dispersion', 'Exprimer un résultat avec son incertitude'],
          },
          {
            id: 'l4-numerique',
            code: 'L4',
            title: 'Mobiliser les outils numériques en biotechnologies',
            summary: 'Organiser des données brutes, justifier une représentation et conserver la provenance des informations.',
            skills: ['Choisir des axes', 'Distinguer valeur nulle et valeur manquante', 'Documenter la provenance des données'],
          },
        ],
      },
    ],
  },
];

// Le catalogue référence les cahiers d’élève des deux niveaux par identifiant.
// Le contenu est un repère léger : la leçon complète est chargée à l'ouverture.
const lessonStub = (id) => ({ version: 2, lazy: true, id });
const applyRewrittenLessons = (levels) => {
  levels.forEach((level) => level.sections.forEach((section) => section.chapters.forEach((chapter) => {
    if (hasLesson(chapter.id)) chapter.content = lessonStub(chapter.id);
    (chapter.lessons || []).forEach((lesson) => {
      if (hasLesson(lesson.id)) lesson.content = lessonStub(lesson.id);
    });
  })));
};
applyRewrittenLessons(COURSE_LEVELS);

const LEGACY_SELECTIONS = {
  premiere: {
    'bt1-microscopie': {
      chapterId: 'module-a-projet',
      lessonId: 'c1-decouverte-biotechnologies',
    },
    'bt2-cultiver-microorganismes': {
      chapterId: 'module-2-culture',
    },
    'bt3-identifier-microorganismes': {
      chapterId: 'module-3-identification',
    },
    'bt4-denombrement': {
      chapterId: 'module-4-denombrement',
    },
    'bt5-solutions': {
      chapterId: 'module-5-solutions',
    },
    'bt6-biomolecules': {
      chapterId: 'module-6-biomolecules',
    },
    'bt7-separation': {
      chapterId: 'module-7-separation',
    },
    'bt8-concentration': {
      chapterId: 'module-8-concentration',
    },
    'bta-projet': {
      chapterId: 'module-a-projet',
    },
    'btb-risques': {
      chapterId: 'module-b-risques',
    },
    'btc-mesures': {
      chapterId: 'module-c-mesures',
    },
    'btd-numerique': {
      chapterId: 'module-d-numerique',
    },
  },
};

export const resolveCourseSelection = (levelId, chapterId, lessonId, { search = '', hash = '' } = {}) => {
  const aliases = Object.hasOwn(LEGACY_SELECTIONS, levelId) ? LEGACY_SELECTIONS[levelId] : {};
  const alias = Object.hasOwn(aliases, chapterId) ? aliases[chapterId] : null;
  const chapter = alias?.chapterId || chapterId;
  // Avant C8b, un lien vers un onglet ou un passage du module 8 ouvrait la volumétrie.
  const volume = levelId === 'premiere' && chapter === 'module-8-concentration' && !lessonId
    && (hash || new URLSearchParams(search).has('onglet'));
  const lesson = alias?.lessonId || lessonId || (volume ? 'c8-dosage-volumetrique' : null);

  return {
    levelId,
    chapterId: chapter,
    lessonId: lesson,
    redirected: chapter !== chapterId || lesson !== (lessonId || null),
  };
};

export const getCourseLevel = (levelId) =>
  COURSE_LEVELS.find((level) => level.id === levelId) || null;

export const getCourseChapter = (levelId, chapterId) => {
  const level = getCourseLevel(levelId);

  if (!level) {
    return null;
  }

  for (const section of level.sections) {
    const chapter = section.chapters.find((item) => item.id === chapterId);

    if (chapter) {
      return {
        level,
        section,
        chapter,
      };
    }
  }

  return null;
};

export const getCourseLesson = (levelId, chapterId, lessonId) => {
  const result = getCourseChapter(levelId, chapterId);

  if (!result || !result.chapter.lessons?.length || !lessonId) {
    return null;
  }

  return result.chapter.lessons.find((lesson) => lesson.id === lessonId) || null;
};

export const getCourseReferencesForLevel = (level) =>
  (level?.sourceIds || [])
    .map((sourceId) => COURSE_REFERENCES.find((reference) => reference.id === sourceId))
    .filter(Boolean);

export const getCourseLevels = () => COURSE_LEVELS;
