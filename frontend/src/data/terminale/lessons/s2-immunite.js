import chart from '../../../assets/courses/terminale/reponse-humorale.png';

export default {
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
            text: "La tolérance immunitaire limite normalement les réactions dirigées contre des constituants du soi. Une réponse contre le soi peut résulter de sa rupture. Identifier un élément étranger et déclencher une réponse sont deux questions distinctes."
          }
        ]
      },
      {
        title: "Mobiliser des clones spécifiques",
        blocks: [
          {
            type: "p",
            text: "Un lymphocyte B dont le récepteur reconnaît l’antigène peut être sélectionné et se multiplier avec les signaux appropriés. Une partie de ses descendants se différencie en plasmocytes qui sécrètent des anticorps. Ces anticorps peuvent neutraliser une cible ou en faciliter la prise en charge par d’autres acteurs."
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
        choices: [
          "Un phagocyte",
          "Un lymphocyte T cytotoxique",
          "Un plasmocyte"
        ],
        answer: 2,
        explanation: "Le plasmocyte est spécialisé dans la production et la sécrétion d’anticorps."
      },
      {
        question: "Quelle observation suggère une mémoire spécifique ?",
        choices: [
          "Une réponse plus précoce lors d’une nouvelle présentation du même antigène",
          "Une hausse immédiate de température",
          "La seule présence d’une membrane cellulaire"
        ],
        answer: 0,
        explanation: "La cinétique de la réponse secondaire au même antigène étaye l’hypothèse de mémoire."
      }
    ],
    sources: [
      {
        title: "Programme de Terminale STL · S2",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=13"
      }
    ]
  }
};
