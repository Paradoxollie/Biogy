import { extendLesson } from '../extendLesson';
import unit from '../cases/s3-adn-replication.js';
import micrograph from '../../../assets/courses/open/mitosis-onion-root.jpg';

export default extendLesson({
  version: 2,
  id: "s3-adn-replication",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Comment deux cellules filles peuvent-elles recevoir la même information alors que l’ADN n’est copié qu’une fois ?",
    text: "Suis la quantité d’ADN et le devenir des brins à deux échelles distinctes, celle de la molécule et celle de la cellule."
  },
  objectives: [
    "Relier complémentarité et réplication semi-conservative.",
    "Distinguer quantité d’ADN, chromosomes et chromatides.",
    "Argumenter à partir d’un profil de cycle cellulaire."
  ],
  prerequisites: ["Reconnaître les nucléotides et les bases de l’ADN.","Distinguer une cellule et son noyau."],
  program: ["S3 étudie les propriétés des acides nucléiques, leur réplication et les relations entre cycle cellulaire, cancer et cellules souches."],
  course: {
    parts: [
      {
        title: "Deux brins complémentaires",
        blocks: [
          {
            type: "p",
            text: "Dans l’ADN, deux chaînes antiparallèles sont associées par complémentarité des bases, A avec T et G avec C. Les nucléotides d’un même brin sont unis par des liaisons covalentes. La séparation des brins rompt les interactions entre bases complémentaires et conserve normalement le squelette de chaque chaîne."
          },
          {
            type: "p",
            text: "Avant une division, chaque ancien brin sert de matrice pour un nouveau brin complémentaire. La synthèse du nouveau brin se fait dans le sens 5′ vers 3′. Chaque molécule fille possède donc un ancien et un nouveau brin."
          },
          {
            type: "flow",
            steps: [
              "Une double hélice parentale",
              "Séparation des deux matrices",
              "Deux doubles hélices semi-conservées"
            ]
          }
        ]
      },
      {
        title: "Lire le cycle cellulaire",
        blocks: [
          {
            type: "figure",
            image: { src: micrograph, kind: "micro", width: 1400, height: 1050, alt: "Cellules jointives d’une racine d’oignon avec des noyaux ronds et, dans une cellule, des chromosomes condensés alignés." },
            caption: "Racine d’oignon. Repère la cellule en division en recherchant ses chromosomes condensés. La quantité totale d’ADN n’est pas directement mesurée sur ce cliché.",
            credit: "Natalierussell77 · CC BY-SA 4.0"
          },
          {
            type: "p",
            text: "En G1, un chromosome comporte une **chromatide**. La phase S double la quantité d’ADN. En G2, un chromosome comprend deux chromatides sœurs reliées. Lors de la mitose, elles se séparent et sont réparties entre les noyaux fils."
          },
          {
            type: "example",
            title: "Compter sur une cellule simplifiée",
            text: "Une cellule diploïde à quatre chromosomes compte quatre chromatides en G1. En G2 elle possède toujours quatre chromosomes, mais huit chromatides. Après division, chaque cellule fille retrouve quatre chromosomes à une chromatide."
          }
        ]
      },
      {
        title: "Relier division, différenciation et régulation",
        blocks: [
          {
            type: "p",
            text: "Une **cellule souche** peut s’autorenouveler et engendrer des cellules qui se différencient. La spécialisation d’une cellule dépend largement des gènes qu’elle exprime. La prolifération dépend de signaux et de contrôles du cycle."
          },
          {
            type: "p",
            text: "Des altérations successives peuvent perturber ces contrôles et favoriser une prolifération anormale. Une quantité d’ADN élevée dans une cellule prise isolément peut simplement correspondre à la phase G2 du cycle normal."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Attribuer trois populations à des phases du cycle",
        context: "Des cellules d’une même population diploïde sont classées selon un signal proportionnel à leur quantité d’ADN. Les débris et doublets sont écartés dans ce modèle.",
        documents: [
          {
            label: "Document",
            title: "Répartition de 200 cellules",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Signal par cellule (u.a.)",
                  "Nombre de cellules"
                ],
                rows: [
                  [
                    "2",
                    "100"
                  ],
                  [
                    "Entre 2 et 4",
                    "54"
                  ],
                  [
                    "4",
                    "46"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Associe une phase ou un ensemble de phases à chaque classe de signal.",
            hint: "La copie de l’ADN est progressive.",
            answer: "Signal 2 : G1. Signal intermédiaire : S, pendant la synthèse. Signal 4 : G2 ou mitose avant répartition complète. La seule quantité d’ADN ne sépare pas ces deux dernières étapes."
          },
          {
            text: "Quelle fraction des cellules est en train de répliquer son ADN ?",
            hint: "Divise l’effectif intermédiaire par l’effectif total.",
            answer: "54/200 = 0,27, soit 27 %. Il s’agit d’une proportion à l’instant de l’observation."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "La réplication conserve un brin parental dans chaque molécule fille.",
      "En S, c’est la quantité d’ADN qui double.",
      "Certaines phases du cycle ont la même quantité d’ADN et nécessitent d’autres indices."
    ],
    vocabulary: [
      {
        term: "Chromatide",
        definition: "Chacune des copies d’un chromosome répliqué, constituée d’une molécule d’ADN double brin associée à des protéines."
      },
      {
        term: "Réplication semi-conservative",
        definition: "Copie de l’ADN qui associe, dans chaque molécule fille, un ancien brin et un nouveau."
      },
      {
        term: "Cellule souche",
        definition: "Cellule capable de s’autorenouveler et de produire des cellules différenciées."
      }
    ],
    exercises: [
      {
        title: "Suivre une marque",
        statement: "Les deux brins d’une molécule initiale sont marqués. Les nouveaux brins restent non marqués. Après deux réplications, combien des quatre molécules portent encore un ancien brin marqué ?",
        answer: "Deux sur quatre. Les deux brins marqués initiaux se trouvent chacun dans une molécule différente."
      },
      {
        title: "Changer d’échelle",
        statement: "Une cellule en G1 contient 6 pg d’ADN. Donne la quantité en fin de S, puis dans chaque cellule fille après mitose.",
        answer: "12 pg avant division, puis 6 pg dans chaque cellule fille si la répartition est égale."
      }
    ],
    quiz: [
      {
        question: "Une cellule diploïde possède 12 chromosomes en G1. Combien en possède-t-elle en G2, avant la mitose ?",
        choices: ["6", "12", "24"],
        answer: 1, studyPart: 4, questionType: 'mecanismes',
        hints: ["Diviser le nombre par deux reviendrait ici à confondre la réplication avec une division réductionnelle.", "", "Tu as doublé le nombre de chromosomes au lieu de compter les chromatides."],
        explanation: "Les chromosomes portent alors deux chromatides sœurs, mais on compte toujours douze chromosomes.",
      },
      {
        question: "Dans une double hélice d’ADN, qu’est-ce qui explique la complémentarité des deux brins ?",
        choices: ["L’identité de toutes les bases", "L’appariement A-T et G-C", "L’égalité du nombre de bases sur les deux brins"],
        answer: 1, studyPart: 1, questionType: 'mecanismes',
        hints: ["Les deux bases qui se font face sont différentes.", "", "Deux suites de même longueur peuvent avoir des séquences incompatibles."],
        explanation: "L’ordre des bases de la matrice détermine celui des bases complémentaires.",
      },
      {
        question: "Combien de molécules d’ADN à deux brins contient un chromosome en G2 ?",
        choices: ["Une", "Deux", "Quatre"],
        answer: 1, studyPart: 4, questionType: 'mecanismes',
        hints: ["Une seule molécule correspondrait à un chromosome à une chromatide en G1.", "", "Tu as compté les brins simples. Une molécule d’ADN en double hélice en réunit deux."],
        explanation: "Il y a deux chromatides sœurs, avec une molécule à deux brins dans chacune.",
      },
      {
        question: "Dans un cycle cellulaire ordinaire, quelle observation caractérise la phase S ?",
        choices: ["La quantité d’ADN augmente", "Les chromatides sœurs se séparent", "Deux noyaux se reforment"],
        answer: 0, studyPart: 4, questionType: 'donnees',
        hints: ["", "Les chromatides sœurs se séparent au cours de l’anaphase de la mitose.", "La reformation des noyaux se situe à la fin de la mitose."],
        explanation: "La synthèse d’ADN fait progresser la quantité de Q à 2 Q au cours de cette phase.",
      },
      {
        question: "Dans une cellule en G1, en quoi les deux chromosomes homologues d’une même paire d’autosomes peuvent-ils différer ?",
        choices: ["Le type de sucre de leur ADN", "Le nombre de chromatides de chaque chromosome", "Les allèles qu’ils portent"],
        answer: 2, studyPart: 4, questionType: 'notions',
        hints: ["Le désoxyribose est le sucre des nucléotides de l’ADN sur les deux homologues.", "En G1, chacun des deux chromosomes homologues porte une seule chromatide.", ""],
        explanation: "Les mêmes gènes occupent des positions correspondantes, mais leurs versions peuvent différer.",
      },
      {
        question: "Sur 80 cellules, 20 ont une quantité intermédiaire d’ADN. Quelle est leur proportion ?",
        choices: ["20 %", "25 %", "40 %"],
        answer: 1, studyPart: 5, questionType: 'calculs',
        hints: ["20 est le nombre de cellules concernées. L’ensemble observé en compte 80.", "", "Compare 20 à la moitié de 80 puis à son quart."],
        explanation: "La proportion est 20/80 = 0,25. Multiplier par 100 donne 25 %.",
      },
      {
        question: "On note Q la quantité d’ADN d’une cellule en G1. Une quantité de 2 Q suffit-elle pour situer cette cellule en mitose ?",
        choices: ["Non, elle est aussi compatible avec G2", "Oui, car la copie commence en mitose", "Oui, car G2 précède la copie"],
        answer: 0, studyPart: 5, questionType: 'donnees',
        hints: ["", "La synthèse d’ADN précède le début de la mitose.", "L’ordre des phases de l’interphase est G1, S puis G2."],
        explanation: "La phase S précède G2. La quantité est déjà doublée avant l’entrée en mitose.",
      },
      {
        question: "Deux cellules somatiques nucléées d’un même organisme produisent des protéines différentes. Quelle explication est compatible avec leur différenciation ?",
        choices: ["Elles possèdent nécessairement des nombres différents de chromosomes", "Seule celle qui sécrète une protéine contient le gène correspondant", "Les gènes exprimés diffèrent selon leur spécialisation"],
        answer: 2, studyPart: 3, questionType: 'mecanismes',
        hints: ["De nombreux types de cellules spécialisées possèdent le même nombre de chromosomes.", "Même une cellule qui ne produit pas une protéine donnée peut posséder le gène correspondant.", ""],
        explanation: "La différenciation repose notamment sur une expression différente des gènes d’un même patrimoine génétique.",
      },
      {
        question: "Une cellule souche peut produire plusieurs types de cellules sanguines et ses possibilités se limitent à ces lignées. Quelle propriété est décrite ?",
        choices: ["La pluripotence", "La multipotence", "La vitesse de division"],
        answer: 1, studyPart: 6, questionType: 'notions',
        hints: ["La pluripotence s’étend à tous les types cellulaires de l’organisme. Les possibilités décrites ici sont plus restreintes.", "", "Aucune durée ni fréquence de division n’est fournie. Le texte décrit les types de cellules qui peuvent apparaître."],
        explanation: "La multipotence permet plusieurs spécialisations dans un ensemble limité, ici les lignées sanguines.",
      },
      {
        question: "Un dessin d’épiderme montre trois cellules en mitose. Que peut-on affirmer avec ce seul indice ?",
        choices: ["Une tumeur a envahi le tissu voisin.", "Trois cellules sont en cours de division nucléaire.", "Le renouvellement de l’épiderme est trop rapide."],
        answer: 1, studyPart: 6, questionType: 'donnees',
        hints: ["La présence de mitoses ne renseigne ni sur l’origine des cellules ni sur le franchissement des limites du tissu.", "", "Il manque des repères de temps, un effectif de référence et des données de comparaison pour apprécier la vitesse de renouvellement."],
        explanation: "La mitose correspond à une division du noyau. Des mitoses s’observent aussi dans des tissus qui se renouvellent normalement.",
      },
    ],
    sources: [
      { title: 'Cellules souches pluripotentes humaines · Inserm', url: 'https://www.inserm.fr/dossier/cellules-souches-pluripotentes-humaines/' },
      { title: 'Différenciation et cellules multipotentes · Inserm', url: 'https://www.inserm.fr/dossier/therapie-cellulaire/' },
      { title: 'Cancer · Institut national du cancer', url: 'https://www.cancer.fr/glossaire/cancer' },
      { title: 'Métastase · Institut national du cancer', url: 'https://www.cancer.fr/glossaire/metastase' },
      {
        title: "Photographie originale · Natalierussell77 · CC BY-SA 4.0",
        url: "https://commons.wikimedia.org/wiki/File:Mitosis_in_Onion_Root_various_stages_(Metaphase).jpg"
      },
      {
        title: "Programme de Terminale STL · S3",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=17"
      }
    ]
  }
}, unit);
