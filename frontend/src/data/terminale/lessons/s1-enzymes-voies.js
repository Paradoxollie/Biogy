import { extendLesson } from '../extendLesson';
import unit from '../cases/s1-enzymes-voies.js';
import chart from '../../../assets/courses/terminale/cinetique-enzymatique.png';

export default extendLesson({
  version: 2,
  id: "s1-enzymes-voies",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Comment une cellule peut-elle fabriquer une molécule si la réaction de synthèse lui coûte de l’énergie ?",
    text: "Une cellule transforme de la matière, transfère des électrons et couple des réactions. Suis ces trois fils pour lire une voie métabolique."
  },
  objectives: [
    "Distinguer catalyse et couplage énergétique.",
    "Comparer respiration, fermentation et photosynthèse.",
    "Interpréter une vitesse initiale et une variation de flux."
  ],
  prerequisites: ["Reconnaître un substrat et un produit.","Lire la pente d’une courbe."],
  program: ["S1 relie transformations enzymatiques, transferts d’énergie et voies métaboliques."],
  course: {
    parts: [
      {
        title: "Reconnaître le rôle de l’enzyme",
        blocks: [
          {
            type: "p",
            text: "Le **site actif** lie un substrat et favorise sa transformation. Après libération du produit, l’enzyme peut recommencer. Elle abaisse l’énergie d’activation et accélère l’atteinte de l’équilibre. La position de l’équilibre et le bilan énergétique de la réaction restent les mêmes."
          },
          {
            type: "p",
            text: "La vitesse initiale correspond à la pente au début d’une courbe de formation du produit. Plus il y a de sites actifs occupés, plus cette vitesse peut être élevée. À quantité d’enzyme constante, une forte concentration en substrat peut saturer ces sites."
          },
          {
            type: "p",
            text: "Le pH peut modifier l’état de charge de certains groupes du site actif. La température influence la vitesse des transformations et, si elle devient trop élevée pour l’enzyme étudiée, peut altérer sa structure. Un inhibiteur peut réduire l’activité. Pour attribuer un effet à un facteur, on compare les essais en gardant les autres facteurs pertinents constants."
          },
          {
            type: "flow",
            title: "Un cycle catalytique",
            steps: [
              "Enzyme et substrat libres",
              "Complexe enzyme-substrat",
              "Enzyme libre et produit"
            ]
          }
        ]
      },
      {
        title: "Suivre la matière et l’énergie",
        blocks: [
          {
            type: "p",
            text: "Le catabolisme dégrade des molécules et peut libérer de l’énergie. L’anabolisme construit des molécules et demande souvent un apport d’énergie. Le produit d’une étape peut alimenter la suivante. Une régulation par le produit final peut freiner une étape antérieure et ajuster le flux aux besoins."
          },
          {
            type: "p",
            text: "Lors d’un couplage, on additionne les variations d’enthalpie libre (ΔrG) dans les mêmes conditions. Une somme négative rend l’ensemble thermodynamiquement favorable dans le sens écrit. L’hydrolyse de l’ATP peut rendre possible une transformation par un intermédiaire partagé."
          },
          {
            type: "example",
            title: "Un couplage chiffré",
            text: "Une synthèse a un ΔrG de +14 kJ·mol⁻¹. La réaction couplée a un ΔrG de −30 kJ·mol⁻¹. Le bilan vaut −16 kJ·mol⁻¹. Cela donne le sens favorable, sans donner la vitesse."
          }
        ]
      },
      {
        title: "Comparer les devenirs du carbone et des électrons",
        blocks: [
          {
            type: "table",
            head: [
              "Voie",
              "Carbone",
              "Électrons et énergie"
            ],
            rows: [
              [
                "Respiration aérobie du glucose",
                "Le carbone est oxydé jusqu’au CO₂ lors d’une oxydation complète.",
                "Les électrons sont transférés à une chaîne respiratoire puis au dioxygène. Le gradient de protons contribue à la synthèse d’ATP."
              ],
              [
                "Fermentation lactique",
                "Le carbone du glucose se retrouve dans le lactate.",
                "Le pyruvate reçoit des électrons du NADH. La régénération du NAD⁺ permet à la glycolyse de se poursuivre."
              ],
              [
                "Photosynthèse oxygénique",
                "Du CO₂ est incorporé à la matière organique.",
                "La lumière permet la production d’ATP et de NADPH. Le dioxygène libéré provient de l’eau."
              ]
            ]
          },
          {
            type: "p",
            text: "À l’échelle de l’écosystème, le carbone circule entre réservoirs minéraux et organiques. L’azote circule aussi sous plusieurs formes. Fixation du diazote, nitrification et dénitrification désignent des transformations différentes. On suit l’élément chimique pour relier ces processus."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Trouver la partie exploitable d’une courbe enzymatique",
        context: "Deux essais contiennent la même quantité initiale de substrat. B contient deux fois plus de la même enzyme que A. Un blanc sans enzyme reste à 0.",
        documents: [
          {
            label: "Document",
            title: "Concentration en produit au cours du temps",
            source: "Données pédagogiques simulées",
            image: {
              src: chart,
              kind: "schema",
              alt: "Deux courbes montent initialement de 4 et 8 micromoles par litre par minute avant de rejoindre le même plateau.",
              width: 1000,
              height: 545
            },
            caption: "Les points représentent les mesures simulées du tableau.",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Temps (min)",
                  "A (µmol·L⁻¹)",
                  "B (µmol·L⁻¹)"
                ],
                rows: [
                  [
                    "0",
                    "0",
                    "0"
                  ],
                  [
                    "1",
                    "4",
                    "8"
                  ],
                  [
                    "2",
                    "8",
                    "16"
                  ],
                  [
                    "4",
                    "13",
                    "20"
                  ],
                  [
                    "8",
                    "20",
                    "20"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Calcule la vitesse moyenne de chaque essai entre 0 et 2 min.",
            hint: "Utilise la variation de concentration divisée par la durée.",
            answer: "A : (8 − 0)/2 = 4 µmol·L⁻¹·min⁻¹. B : (16 − 0)/2 = 8 µmol·L⁻¹·min⁻¹. Ces valeurs approchent les vitesses initiales."
          },
          {
            text: "Les deux tubes finissent au même niveau. Quel effet de la quantité d’enzyme les mesures démontrent-elles ?",
            hint: "Compare séparément la pente et la concentration finale observée.",
            answer: "Doubler la quantité d’enzyme double ici la vitesse initiale. À 8 min, les deux essais ont formé 20 µmol·L⁻¹ de produit. Le plateau seul ne permet pas d’en identifier la cause."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "Une enzyme accélère la transformation de son substrat.",
      "La somme des ΔrG renseigne sur le sens favorable d’un couplage.",
      "Une fermentation régénère un coenzyme oxydé."
    ],
    vocabulary: [
      {
        term: "Site actif",
        definition: "Région d’une enzyme qui lie le substrat et catalyse sa transformation."
      },
      {
        term: "Flux métabolique",
        definition: "Quantité de matière transformée par une voie par unité de temps."
      },
      {
        term: "Coenzyme",
        definition: "Petite molécule associée à certaines réactions enzymatiques, par exemple NAD⁺/NADH."
      }
    ],
    exercises: [
      {
        title: "Bilan énergétique",
        statement: "Une réaction coûte +21 kJ·mol⁻¹. Une réaction directement couplée fournit −17 kJ·mol⁻¹. Le couplage est-il favorable dans le sens écrit ?",
        answer: "Le bilan vaut +4 kJ·mol⁻¹. Dans ces conditions, ce couplage seul ne rend pas le sens écrit favorable."
      },
      {
        title: "Tracer un atome",
        statement: "Dans le bilan de la fermentation lactique, un glucose à six carbones donne deux molécules de lactate. Combien de carbones porte chacune ?",
        answer: "Trois carbones par lactate. On retrouve les six carbones du glucose sans dégagement de CO₂ dans ce bilan."
      }
    ],
    quiz: [
      {
        question: "Pour une réaction écrite dans un sens donné, qu’indique un ΔrG négatif dans les conditions considérées ?",
        choices: ["Une réaction instantanée", "Un sens thermodynamiquement favorable", "Un équilibre déjà atteint"],
        answer: 1, studyPart: 2, questionType: 'donnees',
        hints: ["Une transformation favorable peut être extrêmement lente.", "", "À l’équilibre, la variation d’enthalpie libre de réaction est nulle."],
        explanation: "La valeur de ΔrG renseigne sur le sens favorable, tandis que la vitesse dépend de la cinétique.",
      },
      {
        question: "Quel est l’accepteur final des électrons dans la chaîne respiratoire aérobie ?",
        choices: ["Le dioxygène", "Le dioxyde de carbone", "Le lactate"],
        answer: 0, studyPart: 3, questionType: 'notions',
        hints: ["", "Le CO₂ rend compte du devenir du carbone. Ici, on suit les électrons.", "Le lactate est lié au devenir du pyruvate dans la fermentation lactique."],
        explanation: "Le dioxygène est l’accepteur final de la chaîne respiratoire aérobie.",
      },
      {
        question: "Une enzyme accélère une réaction. Quelle grandeur diminue-t-elle ?",
        choices: ["La variation d’enthalpie libre de réaction", "L’énergie d’activation", "La constante d’équilibre"],
        answer: 1, studyPart: 1, questionType: 'mecanismes',
        hints: ["Un catalyseur conserve le bilan d’énergie libre entre les états initial et final.", "", "La constante d’équilibre à température fixée reste la même en présence du catalyseur."],
        explanation: "La catalyse ouvre un chemin de plus faible énergie d’activation. Les états initial et final restent les mêmes.",
      },
      {
        question: "Deux réactions sont couplées dans un rapport 1 pour 1. Leurs ΔrG valent +9 et −15 kJ·mol⁻¹. Quel est le bilan ?",
        choices: ["−6 kJ·mol⁻¹", "+6 kJ·mol⁻¹", "−24 kJ·mol⁻¹"],
        answer: 0, studyPart: 2, questionType: 'calculs',
        hints: ["", "Relis le signe du terme de plus grande valeur absolue.", "Vérifie le signe du premier terme. Additionner les valeurs absolues efface le coût de la première transformation."],
        explanation: "On additionne les valeurs avec leur signe. Le bilan de +9 − 15 vaut −6 kJ·mol⁻¹.",
      },
      {
        question: "Le produit final freine la première enzyme d’une voie. Quel terme décrit cette boucle de régulation ?",
        choices: ["Une activation par le produit final", "Une compétition démontrée avec le substrat", "Une rétro-inhibition"],
        answer: 2, studyPart: 4, questionType: 'mecanismes',
        hints: ["Une activation ferait augmenter l’activité de l’enzyme.", "Ici, le régulateur est le produit formé au bout de la voie. Rien n’indique qu’il occupe la place du substrat.", ""],
        explanation: "Le produit agit en retour sur une étape antérieure et diminue son activité.",
      },
      {
        question: "Une cellule produit 5 unités de B par minute et en utilise 5 par minute. En l’absence d’autre échange de B, comment évolue son stock ?",
        choices: ["Il augmente de 5 unités par minute", "Il reste constant", "Il diminue de 5 unités par minute"],
        answer: 1, studyPart: 4, questionType: 'calculs',
        hints: ["Tu as compté la production seule. Où vont les cinq unités utilisées ?", "", "La consommation retire cinq unités, et la production en apporte autant."],
        explanation: "La variation du stock vaut la différence entre les flux. Ici, 5 − 5 = 0, malgré les échanges.",
      },
      {
        question: "Une molécule cède deux électrons à son partenaire. Quelle proposition décrit le donneur ?",
        choices: ["Il subit une réduction", "Il subit une oxydation", "Il joue le rôle d’oxydant dans cet échange"],
        answer: 1, studyPart: 3, questionType: 'notions',
        hints: ["Une réduction correspond à un gain d’électrons.", "", "Le mot réducteur décrit le rôle du donneur. Celui-ci cède les électrons à son partenaire."],
        explanation: "Une oxydation correspond à une perte d’électrons. La molécule qui les reçoit est réduite.",
      },
      {
        question: "Dans le bilan de carbone d’une forêt, comment comptabiliser du bois emporté hors de la forêt ?",
        choices: ["En sortie de carbone", "En entrée de dioxyde de carbone", "Comme un simple transfert interne"],
        answer: 0, studyPart: 5, questionType: 'demarche',
        hints: ["", "Le carbone quitte ici le système dans de la matière organique.", "La limite du système est celle de la forêt. Le bois la franchit."],
        explanation: "Le bois contient de la matière organique. En franchissant la limite choisie, il emporte du carbone.",
      },
    ],
    sources: [
      {
        title: "Programme de Terminale STL · S1",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=6"
      }
    ]
  }
}, unit);
