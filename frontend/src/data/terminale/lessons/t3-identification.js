export default {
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
        question: "Dans une matrice, « ? » signifie…",
        choices: [
          "Caractère nécessairement absent",
          "Donnée inconnue ou illisible",
          "Profil rejeté"
        ],
        answer: 1,
        explanation: "Une donnée manquante ne permet d’écarter aucune hypothèse à elle seule."
      },
      {
        question: "Un profil correspond à deux références. La conclusion rigoureuse est…",
        choices: [
          "Garder les deux hypothèses",
          "Choisir la première par ordre alphabétique",
          "Faire la moyenne des deux noms"
        ],
        answer: 0,
        explanation: "Un caractère discriminant supplémentaire est nécessaire."
      }
    ],
    sources: [
      {
        title: "Programme de Terminale STL · T3",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=24"
      }
    ]
  }
};
