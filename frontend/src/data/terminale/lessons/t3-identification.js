import { extendLesson } from '../extendLesson';
import unit from '../cases/t3-identification.js';
export default extendLesson({
  version: 2,
  id: "t3-identification",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Deux levures ont le même aspect sur une photographie. Un seul caractère permet-il de les départager ?",
    text: "Tu vas confronter un profil inconnu à un tableau de référence. Une conclusion solide cite à la fois le critère discriminant et les limites de la comparaison."
  },
  objectives: [
    "Distinguer observation, caractère et identification.",
    "Choisir un caractère discriminant dans une matrice.",
    "Reconnaître les cas où le résultat reste indéterminé."
  ],
  prerequisites: ["Lire un tableau à double entrée.","Distinguer une description et une hypothèse."],
  program: ["T3 associe caractères observés, métabolisme et démarche raisonnée d’identification."],
  course: {
    parts: [
      {
        title: "Construire un profil",
        blocks: [
          {
            type: "p",
            text: "La morphologie microscopique décrit par exemple la forme et l’organisation des cellules. La morphologie macroscopique décrit l’aspect d’un ensemble visible. Un caractère biochimique renseigne sur une propriété fonctionnelle. Plusieurs organismes peuvent partager chacun de ces caractères pris isolément."
          },
          {
            type: "p",
            text: "On représente les résultats par un tableau de caractères dont les modalités sont définies. Une absence de donnée se note « non déterminé ». La remplacer par un résultat négatif créerait une différence artificielle."
          }
        ]
      },
      {
        title: "Confronter les indices",
        blocks: [
          {
            type: "p",
            text: "Une clé dichotomique propose deux branches à chaque étape. Un tableau d’identification confronte plusieurs indices en même temps. Le caractère le plus utile est celui qui sépare les hypothèses encore compatibles au moment où on l’utilise."
          },
          {
            type: "example",
            title: "Un caractère peu informatif",
            text: "Si les trois profils de référence ont tous des cellules ovales, une cellule ovale conserve les trois possibilités. Un caractère différent entre ces trois références apportera davantage d’information."
          }
        ]
      },
      {
        title: "Valider avant de nommer",
        blocks: [
          {
            type: "p",
            text: "Un témoin dont le résultat est connu vérifie que la lecture a du sens dans la série. Si son résultat est incohérent, on réexamine la série avant d’identifier. Une discordance peut aussi provenir d’un mélange, d’une erreur de lecture ou d’une référence absente du tableau."
          },
          {
            type: "p",
            text: "Écris la conclusion par rapport au référentiel utilisé. « Profil compatible avec B parmi les trois références proposées » exprime mieux la portée du résultat qu’une identification certaine de toute espèce inconnue."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Identifier un profil de collection",
        context: "A, B et C désignent des références pédagogiques fictives de levures alimentaires. Les indices X et Y sont deux caractères distincts fournis par un compte rendu validé. « ? » signifie que la lecture manque.",
        documents: [
          {
            label: "Document",
            title: "Matrice de comparaison",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Profil",
                  "Forme",
                  "Indice X",
                  "Indice Y"
                ],
                rows: [
                  [
                    "A",
                    "Ovale",
                    "+",
                    "−"
                  ],
                  [
                    "B",
                    "Ovale",
                    "+",
                    "+"
                  ],
                  [
                    "C",
                    "Allongée",
                    "−",
                    "+"
                  ],
                  [
                    "Inconnu I",
                    "Ovale",
                    "+",
                    "?"
                  ],
                  [
                    "Inconnu II",
                    "Ovale",
                    "+",
                    "+"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Quelles références restent compatibles avec I ? Quelle observation du tableau manque pour les départager ?",
            hint: "Élimine seulement les profils qui contredisent un caractère connu.",
            answer: "A et B restent compatibles. L’indice Y les départage, négatif chez A et positif chez B. La valeur absente chez I ne permet pas de choisir."
          },
          {
            text: "Rédige une conclusion argumentée pour II et précise sa portée.",
            hint: "Compare tous les caractères à chacune des trois références.",
            answer: "II correspond à B pour la forme ovale et les indices X+ et Y+. A diffère pour Y et C diffère par la forme et X. L’attribution vaut dans cette collection de trois références."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "Un caractère discriminant sépare des hypothèses encore possibles.",
      "Une donnée manquante constitue un état distinct d’un résultat négatif.",
      "La conclusion dépend de la qualité des observations et du référentiel."
    ],
    vocabulary: [
      {
        term: "Caractère discriminant",
        definition: "Caractère dont les états permettent de départager des hypothèses."
      },
      {
        term: "Profil",
        definition: "Ensemble de caractères observés pour un objet ou un échantillon."
      },
      {
        term: "Clé dichotomique",
        definition: "Outil d’orientation organisé en alternatives successives à deux branches."
      }
    ],
    exercises: [
      {
        title: "Étudier une discordance",
        statement: "Tous les caractères d’un échantillon correspondent à la référence A sauf un dont le témoin est erroné. Que peux-tu écrire ?",
        answer: "Le caractère en question est ininterprétable dans cette série. Les autres sont compatibles avec A. Il faut conserver cette réserve avant toute attribution définitive."
      },
      {
        title: "Choisir un indice",
        statement: "Deux profils restants ont la même taille et diffèrent quant à X. Le rapport donne seulement leur taille. Quel caractère étudier dans les documents complémentaires ?",
        answer: "Il faut chercher X. Une nouvelle indication de taille identique chez les deux références ne les départagerait pas."
      }
    ],
    quiz: [
      {
        question: "Dans la légende d’un catalogue d’images, « + » signifie présent, « − » absent et « ? » indéterminé. Comment interpréter un « ? » dans une case ?",
        choices: ["Le détail recherché est absent", "Le renseignement manque ou reste incertain", "La description entière est rejetée"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Une absence est une information connue. Le symbole signale ici le manque d’information.", "", "Une ligne peut contenir des renseignements utiles même si une case reste incertaine."],
        explanation: "Une donnée indéterminée ne permet de conclure ni à la présence ni à l’absence du détail. Les autres informations de la fiche restent exploitables.",
      },
      {
        question: "Une description d’objet correspond à deux dessins du catalogue et aucun autre indice ne les départage. Quelle conclusion respecte les éléments disponibles ?",
        choices: ["Conserver les deux possibilités", "Retenir seulement le dessin le plus fréquent", "Écarter les deux dessins comme incompatibles"],
        answer: 0, studyPart: 4, questionType: 'donnees',
        hints: ["", "La fréquence seule ne tranche pas entre deux dessins compatibles avec la description.", "Un résultat ambigu et une incompatibilité sont deux situations différentes."],
        explanation: "Le document permet de retenir deux correspondances possibles. Pour trancher il faudrait une information qui les distingue.",
      },
      {
        question: "Un objet vu sous deux angles présente deux profils. Quelle hypothèse est à considérer ?",
        choices: ["Les deux profils imposent l’existence de deux objets", "L’orientation a modifié le contour visible", "Une des deux descriptions est nécessairement fausse"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Un objet unique peut donner plusieurs silhouettes.", "", "Deux angles différents peuvent donner deux descriptions exactes d’un même objet."],
        explanation: "Une vue de côté et une vue de face peuvent donner deux contours très différents du même objet.",
      },
      {
        question: "Un dessin ne figure dans aucune page consultée. Quelle formulation respecte cette limite ?",
        choices: ["Il est absent des pages consultées", "Il est absent de toutes les collections", "Il constitue une découverte nouvelle"],
        answer: 0, studyPart: 4, questionType: 'donnees',
        hints: ["", "Les pages consultées ne couvrent pas forcément les autres collections.", "Une découverte nouvelle demanderait de confronter cette observation à d’autres sources."],
        explanation: "Une recherche infructueuse est limitée au périmètre effectivement parcouru.",
      },
      {
        question: "Sur 60 images, un logiciel donne une légende pour 45 et laisse les autres sans réponse. Quelle est sa couverture, c’est-à-dire la part des images pour lesquelles il se prononce ?",
        choices: ["15 %", "45 %", "75 %"],
        answer: 2, studyPart: 5, questionType: 'calculs',
        hints: ["15 est le nombre d’images laissées sans réponse.", "45 désigne le nombre de fichiers traités sur les 60 soumis.", ""],
        explanation: "On rapporte le nombre de réponses aux images reçues. 45/60 donne 0,75.",
      },
      {
        question: "Sur 40 légendes proposées pour une collection d’images, 6 sont fausses et toutes les autres sont justes. Quelle est la proportion de légendes justes ?",
        choices: ["15 %", "85 %", "94 %"],
        answer: 1, studyPart: 5, questionType: 'calculs',
        hints: ["6 sur 40 donne la proportion de légendes fausses.", "", "On retire six légendes à l’effectif total de 40 avant de calculer le pourcentage."],
        explanation: "34 réponses correctes sur 40 donnent 0,85. Les 15 % restants correspondent aux erreurs.",
      },
      {
        question: "Un rapport annonce exactement 100 % de réponses justes parmi les propositions faites par un logiciel. Quelle information manque pour juger sa couverture ?",
        choices: ["Le nombre de cas laissés sans réponse", "Le nombre d’erreurs parmi ces propositions", "Le pourcentage de bonnes réponses parmi ces propositions"],
        answer: 0, studyPart: 5, questionType: 'donnees',
        hints: ["", "Si le taux annoncé est exact, il indique déjà que toutes les propositions ont été validées.", "Ce pourcentage est précisément la valeur de 100 % déjà annoncée."],
        explanation: "Une seule proposition juste et de nombreuses abstentions peuvent donner un tel pourcentage.",
      },
      {
        question: "Comment repérer si un score global masque des erreurs sur les dessins rares ?",
        choices: ["Arrondir davantage le score", "Enlever les dessins rares du bilan", "Examiner les résultats par catégorie"],
        answer: 2, studyPart: 5, questionType: 'demarche',
        hints: ["L’arrondi fait perdre de l’information.", "Exclure les dessins rares rendrait leurs erreurs invisibles.", ""],
        explanation: "Une catégorie peu représentée peut avoir peu de poids dans le score global malgré de nombreuses erreurs en proportion.",
      },
    ],
    sources: [
      {
        title: "Programme de Terminale STL · T3",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=24"
      }
    ]
  }
}, unit);
