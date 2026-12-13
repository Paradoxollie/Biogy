import { extendLesson } from '../extendLesson';
import unit from '../cases/t2-culture-croissance.js';
import chart from '../../../assets/courses/terminale/croissance-levure.png';

export default extendLesson({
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
            text: "Dans un milieu non renouvelé, une phase de latence peut précéder une phase exponentielle. Pendant la phase exponentielle idéale, des durées égales correspondent à un même **facteur multiplicatif**. Le nombre ajouté par intervalle augmente donc lui aussi. Une phase stationnaire puis éventuellement un déclin peuvent suivre."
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
        question: "Deux jardins botaniques publient chaque année le nombre de visiteurs de leurs serres. Sur le graphique, quelle information faut-il pour interpréter les écarts entre les points ?",
        choices: ["La hauteur du dernier point de chaque série", "Les dates et la graduation des deux axes", "La première valeur pour un seul jardin"],
        answer: 1, studyPart: 5, questionType: 'demarche',
        hints: ["La hauteur finale seule ne décrit pas l’évolution entre deux dates.", "", "Avec une seule valeur, plusieurs évolutions différentes restent possibles."],
        explanation: "Les dates indiquent la durée entre deux relevés. La graduation détermine comment interpréter une même distance sur la figure.",
      },
      {
        question: "Le nombre de planches d’un herbier numérisées par le lycée passe de 5 à 40. Le total double chaque mois. Combien de mois séparent les deux relevés ?",
        choices: ["8 mois", "4 mois", "3 mois"],
        answer: 2, studyPart: 4, questionType: 'calculs',
        hints: ["8 est ici le facteur global. Il ne compte pas le nombre de mois.", "Écris la suite des valeurs, puis compte les intervalles entre elles.", ""],
        explanation: "On passe de 5 à 10, puis à 20, puis à 40 planches. Ces quatre relevés délimitent trois intervalles mensuels.",
      },
      {
        question: "Le nombre de planches classées dans un herbier scolaire vaut successivement 80, 120, 160 et 200 lors des bilans de juin. Quelle relation se répète ?",
        choices: ["Un facteur 1,5", "Un gain de 40", "Une hausse de 40 %"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Ce facteur convient entre les deux premières dates seulement.", "", "Une hausse de 40 % sur 80 donnerait une augmentation de 32."],
        explanation: "Chaque différence est 40. Le rapport 120/80 diffère de 160/120.",
      },
      {
        question: "Quel facteur correspond à une hausse de 25 % ?",
        choices: ["1,25", "0,25", "2,5"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "Le nombre 0,25 représente seulement la fraction ajoutée à la valeur de départ.", "Un facteur 2,5 correspondrait à une valeur finale de 250 % de la valeur initiale."],
        explanation: "On conserve la valeur initiale, soit 100 %, et on ajoute 25 %. Le total atteint 125 % de la base.",
      },
      {
        question: "Sur une échelle logarithmique, 2 et 20 sont séparés d’un pas. Quelle valeur est un pas au-dessus de 20 ?",
        choices: ["38", "40", "200"],
        answer: 2, studyPart: 5, questionType: 'calculs',
        hints: ["Tu as ajouté l’écart numérique de 18 comme sur un axe linéaire.", "Le pas de 2 à 20 correspond à un facteur dix.", ""],
        explanation: "Un pas multiplie ici la valeur par 10. Le pas suivant fait donc passer de 20 à 200.",
      },
      {
        question: "Un jardin botanique recense 100, puis 120, puis 125 espèces à trois dates espacées d’un an. Comment évolue le nombre d’espèces recensées ?",
        choices: ["Une baisse la seconde année", "Une hausse qui ralentit", "Une hausse à vitesse constante"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["125 reste supérieur à 120. Ce qui diminue est l’écart entre deux années.", "", "Compare les deux écarts successifs, 20 puis 5."],
        explanation: "Les écarts sont +20 puis +5. Ils sont positifs, mais le second est plus petit.",
      },
      {
        question: "Un modèle tiré des années 1 à 4 sert à estimer l’année 8. Comment qualifier cette estimation ?",
        choices: ["Extrapolation", "Interpolation", "Mesure directe"],
        answer: 0, studyPart: 5, questionType: 'notions',
        hints: ["", "Une interpolation donne une estimation entre des valeurs déjà disponibles.", "Le chiffre de l’année 8 vient d’un modèle appliqué hors de la période observée."],
        explanation: "L’année 8 se trouve en dehors de l’intervalle observé. La prévision dépend de la poursuite supposée du modèle.",
      },
      {
        question: "Deux effectifs sont multipliés par trois, l’un en un an, l’autre en cinq ans. Quel énoncé est justifié ?",
        choices: ["Le gain annuel moyen est forcément identique", "Les gains absolus sont forcément identiques", "Le même facteur global porte sur des durées différentes"],
        answer: 2, studyPart: 4, questionType: 'donnees',
        hints: ["Il faudrait connaître les valeurs de départ et la répartition des variations au cours du temps.", "Multiplier deux valeurs différentes par trois peut donner des gains différents.", ""],
        explanation: "Le facteur global ne donne à lui seul ni la durée ni les valeurs initiales. Le rythme annuel doit tenir compte du temps écoulé.",
      },
    ],
    sources: [
      {
        title: "Programme de Terminale STL · T2",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=22"
      }
    ]
  }
}, unit);
