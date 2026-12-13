import { extendLesson } from '../extendLesson';
import unit from '../cases/s2-immunite.js';
import chart from '../../../assets/courses/terminale/reponse-humorale.png';

export default extendLesson({
  version: 2,
  id: "s2-immunite",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Pourquoi le même antigène déclenche-t-il deux réponses différentes à plusieurs semaines d’intervalle ?",
    text: "Tu vas comparer des profils d’anticorps puis les relier aux cellules qui les produisent."
  },
  objectives: [
    "Distinguer les réponses innée et adaptative.",
    "Relier sélection clonale, anticorps et mémoire.",
    "Expliquer ce qu’une courbe d’anticorps permet de conclure."
  ],
  prerequisites: ["Reconnaître une cellule et une protéine.","Comparer deux évolutions dans le temps."],
  program: ["S2 relie reconnaissance, défenses innées et adaptatives et mécanismes de la mémoire immunitaire."],
  course: {
    parts: [
      {
        title: "Reconnaître et signaler",
        blocks: [
          {
            type: "p",
            text: "Des récepteurs de l’immunité innée reconnaissent des motifs moléculaires fréquents ou des signaux de dommage. Des médiateurs de l’inflammation favorisent le recrutement de cellules, dont des phagocytes. Certains phagocytes internalisent puis dégradent des particules."
          },
          {
            type: "p",
            text: "La **tolérance immunitaire** limite normalement les réactions dirigées contre des constituants du soi. Une réponse contre le soi peut résulter de sa rupture. Identifier un élément étranger et déclencher une réponse sont deux questions distinctes."
          }
        ]
      },
      {
        title: "Mobiliser des clones spécifiques",
        blocks: [
          {
            type: "p",
            text: "Un lymphocyte B dont le récepteur reconnaît l’**antigène** peut être sélectionné et se multiplier avec les signaux appropriés. Une partie de ses descendants se différencie en plasmocytes qui sécrètent des anticorps. Ces anticorps peuvent neutraliser une cible ou en faciliter la prise en charge par d’autres acteurs."
          },
          {
            type: "flow",
            steps: [
              "Lymphocyte B spécifique",
              "Multiplication du clone",
              "Plasmocytes et cellules mémoire"
            ]
          },
          {
            type: "p",
            text: "Une cellule présentatrice expose des peptides associés à des molécules du CMH. Des lymphocytes T auxiliaires coordonnent une partie de la réponse par des signaux. Les lymphocytes T cytotoxiques reconnaissent des cellules portant le peptide correspondant et peuvent provoquer leur mort."
          }
        ]
      },
      {
        title: "Distinguer mémoire et protection passive",
        blocks: [
          {
            type: "p",
            text: "La réponse secondaire peut être plus rapide et plus ample grâce aux cellules mémoire. La vaccination exploite la possibilité de former cette mémoire. Des anticorps apportés directement agissent pour une durée limitée et ne suffisent pas à constituer cette mémoire chez le receveur."
          },
          {
            type: "example",
            title: "Deux observations complémentaires",
            text: "Une courbe d’anticorps informe sur un aspect de la réponse humorale. Pour étudier directement les lymphocytes T, il faudrait une mesure portant sur ces cellules. Un signal exprimé en unités arbitraires se compare ici au sein du même test."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Comparer deux réponses au même antigène",
        context: "Le même antigène est présenté à J0 et immédiatement après le prélèvement de J28. Les mesures proviennent du même test.",
        documents: [
          {
            label: "Document",
            title: "Signal d’anticorps spécifiques",
            source: "Données pédagogiques simulées",
            image: {
              src: chart,
              kind: "schema",
              alt: "Le premier pic atteint 10 unités à J14, puis le signal monte à 38 à J35 après la seconde présentation à J28.",
              width: 1000,
              height: 545
            },
            caption: "Évolution du signal mesuré dans le même test au cours des 49 jours.",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Jour",
                  "0",
                  "7",
                  "14",
                  "28",
                  "31",
                  "35",
                  "49"
                ],
                rows: [
                  [
                    "Signal (unités arbitraires)",
                    "0",
                    "2",
                    "10",
                    "3",
                    "14",
                    "38",
                    "20"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Compare l’amplitude et le délai des deux réponses avec deux valeurs précises.",
            hint: "Compte les jours à partir de chaque présentation.",
            answer: "Le maximum mesuré est de 10 unités 14 jours après la première présentation. Après la seconde, le maximum mesuré est de 38 unités dès le 7e jour. Les dates de prélèvement bornent la précision sur le vrai pic."
          },
          {
            text: "Pourquoi J28 ne vaut-il pas zéro ? Quelle cellule explique une reprise rapide de la réponse ?",
            hint: "Distingue les molécules déjà présentes des cellules capables de répondre à nouveau.",
            answer: "Des anticorps de la première réponse restent mesurables. Des lymphocytes B mémoire peuvent répondre à la nouvelle présentation et engendrer de nouveaux plasmocytes."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "La réponse innée mobilise rapidement des mécanismes de reconnaissance partagés.",
      "Chaque clone de lymphocytes porte des récepteurs de spécificité donnée.",
      "Les plasmocytes sécrètent des anticorps et les cellules mémoire contribuent à la réponse ultérieure."
    ],
    vocabulary: [
      {
        term: "Antigène",
        definition: "Structure reconnue spécifiquement par des récepteurs de la réponse adaptative."
      },
      {
        term: "Plasmocyte",
        definition: "Cellule issue de la différenciation d’un lymphocyte B et sécrétant des anticorps."
      },
      {
        term: "Phagocytose",
        definition: "Internalisation d’une particule par une cellule puis prise en charge dans des compartiments intracellulaires."
      }
    ],
    exercises: [
      {
        title: "Interpréter une mesure",
        statement: "Un test mesure 18 unités d’anticorps. Un élève en déduit que le nombre de lymphocytes T a doublé. Évalue son affirmation.",
        answer: "Le test renseigne sur les anticorps détectés. Aucune valeur initiale ni mesure de lymphocytes T ne permet de chiffrer une variation de leur nombre."
      },
      {
        title: "Décrire un mécanisme",
        statement: "Un anticorps se fixe sur une cible et empêche son interaction avec un récepteur. Comment nommer cet effet ?",
        answer: "Il s’agit d’une neutralisation. La fixation masque ou rend inaccessible un site nécessaire à l’interaction."
      }
    ],
    quiz: [
      {
        question: "Quelle cellule sécrète beaucoup d’anticorps ?",
        choices: ["Un phagocyte", "Un lymphocyte T cytotoxique", "Un plasmocyte"],
        answer: 2, studyPart: 2, questionType: 'notions',
        hints: ["Le rôle attendu du phagocyte dans le schéma est d’englober puis de dégrader des particules.", "Le lymphocyte T cytotoxique peut entraîner la mort d’une cellule cible.", ""],
        explanation: "Le plasmocyte est spécialisé dans la production et la sécrétion d’anticorps.",
      },
      {
        question: "Après deux contacts espacés avec un antigène, quelle observation suggère une mémoire spécifique ?",
        choices: ["Une réponse plus précoce lors du second contact avec ce même antigène", "Une inflammation semblable lors des deux contacts", "La même réponse face à deux antigènes différents"],
        answer: 0, studyPart: 3, questionType: 'donnees',
        hints: ["", "Une inflammation semblable au premier contact peut relever de la réponse innée.", "Une réponse identique à des antigènes distincts n’apporte pas de preuve de spécificité."],
        explanation: "La cinétique de la réponse secondaire au même antigène étaye l’hypothèse de mémoire.",
      },
      {
        question: "Que reconnaît le récepteur d’un lymphocyte T auxiliaire dans le modèle de présentation d’un peptide ?",
        choices: ["Le complexe formé par un peptide et une molécule de CMH", "Un anticorps libre circulant dans le plasma", "Une cellule d’après sa seule taille"],
        answer: 0, studyPart: 4, questionType: 'mecanismes',
        hints: ["", "Un anticorps libre peut reconnaître un antigène. La question porte sur la reconnaissance par un lymphocyte T.", "La taille de la cellule ne suffit pas à reconnaître un antigène particulier."],
        explanation: "Le récepteur reconnaît l’association du peptide et de la molécule du CMH.",
      },
      {
        question: "Deux réponses ont chacune un maximum de 80 unités, à J5 pour la première et à J12 pour la seconde. Quelle conclusion est étayée ?",
        choices: ["La première réponse dure davantage", "La première atteint son pic plus tôt", "La seconde a un pic plus élevé"],
        answer: 1, studyPart: 5, questionType: 'donnees',
        hints: ["Pour établir la durée, il faudrait aussi connaître la fin de chaque réponse.", "", "Les deux ordonnées maximales sont identiques. Les abscisses des pics diffèrent."],
        explanation: "Les hauteurs sont égales. Les dates indiquent une différence de sept jours, sans renseigner sur la persistance.",
      },
      {
        question: "Quel mécanisme limite les réponses contre les constituants du soi ?",
        choices: ["La mémoire", "La multiplication clonale", "La tolérance immunitaire"],
        answer: 2, studyPart: 5, questionType: 'mecanismes',
        hints: ["La mémoire intervient lors des rencontres ultérieures avec un antigène.", "La multiplication clonale augmente l’effectif des cellules sélectionnées.", ""],
        explanation: "Les mécanismes de tolérance limitent les réactions contre les propres constituants de l’organisme.",
      },
      {
        question: "Qu’apporte un lymphocyte T auxiliaire à la réponse des lymphocytes B ?",
        choices: ["Des signaux de coopération", "Les anticorps qu’il a sécrétés", "Le premier récepteur spécifique du lymphocyte B"],
        answer: 0, studyPart: 4, questionType: 'mecanismes',
        hints: ["", "Les cellules spécialisées dans la sécrétion d’anticorps proviennent de lymphocytes B.", "Le lymphocyte B possède déjà un récepteur spécifique avant sa rencontre avec le lymphocyte T auxiliaire."],
        explanation: "Des signaux de coopération favorisent la multiplication et la différenciation des lymphocytes B sélectionnés.",
      },
      {
        question: "Un signal passe de 8 à 32 unités. Quelle est son augmentation absolue ?",
        choices: ["4 unités", "24 unités", "40 unités"],
        answer: 1, studyPart: 5, questionType: 'calculs',
        hints: ["Le nombre 4 donne le facteur de multiplication du signal.", "", "Additionner les deux valeurs donne un total, pas la variation entre les deux dates."],
        explanation: "On calcule 32 − 8 = 24 unités. Le nombre 4 correspond au facteur multiplicatif.",
      },
      {
        question: "Quelle observation permet de discuter la persistance d’une réponse ?",
        choices: ["Un maximum isolé", "La valeur de départ seule", "Des mesures successives après le pic"],
        answer: 2, studyPart: 5, questionType: 'donnees',
        hints: ["Le maximum indique l’amplitude atteinte à une date précise.", "La valeur initiale permet de situer le début de la réponse.", ""],
        explanation: "Les valeurs après le pic permettent d’estimer la durée pendant laquelle le signal reste mesurable.",
      },
      {
        question: "Le risque de maladie passe de 6 % chez les témoins à 2 % chez les vaccinés. Quelle est la réduction relative du risque, arrondie à l’unité ?",
        choices: ["4 %", "33 %", "67 %"],
        answer: 2, studyPart: 6, questionType: 'calculs',
        hints: ["La différence vaut 4 points de pourcentage. Il reste à la rapporter au risque des témoins.", "2 ÷ 6 donne la part du risque de départ qui subsiste. La question porte sur la part évitée.", ""],
        explanation: "L’écart vaut 4 points. Le rapport (6 − 2) ÷ 6 vaut environ 0,67, soit 67 % de réduction relative.",
      },
      {
        question: "Dans un essai, le seul critère étudié est l’apparition d’une maladie symptomatique sur trois mois. Quelle conclusion peut-on étayer ?",
        choices: ["La variation du risque de cette maladie sur les trois mois", "La durée de la protection pendant un an", "La réduction des infections sans symptômes"],
        answer: 0, studyPart: 6, questionType: 'donnees',
        hints: ["", "Le suivi s’arrête au bout de trois mois. Les neuf mois suivants ne sont pas documentés.", "Les personnes infectées sans symptômes ne font pas partie des cas dénombrés."],
        explanation: "L’effet estimé concerne exactement l’événement compté, pendant les trois mois de l’essai et dans la population étudiée.",
      },
    ],
    sources: [
      { title: 'Comment lire une efficacité vaccinale ? · OMS', url: 'https://www.who.int/fr/news-room/feature-stories/detail/vaccine-efficacy-effectiveness-and-protection' },
      { title: 'Les composants des vaccins · OMS', url: 'https://www.who.int/fr/news-room/feature-stories/detail/how-are-vaccines-developed' },
      { title: 'La réponse adaptative · OpenStax (en anglais)', url: 'https://openstax.org/books/biology-2e/pages/42-2-adaptive-immune-response' },
      {
        title: "Programme de Terminale STL · S2",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=13"
      }
    ]
  }
}, unit);
