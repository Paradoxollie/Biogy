import { extendLesson } from '../extendLesson';
import unit from '../cases/t7-extraire-separer-purifier.js';
export default extendLesson({
  version: 2,
  id: "t7-extraire-separer-purifier",
  duration: "35 à 45 min",
  hook: {
    question: "Un extrait perd de l’activité totale au cours de sa purification. Le travail a-t-il échoué ?",
    text: "Une équipe étudie l’activité d’une enzyme du radis. Les autres protéines de l’extrait brouillent sa caractérisation. Chaque fraction doit être évaluée à la fois sur sa richesse en enzyme active et sur la quantité récupérée.",
  },
  objectives: [
    "Relier une séparation à une propriété physique ou chimique.",
    "Calculer un rendement d’activité et un facteur de purification.",
    "Expliquer un compromis à partir de résultats chiffrés.",
  ],
  prerequisites: ["Calculer un rapport et un pourcentage.", "Distinguer activité enzymatique et masse de protéines."],
  program: ["T7 relie les propriétés des constituants aux méthodes de séparation et à l’évaluation d’une purification."],
  course: {
    parts: [
      {
        title: "Suivre le constituant d’intérêt",
        blocks: [
          {
            type: "p",
            text: "Un extrait de tissu végétal contient des protéines, des pigments et des débris. L’extraction rend un constituant accessible à l’analyse. Une séparation répartit ensuite les constituants en fractions. La purification cherche à enrichir une fraction en constituant d’intérêt.",
          },
          {
            type: "table",
            head: ["Méthode", "Propriété qui fonde la séparation"],
            rows: [
              ["Centrifugation", "Les particules sédimentent différemment selon leur taille, leur forme et leur densité."],
              ["Chromatographie d’exclusion", "Les molécules explorent différemment les pores d’un support selon leur taille."],
              [
                "Électrophorèse",
                "Un champ électrique entraîne des différences de migration selon la charge et les conditions du support.",
              ],
            ],
          },
          {
            type: "example",
            title: "Une seule bande visible",
            text: "Un profil simplifié après séparation suggère un enrichissement. Deux protéines différentes peuvent migrer ensemble, et certaines sont peu visibles. Une bande isolée ne prouve donc pas une pureté absolue.",
          },
        ],
      },
      {
        title: "Mettre la récupération en regard de l’enrichissement",
        blocks: [
          {
            type: "p",
            text: "L’**activité spécifique** est le rapport entre activité totale en unités (U) et masse totale de protéines (mg). Elle peut augmenter quand des protéines étrangères à l’activité recherchée sont éliminées. Les activités comparées doivent être mesurées dans des conditions identiques.",
          },
          {
            type: "example",
            title: "Un premier bilan",
            text: "L’extrait porte 100 U dans 20 mg, soit 5 U/mg. Une fraction porte 75 U dans 5 mg, soit 15 U/mg. Le facteur de purification est 15 ÷ 5 = 3. Le rendement d’activité vaut 75 ÷ 100 × 100 = 75 %.",
          },
          {
            type: "retenir",
            title: "Deux indicateurs",
            text: "La fraction qui conserve le plus d’unités d’activité peut être moins enrichie que celle qui offre le plus d’unités par milligramme de protéines.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Choisir une fraction d’enzyme de radis",
        duration: "15 à 20 min",
        context: "Deux fractions candidates proviennent de deux essais séparés conduits sur des extraits de départ identiques. L’activité est exprimée en unités mesurées dans les mêmes conditions.",
        documents: [
          {
            label: "Document 1",
            title: "Bilans après séparation",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: ["Préparation", "Activité totale (U)", "Protéines totales (mg)"],
                rows: [["Extrait de départ", "240", "60"], ["Fraction A", "180", "15"], ["Fraction B", "120", "5"]],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Calcule l’activité spécifique des trois préparations.",
            hint: "Divise chaque activité totale par la masse protéique correspondante.",
            answer: "Extrait 240 ÷ 60 = 4 U/mg. A donne 12 U/mg et B donne 24 U/mg.",
          },
          {
            text: "Établis pour A et B le facteur de purification et le rendement d’activité.",
            hint: "Compare chaque fraction au même extrait de départ.",
            answer: "A est enrichie 12 ÷ 4 = 3 fois, avec 180 ÷ 240 = 75 % de rendement. B est enrichie 24 ÷ 4 = 6 fois, avec 50 % de rendement.",
          },
          {
            text: "L’équipe doit disposer d’au moins 150 U et souhaite la fraction la plus enrichie compatible avec cette contrainte. Laquelle choisis-tu ?",
            hint: "Commence par le critère éliminatoire.",
            answer: "Seule A satisfait les 150 U demandées avec 180 U et un enrichissement d’un facteur 3. B est davantage enrichie mais ses 120 U sont insuffisantes.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "L’activité spécifique relie l’activité suivie à la masse totale de protéines.",
      "Le rendement indique la part de l’activité initiale retrouvée dans la fraction étudiée.",
    ],
    vocabulary: [
      { term: "Fraction", definition: "Portion recueillie à l’issue d’une séparation." },
      {
        term: "Facteur de purification",
        definition: "Rapport entre l’activité spécifique de la fraction et celle de l’extrait initial.",
      },
    ],
    exercises: [
      {
        title: "Comparer deux lots",
        statement: "Le lot X contient 60 U dans 4 mg, le lot Y 48 U dans 2 mg. Lequel est le plus riche en activité par unité de masse ?",
        answer: "X fournit 15 U/mg et Y 24 U/mg. Y est plus riche par milligramme alors que X renferme davantage d’activité totale.",
      },
      {
        title: "Revenir à la valeur de départ",
        statement: "Une fraction finale contient 90 U avec un rendement d’activité de 60 %. Retrouve l’activité initiale.",
        answer: "90 U = 0,60 × activité initiale. L’activité de départ est donc 150 U.",
      },
    ],
    quiz: [
      {
        question: "Dans la fiche d’un tissu, que représente la fraction massique de coton ?",
        choices: ["La masse de coton exprimée en grammes", "Le rapport de la masse de coton à la masse du tissu", "Le rapport de la masse du tissu à la masse de coton"],
        answer: 1, studyPart: 3, questionType: 'notions',
        hints: ["Une masse seule donne une quantité absolue, sans référence au total.", "", "Diviser par la masse recherchée placerait les deux termes du rapport dans l’ordre inverse."],
        explanation: "Une fraction massique compare une partie à l’ensemble. Le quotient de deux masses exprimées dans la même unité est sans dimension.",
      },
      {
        question: "La proportion massique de laine est cinq fois plus grande dans le lot B que dans le lot A. Que permet d’affirmer ce facteur ?",
        choices: ["Le rapport des fractions massiques B/A vaut 5", "La masse totale a diminué de 5 %", "La masse totale du lot B vaut cinq fois celle du lot A"],
        answer: 0, studyPart: 3, questionType: 'donnees',
        hints: ["", "Une baisse de la masse d’un lot et un changement de sa composition sont deux informations différentes.", "Un facteur appliqué à une proportion ne permet pas de déduire la masse totale du lot."],
        explanation: "Le facteur compare les deux parts de laine. Il manque la masse de chaque lot pour comparer les masses de laine ou les masses totales.",
      },
      {
        question: "Sur le schéma à l’échelle de deux molécules sphériques, leurs diamètres sont respectivement de 2 et 4 mm. Quelle propriété de la seconde est directement déduite du schéma ?",
        choices: ["Sa charge électrique est doublée", "Son affinité pour un partenaire est doublée", "Son diamètre est deux fois plus grand"],
        answer: 2, studyPart: 1, questionType: 'donnees',
        hints: ["Une charge électrique indique une propriété différente des dimensions d’un objet.", "La reconnaissance d’un partenaire particulier renseigne sur une interaction moléculaire.", ""],
        explanation: "Le rapport des diamètres vaut 4/2 = 2 à la même échelle. Le dessin ne donne aucune information sur la charge ou une affinité.",
      },
      {
        question: "Un mélange de 80 g contient 20 g du constituant étudié. Quelle est sa fraction massique ?",
        choices: ["4 %", "20 %", "25 %"],
        answer: 2, studyPart: 3, questionType: 'calculs',
        hints: ["Le nombre 4 indique combien de fois les 20 g tiennent dans 80 g.", "20 est la masse en grammes de ce constituant dans 80 g de mélange.", ""],
        explanation: "La masse du constituant est le quart de la masse totale. 20/80 = 0,25.",
      },
      {
        question: "On retrouve 24 kg d’une matière sur les 30 kg présents au départ. Quelle part retrouve-t-on ?",
        choices: ["80 %", "20 %", "125 %"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "Ce pourcentage correspond à la part manquante.", "Tu as rapporté la quantité de départ à la quantité retrouvée."],
        explanation: "24/30 vaut 0,80. Les 20 % restants correspondent à la part absente du lot considéré.",
      },
      {
        question: "Une fraction massique passe de 20 % à 60 %. Par quel facteur est-elle multipliée ?",
        choices: ["2", "3", "4"],
        answer: 1, studyPart: 3, questionType: 'calculs',
        hints: ["La hausse représente deux fois la valeur de départ, à laquelle elle s’ajoute.", "", "L’écart de 40 points est une différence. Pour un facteur, calcule le rapport."],
        explanation: "On calcule 60/20 = 3. La différence de 40 points exprime un autre type de variation.",
      },
      {
        question: "Un bilan décrit seulement le produit principal. Que signifie une masse absente de ce produit ?",
        choices: ["Elle a nécessairement été détruite", "Elle a nécessairement été mise en stock", "Sa destination reste à documenter"],
        answer: 2, studyPart: 4, questionType: 'donnees',
        hints: ["Un bilan limité à un produit ne couvre pas nécessairement toutes les destinations.", "Le stockage est une possibilité parmi d’autres. Aucune ligne du bilan ne l’établit ici.", ""],
        explanation: "D’autres sorties ou un stock peuvent expliquer une partie du bilan. Le produit seul ne dit pas où va le reste.",
      },
      {
        question: "Deux lots ont la même fraction massique en coton. Le premier pèse le double du second. Que dire du coton du premier ?",
        choices: ["Sa masse est deux fois plus grande", "Sa masse est identique", "Sa masse est deux fois plus faible"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "Une même proportion ne garantit pas la même quantité.", "La masse de coton varie dans le même sens que la masse totale du lot pour une part fixe."],
        explanation: "On multiplie la même fraction par une masse totale double. La masse de coton double aussi.",
      },
    ],
    selfCheck: [
      "Je sais relier une séparation à une propriété physique ou chimique.",
      "Je sais calculer un rendement d’activité et un facteur de purification.",
      "Je sais expliquer un compromis à partir de résultats chiffrés.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
}, unit);
