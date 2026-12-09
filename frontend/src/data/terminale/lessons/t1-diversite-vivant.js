import micrograph from '../../../assets/courses/open/intestinal-villi-microscope.webp';

export default {
  version: 2,
  id: "t1-diversite-vivant",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Deux cellules occupent la même largeur sur deux écrans. Ont-elles la même taille ?",
    text: "Un recadrage modifie la taille apparente. La barre d’échelle et le pouvoir de résolution donnent des informations différentes."
  },
  objectives: [
    "Estimer une taille réelle à partir d’une barre d’échelle.",
    "Comparer les informations apportées par différentes microscopies.",
    "Rédiger une description vérifiable."
  ],
  prerequisites: ["Convertir des millimètres en micromètres.","Calculer un rapport de longueurs."],
  program: ["T1 demande de choisir un type de microscopie et de reconnaître des structures à partir de clichés et d’échelles."],
  course: {
    parts: [
      {
        title: "Mesurer sur une image",
        blocks: [
          {
            type: "p",
            text: "Une barre d’échelle fournit une longueur réelle de référence. Mesure l’objet et la barre dans la même unité sur la même image. La proportion entre ces deux mesures survit à un agrandissement uniforme."
          },
          {
            type: "formula",
            title: "Barre d’échelle",
            expression: "taille réelle = longueur mesurée de l’objet ÷ longueur mesurée de la barre × valeur réelle de la barre"
          },
          {
            type: "example",
            title: "Calcul guidé",
            text: "Une barre de 5 µm occupe 12 mm sur une impression. Une cellule y occupe 30 mm. Sa longueur réelle vaut (30/12) × 5 = 12,5 µm. Les millimètres mesurés se simplifient dans le rapport."
          }
        ]
      },
      {
        title: "Choisir un niveau de détail",
        blocks: [
          {
            type: "p",
            text: "Le grossissement renseigne sur l’agrandissement visuel de l’objet. La résolution est la plus petite distance entre deux points encore distinguables. Agrandir un même fichier révèle ses pixels et ne restaure aucun détail absent de l’acquisition."
          },
          {
            type: "table",
            head: [
              "Document",
              "Ce que l’on peut y rechercher",
              "Limite à préciser"
            ],
            rows: [
              [
                "Microscopie optique",
                "Forme générale, distribution, taille, selon le contraste.",
                "Deux détails séparés de beaucoup moins de 0,2 µm sont généralement confondus en microscopie optique classique."
              ],
              [
                "Microscopie à fluorescence",
                "Localisation d’un fluorochrome associé à une structure. Après excitation, le fluorochrome émet une lumière détectable.",
                "Un contrôle aide à distinguer le signal spécifique du bruit de fond. La couleur affichée peut être attribuée par le logiciel."
              ],
              [
                "Microscopie électronique en transmission",
                "Organisation interne sur une coupe mince.",
                "Une coupe représente un plan dans un volume."
              ],
              [
                "Microscopie électronique à balayage",
                "Relief de surface.",
                "Le relief externe renseigne peu sur les organites internes."
              ]
            ]
          }
        ]
      },
      {
        title: "Passer de la description à l’interprétation",
        blocks: [
          {
            type: "figure",
            image: { src: micrograph, kind: "micro", width: 1400, height: 1866, alt: "Coupe rose de tissu intestinal montrant de nombreux replis allongés autour de la lumière." },
            caption: "Villosités intestinales au microscope. Repère les projections vers la lumière. Le cliché publié sans barre d’échelle ne permet pas de mesurer leur longueur.",
            credit: "Jamilbaza · CC BY 4.0"
          },
          {
            type: "p",
            text: "Commence par la forme visible, les dimensions et les structures repérables. Donne ensuite l’hypothèse compatible et précise quels critères restent inaccessibles. Une zone claire peut provenir de la préparation de l’image et recevoir plusieurs interprétations."
          },
          {
            type: "p",
            text: "Légende un dessin d’observation avec titre, barre d’échelle et traits précis. Utilise des formes ou des annotations pour transmettre l’information même sans la couleur."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Comparer deux clichés sans se fier à leur affichage",
        context: "Deux microphotographies ont été imprimées avec des agrandissements différents. Les longueurs mesurées sur le papier sont indiquées.",
        documents: [
          {
            label: "Document",
            title: "Mesures sur les deux impressions",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Cliché",
                  "Longueur de l’objet",
                  "Longueur de la barre",
                  "Valeur de la barre"
                ],
                rows: [
                  [
                    "A",
                    "36 mm",
                    "12 mm",
                    "2 µm"
                  ],
                  [
                    "B",
                    "27 mm",
                    "9 mm",
                    "5 µm"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Quelle est la longueur réelle de chaque objet ?",
            hint: "Commence par calculer les deux rapports sans unité.",
            answer: "A : (36/12) × 2 = 6 µm. B : (27/9) × 5 = 15 µm. B est donc 2,5 fois plus long que A."
          },
          {
            text: "Une impression deux fois plus grande du cliché A changerait-elle le résultat ?",
            hint: "Pense à ce qui arrive aussi à la barre.",
            answer: "Les dimensions imprimées de l’objet et de la barre doubleraient ensemble. Le rapport resterait égal à 3 et la longueur réelle à 6 µm."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "Objet et barre doivent être mesurés sur la même image.",
      "Résolution et agrandissement décrivent deux propriétés différentes.",
      "Une coupe, une surface et une projection ne donnent pas les mêmes informations."
    ],
    vocabulary: [
      {
        term: "Barre d’échelle",
        definition: "Segment d’une image associé à une longueur réelle."
      },
      {
        term: "Résolution spatiale",
        definition: "Aptitude à distinguer deux détails voisins."
      },
      {
        term: "Ultrastructure",
        definition: "Organisation fine de la cellule révélée notamment en microscopie électronique."
      }
    ],
    exercises: [
      {
        title: "Changer d’unité",
        statement: "Une structure mesure 0,75 fois une barre de 2 µm. Donne sa longueur en µm et en nm.",
        answer: "0,75 × 2 = 1,5 µm = 1 500 nm."
      },
      {
        title: "Choisir le document",
        statement: "Tu veux décrire le relief d’un grain de pollen. Laquelle de deux images, une coupe interne en transmission ou une vue de surface en balayage, répond mieux à la question ?",
        answer: "La vue de surface en microscopie électronique à balayage permet d’observer le relief du grain."
      }
    ],
    quiz: [
      {
        question: "Deux points restent confondus après un zoom numérique. Quelle propriété limite leur distinction ?",
        choices: [
          "Le format de papier",
          "La résolution de l’acquisition",
          "L’unité choisie pour la légende"
        ],
        answer: 1,
        explanation: "Le zoom agrandit l’information enregistrée sans acquérir de nouveaux détails."
      },
      {
        question: "Une barre de 10 µm est deux fois plus longue que l’objet sur le même cliché. Sa taille réelle est…",
        choices: [
          "5 µm",
          "20 µm",
          "10 µm"
        ],
        answer: 0,
        explanation: "L’objet mesure la moitié de la barre."
      }
    ],
    sources: [
      {
        title: "Photographie originale · Jamilbaza · CC BY 4.0",
        url: "https://commons.wikimedia.org/wiki/File:Intestinal_villi_through_microscope.jpg"
      },
      {
        title: "Programme de Terminale STL · T1",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=22"
      }
    ]
  }
};
