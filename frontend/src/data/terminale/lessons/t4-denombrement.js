import { extendLesson } from '../extendLesson';
import unit from '../cases/t4-denombrement.js';
import micrograph from '../../../assets/courses/open/hemocytometer-grid.jpg';

export default extendLesson({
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
        question: "Un cadastre indique le nombre d’arbres rapporté à la surface du parc. Quelle unité correspond à ce rapport ?",
        choices: ["Hectares par arbre", "Arbres par hectare", "Pourcentage d’arbres"],
        answer: 1, studyPart: 3, questionType: 'notions',
        hints: ["Ce nombre indique une surface disponible par arbre. La question demande combien d’arbres occupent une unité de surface.", "", "Un pourcentage décrit la part d’un ensemble sans préciser la surface occupée."],
        explanation: "La grandeur recherchée est une densité surfacique. Son unité place le nombre d’arbres au numérateur et l’hectare au dénominateur.",
      },
      {
        question: "Les 32 arbres d’une allée représentent exactement un quart des arbres du jardin. Quelle opération permet de retrouver l’effectif du jardin ?",
        choices: ["Multiplier 32 par 4", "Diviser 32 par 4", "Ajouter 4 à 32"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "Tu appliques une nouvelle réduction à un effectif qui a déjà été réduit.", "La fraction d’un quart se traduit par une relation multiplicative."],
        explanation: "Les 32 arbres représentent une part sur quatre. Les quatre parts réunies comptent 128 arbres.",
      },
      {
        question: "Un atlas situe 12 arbres dans un secteur et annonce que cette espèce représente 30 % des arbres du secteur. À quelle question répond la valeur 30 % ?",
        choices: ["Combien d’arbres y a-t-il par hectare ?", "Quelle part des arbres appartient à cette espèce ?", "Quelle surface occupe le secteur ?"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Une densité surfacique nécessite une surface, par exemple en hectares.", "", "Le pourcentage concerne les arbres et ne donne aucune dimension du secteur."],
        explanation: "Le pourcentage rapporte l’effectif d’une espèce à l’effectif total du secteur. Aucune surface n’est fournie.",
      },
      {
        question: "Un parc de 5 ha compte 140 arbres. Quelle est sa densité moyenne ?",
        choices: ["28 arbres/ha", "135 arbres/ha", "700 arbres/ha"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "Retirer une surface à un effectif mélange deux grandeurs différentes.", "Multiplier donnerait une grandeur en arbres multipliés par des hectares."],
        explanation: "On divise le nombre d’arbres par la superficie. 140/5 donne 28.",
      },
      {
        question: "Quels effectifs dans quatre zones identiques présentent la plus grande étendue ?",
        choices: ["5, 5, 5, 5", "4, 5, 5, 6", "1, 2, 7, 10"],
        answer: 2, studyPart: 5, questionType: 'donnees',
        hints: ["Les quatre valeurs identiques donnent une étendue nulle.", "La différence entre le maximum et le minimum ne dépasse pas deux dans cette série.", ""],
        explanation: "Les étendues valent respectivement 0, 2 et 9. Les trois moyennes sont pourtant de 5.",
      },
      {
        question: "Une enquête sur toute la forêt ne décrit que les abords du chemin. Quelle limite examiner ?",
        choices: ["La conversion des hectares en m²", "La représentativité des zones retenues", "L’arrondi du nombre total d’arbres"],
        answer: 1, studyPart: 5, questionType: 'demarche',
        hints: ["Changer d’unité conserve les mêmes zones de la forêt.", "", "Même un relevé exact sur une zone peu représentative peut induire en erreur."],
        explanation: "La proximité du chemin peut influer sur les observations. La zone étudiée risque de différer de l’ensemble.",
      },
      {
        question: "Deux zones contiennent 12 et 18 arbres. Leurs surfaces sont de 1 et 2 ha. Quelle densité pour l’ensemble ?",
        choices: ["10 arbres/ha", "10,5 arbres/ha", "15 arbres/ha"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "Tu as donné le même poids à deux zones de surfaces différentes.", "Tu as divisé le total par le nombre de zones. Les deux zones couvrent trois hectares."],
        explanation: "L’ensemble compte 30 arbres sur 3 ha. La moyenne simple des deux densités aurait attribué trop de poids à la petite zone.",
      },
      {
        question: "Que signifie une moyenne de 3,5 arbres par secteur ?",
        choices: ["Chaque secteur contient exactement 3,5 arbres", "Le secteur le plus dense contient 4 arbres", "Le nombre total divisé par le nombre de secteurs vaut 3,5"],
        answer: 2, studyPart: 5, questionType: 'donnees',
        hints: ["La moyenne peut être décimale même si chaque secteur contient un nombre entier d’arbres.", "Une moyenne seule ne fixe pas le maximum.", ""],
        explanation: "Une moyenne peut être décimale, même si les éléments comptés sont entiers. Elle ne donne pas le maximum.",
      },
    ],
    sources: [
      {
        title: "Photographie originale · Jeffrey M. Vinocur · CC BY 2.5",
        url: "https://commons.wikimedia.org/wiki/File:Hemocytometer_grid_100x.jpg"
      },
      {
        title: "Programme de Terminale STL · T4",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=25"
      }
    ]
  }
}, unit);
