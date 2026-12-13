import { extendLesson } from '../extendLesson';
import unit from '../cases/t1-diversite-vivant.js';
import micrograph from '../../../assets/courses/open/intestinal-villi-microscope.webp';

export default extendLesson({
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
            text: "Une **barre d’échelle** fournit une longueur réelle de référence. Mesure l’objet et la barre dans la même unité sur la même image. La proportion entre ces deux mesures survit à un agrandissement uniforme."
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
            text: "En microscopie optique classique, la **lumière visible** forme une image grâce à un système de lentilles. Le grossissement renseigne sur l’agrandissement visuel de l’objet. La limite de **résolution spatiale** correspond à la plus petite distance entre deux points encore distinguables. Agrandir un même fichier révèle ses pixels et ne restaure aucun détail absent de l’acquisition."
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
        question: "Deux points étaient déjà confondus sur le cliché d’origine et le restent après un zoom numérique. Quelle propriété limite leur distinction ?",
        choices: ["La taille de l’affichage après le zoom", "La résolution de l’acquisition", "Le grossissement affiché après agrandissement"],
        answer: 1, studyPart: 2, questionType: 'donnees',
        hints: ["Un écran plus grand agrandit aussi le flou enregistré dans le fichier.", "", "Le zoom modifie la taille apparente sans récupérer de détail perdu."],
        explanation: "Le zoom agrandit l’information enregistrée sans acquérir de nouveaux détails.",
      },
      {
        question: "Une barre de 10 µm est deux fois plus longue que l’objet sur le même cliché. Quelle est la longueur réelle de l’objet ?",
        choices: ["5 µm", "20 µm", "10 µm"],
        answer: 0, studyPart: 1, questionType: 'calculs',
        hints: ["", "La barre est la plus longue des deux. L’objet doit mesurer moins de 10 µm.", "Cette valeur conviendrait si l’objet et la barre avaient la même longueur."],
        explanation: "Le rapport entre les deux longueurs vaut 1/2. La longueur de l’objet vaut donc 10 µm × 1/2 = 5 µm.",
      },
      {
        question: "Quel profil donne la coupe d’un tube creux à paroi épaisse, perpendiculairement à son axe, si sa section est circulaire ?",
        choices: ["Un anneau", "Deux traits parallèles", "Un disque plein"],
        answer: 0, studyPart: 4, questionType: 'donnees',
        hints: ["", "Deux parois parallèles apparaîtraient dans une coupe passant par l’axe du tube.", "Un disque plein conviendrait à un cylindre plein. Le tube a une lumière centrale."],
        explanation: "La coupe traverse la paroi tout autour de la cavité centrale.",
      },
      {
        question: "Sur une image, 40 pixels représentent 5 µm. Quelle longueur représentent 120 pixels ?",
        choices: ["8 µm", "15 µm", "24 µm"],
        answer: 1, studyPart: 5, questionType: 'calculs',
        hints: ["Le quotient 40/5 indique un nombre de pixels par micromètre.", "", "Le rapport 120/5 associe la longueur à mesurer à la valeur de référence sans utiliser les 40 pixels de la barre."],
        explanation: "120/40 = 3. La longueur vaut trois fois la référence de 5 µm.",
      },
      {
        question: "Un cliché et sa barre sont réduits à 60 % de leur largeur. Que devient la valeur de 10 µm indiquée sur la barre ?",
        choices: ["Elle passe à 6 µm", "Elle passe à environ 16,7 µm", "Elle reste de 10 µm"],
        answer: 2, studyPart: 5, questionType: 'donnees',
        hints: ["La longueur imprimée diminue. La barre représente toujours la même longueur dans l’objet.", "La valeur inverse du facteur de réduction servirait à retrouver une dimension de l’ancien tirage.", ""],
        explanation: "L’image et son repère changent dans les mêmes proportions. La distance réelle représentée reste identique.",
      },
      {
        question: "Que consulter pour attribuer un signal cyan à une structure cellulaire ?",
        choices: ["La légende des canaux de couleur", "Le numéro de la prise de vue", "La longueur de la barre d’échelle"],
        answer: 0, studyPart: 5, questionType: 'demarche',
        hints: ["", "Le numéro repère une image dans la série sans indiquer le sens des couleurs.", "Une barre d’échelle donne une correspondance de longueurs."],
        explanation: "Une couleur peut coder un signal. Seule la correspondance donnée dans le document permet ici de l’interpréter.",
      },
      {
        question: "Une zone a presque la même luminosité que son fond sur un cliché en gris. Quelle propriété est faible ?",
        choices: ["Le grossissement", "Le contraste", "La taille réelle"],
        answer: 1, studyPart: 5, questionType: 'donnees',
        hints: ["Le grossissement relie une dimension apparente à une dimension réelle.", "", "Une grande structure peut elle aussi se distinguer très peu de son fond."],
        explanation: "Le contraste traduit ici l’écart de luminosité entre la zone et le fond.",
      },
      {
        question: "Deux signaux se superposent sur une projection. Que peut-on affirmer directement ?",
        choices: ["Ils proviennent de la même molécule", "Ils occupent exactement le même volume", "Ils partagent une zone sur l’image plane"],
        answer: 2, studyPart: 5, questionType: 'donnees',
        hints: ["Deux canaux peuvent signaler des objets différents très proches.", "La projection superpose les différentes profondeurs de l’objet.", ""],
        explanation: "La projection peut ramener au même endroit des signaux séparés en profondeur.",
      },
    ],
    sources: [
      {
        title: "Photographie originale · Jamilbaza · CC BY 4.0",
        url: "https://commons.wikimedia.org/wiki/File:Intestinal_villi_through_microscope.jpg"
      },
      {
        title: "Programme de Terminale STL · T1",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=22"
      }
    ]
  }
}, unit);
