import micrograph from '../../../assets/courses/open/hemocytometer-grid.jpg';

export default {
  version: 2,
  id: "t4-denombrement",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Une même suspension peut-elle donner deux nombres différents sans erreur de calcul ?",
    text: "Tout dépend de ce qui compte comme une unité. Une cellule observée et une unité formant colonie décrivent deux propriétés différentes."
  },
  objectives: [
    "Rapporter un comptage à un volume connu.",
    "Distinguer cellules observées et unités formant colonie.",
    "Vérifier unités, dispersion et portée d’un résultat."
  ],
  prerequisites: ["Convertir un volume.","Manipuler un facteur de dilution."],
  program: ["T4 confronte la numération directe et le comptage d’unités capables de former une colonie."],
  course: {
    parts: [
      {
        title: "Définir l’unité de comptage",
        blocks: [
          {
            type: "figure",
            image: { src: micrograph, kind: "micro", width: 1280, height: 1024, alt: "Vue microscopique du quadrillage d’un hémocytomètre avec de grands carrés subdivisés en carrés plus petits." },
            caption: "Quadrillage d’un hémocytomètre. L’aire d’un champ et la profondeur de la chambre définissent le volume examiné. Cette vue illustre le quadrillage utilisé en numération.",
            credit: "Jeffrey M. Vinocur · CC BY 2.5"
          },
          {
            type: "p",
            text: "La numération directe dénombre les cellules observées dans un volume connu. Sauf indication d’un critère de viabilité, elle ne distingue pas celles capables de se reproduire. Une unité formant colonie (UFC) correspond à une unité qui a donné une colonie dans les conditions considérées. Un amas peut donner une seule unité."
          },
          {
            type: "p",
            text: "Une concentration en nombre s’exprime par exemple en cellules/mL ou en UFC/mL. On divise le nombre par le volume qu’il représente et on corrige, si nécessaire, la dilution indiquée par le dossier."
          }
        ]
      },
      {
        title: "Distinguer solution lue et échantillon initial",
        blocks: [
          {
            type: "formula",
            title: "Rapporter à l’échantillon initial",
            expression: "concentration initiale = (nombre compté / volume observé) × facteur de dilution"
          },
          {
            type: "example",
            title: "Application à des levures boulangères",
            text: "Sur une image de chambre de comptage, 36 levures sont dénombrées dans 0,010 µL d’une suspension préalablement diluée cinq fois. On obtient 3 600 cellules/µL dans la suspension lue. Dans l’échantillon initial : 18 000 cellules/µL, soit 1,8 × 10⁷ cellules/mL."
          }
        ]
      },
      {
        title: "Comparer des comptages",
        blocks: [
          {
            type: "p",
            text: "Pour des champs de volumes différents, additionne les effectifs et divise par la somme des volumes représentés. Cela pondère chaque mesure par le volume effectivement examiné. Pour des volumes identiques, ce calcul revient à utiliser l’effectif moyen par champ."
          },
          {
            type: "p",
            text: "La précision dépend notamment du nombre d’éléments observés et de leur distribution. Une mesure fondée sur quelques cellules est sensible à l’ajout ou au retrait d’une seule cellule. Une belle écriture en notation scientifique ne remplace pas l’examen des données."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Exploiter trois champs d’une lame de comptage",
        context: "Une suspension de levure a été diluée dix fois avant la numération. Les trois champs distincts proviennent de la même suspension diluée.",
        documents: [
          {
            label: "Document",
            title: "Compte rendu de microscopie",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Champ",
                  "Volume observé (µL)",
                  "Cellules observées"
                ],
                rows: [
                  [
                    "1",
                    "0,010",
                    "20"
                  ],
                  [
                    "2",
                    "0,010",
                    "18"
                  ],
                  [
                    "3",
                    "0,010",
                    "22"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Calcule la concentration cellulaire de la suspension lue en cellules/µL.",
            hint: "Additionne les cellules et les volumes.",
            answer: "60 cellules dans 0,030 µL correspondent à 2 000 cellules/µL dans la suspension lue."
          },
          {
            text: "Exprime le résultat pour la suspension initiale en cellules/mL.",
            hint: "Applique le facteur 10, puis utilise 1 mL = 1 000 µL.",
            answer: "2 000 × 10 × 1 000 = 2,0 × 10⁷ cellules/mL. Le comptage direct indique une concentration en cellules observées."
          },
          {
            text: "Un autre résultat de 1,4 × 10⁷ UFC/mL est obtenu sur le même lot. Donne deux explications possibles à l’écart.",
            hint: "Que faut-il pour donner une colonie, et que devient un amas ?",
            answer: "Certaines cellules observées peuvent ne pas donner de colonie dans l’essai. Plusieurs cellules associées peuvent aussi compter comme une seule UFC. Ces valeurs seules ne départagent pas les explications."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "La concentration dépend du volume représenté par le comptage.",
      "Le facteur de dilution ramène la concentration à celle de la suspension initiale.",
      "Les unités cellules/mL et UFC/mL doivent être conservées dans la conclusion."
    ],
    vocabulary: [
      {
        term: "Numération directe",
        definition: "Comptage des éléments effectivement visibles dans un volume défini."
      },
      {
        term: "UFC",
        definition: "Unité formant colonie, pouvant correspondre à une cellule ou un amas."
      },
      {
        term: "Facteur de dilution",
        definition: "Rapport entre la concentration initiale et celle de la dilution dans ce contexte."
      }
    ],
    exercises: [
      {
        title: "Contrôler l’unité",
        statement: "Un rapport pédagogique donne 80 UFC pour un volume représenté de 0,20 mL d’une suspension non diluée. Exprime le résultat.",
        answer: "80/0,20 = 400 UFC/mL. Il s’agit d’unités formant colonie."
      },
      {
        title: "Pondérer les volumes",
        statement: "Un champ de 0,01 µL contient 12 cellules et un champ de 0,02 µL en contient 18. Estime la concentration commune sans dilution.",
        answer: "(12 + 18)/(0,01 + 0,02) = 1 000 cellules/µL. Chaque champ est pondéré par le volume observé."
      }
    ],
    quiz: [
      {
        question: "Quelle unité convient à une numération visuelle sans test de viabilité ?",
        choices: [
          "UFC/min",
          "Cellules/mL",
          "mol/L"
        ],
        answer: 1,
        explanation: "Le microscope fournit un nombre de cellules par volume."
      },
      {
        question: "Une suspension est diluée quatre fois. Pour revenir à la valeur initiale, il faut…",
        choices: [
          "Multiplier par 4",
          "Diviser par 4",
          "Ajouter 4"
        ],
        answer: 0,
        explanation: "La concentration lue est quatre fois plus faible que la concentration initiale."
      }
    ],
    sources: [
      {
        title: "Photographie originale · Jeffrey M. Vinocur · CC BY 2.5",
        url: "https://commons.wikimedia.org/wiki/File:Hemocytometer_grid_100x.jpg"
      },
      {
        title: "Programme de Terminale STL · T4",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=25"
      }
    ]
  }
};
