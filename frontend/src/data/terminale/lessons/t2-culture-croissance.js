import chart from '../../../assets/courses/terminale/croissance-levure.png';

export default {
  version: 2,
  id: "t2-culture-croissance",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Une courbe atteint un plateau. Peut-on en déduire que toutes les cellules ont cessé de se diviser ?",
    text: "Étudie une série numérique de levures boulangères. Il faut d’abord préciser ce qui a été compté pour expliquer chaque portion de la courbe."
  },
  objectives: [
    "Repérer les phases d’une croissance en milieu non renouvelé.",
    "Estimer un temps de doublement sur une phase justifiée.",
    "Distinguer croissance nette, turbidité et viabilité."
  ],
  prerequisites: ["Lire deux axes gradués.","Calculer un rapport et reconnaître une puissance de deux."],
  program: ["T2 étudie notamment la modélisation de la croissance en milieu non renouvelé et l’interprétation de sa limitation."],
  course: {
    parts: [
      {
        title: "Lire une population au cours du temps",
        blocks: [
          {
            type: "p",
            text: "Dans un milieu non renouvelé, une phase de latence peut précéder une phase exponentielle. Pendant la phase exponentielle idéale, des durées égales correspondent à un même facteur multiplicatif. Le nombre ajouté par intervalle augmente donc lui aussi. Une phase stationnaire puis éventuellement un déclin peuvent suivre."
          },
          {
            type: "p",
            text: "Un plateau décrit un effectif net stable. La mesure seule ne distingue pas un arrêt des divisions d’un équilibre entre divisions et pertes. Un modèle de croissance doit préciser la grandeur suivie et l’intervalle auquel il s’applique."
          }
        ]
      },
      {
        title: "Calculer un temps de génération",
        blocks: [
          {
            type: "formula",
            title: "Nombre de doublements",
            expression: "N final / N initial = 2ⁿ ; temps de génération = durée / n"
          },
          {
            type: "example",
            title: "Exemple",
            text: "Un effectif passe de 3 à 24 unités en 90 minutes pendant la phase exponentielle. Le rapport vaut 8 = 2³. On compte trois doublements ; le temps de génération estimé est de 90/3 = 30 minutes."
          },
          {
            type: "p",
            text: "Sur un graphique semi-logarithmique, une croissance exponentielle idéale donne une droite. Sur un axe linéaire, la même succession de valeurs donne une courbe de plus en plus pentue."
          }
        ]
      },
      {
        title: "Interpréter un indicateur",
        blocks: [
          {
            type: "p",
            text: "La turbidité d’une suspension est un indicateur indirect de particules. Des cellules mortes ou des particules non cellulaires peuvent contribuer au signal. Un dénombrement d’unités formant colonie renseigne sur les unités capables de donner une colonie dans les conditions de l’essai."
          },
          {
            type: "p",
            text: "Dans un document comparant plusieurs échantillons, le caractère sélectif d’un milieu modifie la fraction de communauté observée. De même, un signal de croissance réduit en présence d’un agent inhibiteur ne démontre pas à lui seul que les cellules sont mortes."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Délimiter la phase de doublement",
        context: "Un suivi fictif fournit les effectifs d’une population de levures boulangères dans un lot fermé. Les temps sont exprimés relativement au début du suivi.",
        documents: [
          {
            label: "Document",
            title: "Effectifs simulés",
            source: "Données pédagogiques simulées",
            image: {
              src: chart,
              kind: "schema",
              alt: "La population est stable à 1 million jusqu’à 1 h, double chaque heure jusqu’à 4 h, puis reste à 8 millions par millilitre.",
              width: 1000,
              height: 545
            },
            caption: "Effectif en fonction du temps, sur axes linéaires.",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Temps (h)",
                  "0",
                  "1",
                  "2",
                  "3",
                  "4",
                  "5",
                  "6"
                ],
                rows: [
                  [
                    "Effectif (millions de cellules/mL)",
                    "1",
                    "1",
                    "2",
                    "4",
                    "8",
                    "8",
                    "8"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Délimite l’intervalle où le rapport entre deux mesures successives vaut 2. Déduis le temps de doublement.",
            hint: "Compare des valeurs successives et indique l’intervalle de temps associé.",
            answer: "De 1 à 4 h, la suite vaut 1, 2, 4, 8. Trois doublements en trois heures donnent un temps de doublement d’une heure."
          },
          {
            text: "Pourquoi prédire 32 millions à 6 h serait-il injustifié ?",
            hint: "Compare la prévision du modèle exponentiel et les mesures qui suivent.",
            answer: "Le modèle de doublement ne s’applique qu’à l’intervalle identifié. De 4 à 6 h, la valeur mesurée reste à 8 millions de cellules/mL."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "Une phase exponentielle se reconnaît à un facteur multiplicatif constant par unité de temps.",
      "Un plateau renseigne sur la variation nette de l’indicateur.",
      "Un indicateur indirect peut être influencé par des éléments autres que la grandeur recherchée."
    ],
    vocabulary: [
      {
        term: "Temps de génération",
        definition: "Durée nécessaire au doublement d’une population en phase exponentielle."
      },
      {
        term: "Latence",
        definition: "Période initiale durant laquelle l’effectif augmente peu ou pas."
      },
      {
        term: "Turbidité",
        definition: "Trouble d’une suspension lié à la présence de particules."
      }
    ],
    exercises: [
      {
        title: "Compter les générations",
        statement: "Une population passe de 2 à 32 millions par mL en 4 h, pendant une phase exponentielle. Combien de générations et quelle durée par génération ?",
        answer: "Le rapport vaut 16 = 2⁴. Quatre générations en quatre heures donnent 1 h par génération."
      },
      {
        title: "Comparer des indicateurs",
        statement: "Le signal de turbidité reste élevé alors que le nombre d’unités formant colonie diminue. Ces deux résultats sont-ils compatibles ?",
        answer: "Oui. Les particules restent susceptibles de diffuser la lumière, tandis que moins d’unités produisent une colonie dans l’essai."
      }
    ],
    quiz: [
      {
        question: "Sur quel intervalle estimer un temps de génération représentatif ?",
        choices: [
          "Le plateau",
          "La phase exponentielle",
          "La seule première mesure"
        ],
        answer: 1,
        explanation: "Le temps de génération s’interprète sur une phase de croissance exponentielle identifiée."
      },
      {
        question: "Passer de 5 à 40 correspond à…",
        choices: [
          "8 doublements",
          "4 doublements",
          "3 doublements"
        ],
        answer: 2,
        explanation: "5 → 10 → 20 → 40 représente trois doublements."
      }
    ],
    sources: [
      {
        title: "Programme de Terminale STL · T2",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=22"
      }
    ]
  }
};
