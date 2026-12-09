export default {
  version: 2,
  id: "t5-solutions-biologie-moleculaire",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Une fiche demande 0,020 mL et un écran affiche 20 µL. Est-ce le même volume ?",
    text: "Les deux valeurs sont égales. À l’échelle des microvolumes, un changement d’unité ou une étiquette ambiguë peut suffire à rendre le résultat inexploitable."
  },
  objectives: [
    "Convertir des mL en µL et exploiter un facteur de dilution.",
    "Vérifier la compatibilité d’un volume avec la plage d’un instrument.",
    "Identifier les informations de traçabilité d’une solution."
  ],
  prerequisites: ["Lire une concentration en g/L.","Utiliser un rapport de proportionnalité."],
  program: ["T5 aborde les calculs de microvolumes ainsi que l’identification, l’étiquetage et la conservation des solutions."],
  course: {
    parts: [
      {
        title: "Choisir l’unité et l’instrument",
        blocks: [
          {
            type: "p",
            text: "Un millilitre contient 1 000 microlitres. Pour comparer une valeur à une plage de mesure, exprime les deux dans la même unité. Le nombre de chiffres d’un afficheur ne donne pas à lui seul l’incertitude de l’instrument."
          },
          {
            type: "p",
            text: "Deux instruments à volume variable ont des plages et des spécifications distinctes. Un volume doit se trouver dans la plage déclarée. Si deux instruments conviennent, leurs spécifications au voisinage du volume visé permettent de les comparer."
          }
        ]
      },
      {
        title: "Vérifier un calcul de solution",
        blocks: [
          {
            type: "p",
            text: "Pour une dilution sans perte du soluté, la quantité prélevée se retrouve dans le volume final. Avec des concentrations exprimées sur la même base, la relation est C₁ × V₁ = C₂ × V₂. Le volume final inclut le volume de solution initiale apporté."
          },
          {
            type: "example",
            title: "Un colorant alimentaire",
            text: "Pour obtenir 500 µL à 0,20 g/L à partir d’un colorant à 2,0 g/L, le facteur vaut 10. Le volume de solution initiale correspondant est 500/10 = 50 µL. Dans ce modèle de volumes additifs, il reste 450 µL de diluant pour atteindre le volume final."
          }
        ]
      },
      {
        title: "Assurer la traçabilité",
        blocks: [
          {
            type: "p",
            text: "Une étiquette utile associe le nom complet du produit, sa concentration avec son unité et un identifiant permettant de retrouver le lot, la date de préparation et le responsable. Les conditions de stockage et la durée d’utilisation sont vérifiées dans la documentation propre au produit."
          },
          {
            type: "p",
            text: "Un tampon limite la variation de pH lors d’un apport modéré d’acide ou de base. La concentration d’un constituant et le pH sont deux informations distinctes. Une mention comme « solution 10 » ne permet de retrouver ni la grandeur ni l’unité."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Vérifier une fiche de préparation de colorant",
        context: "Une classe compare deux fiches destinées à préparer 1,00 mL de colorant alimentaire à 0,40 g/L à partir d’une solution à 4,0 g/L. On suppose les volumes additifs.",
        documents: [
          {
            label: "Document",
            title: "Deux propositions de fiche",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Fiche",
                  "Volume de solution mère",
                  "Volume de diluant",
                  "Étiquette proposée"
                ],
                rows: [
                  [
                    "A",
                    "100 µL",
                    "900 µL",
                    "Colorant bleu · 0,40 g/L · lot B7 · lien vers le registre"
                  ],
                  [
                    "B",
                    "100 µL",
                    "1 000 µL",
                    "Bleu 0,40"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Quelle fiche donne la concentration demandée ? Justifie avec les volumes.",
            hint: "Calcule le volume final de chaque proposition.",
            answer: "A : le volume final est de 1 000 µL et la dilution est au dixième. La concentration vaut 4,0 × 100/1 000 = 0,40 g/L. B atteint 1 100 µL et environ 0,36 g/L."
          },
          {
            text: "Le volume de solution mère est-il accessible aux instruments 2–20 µL et 20–200 µL en un seul prélèvement ?",
            hint: "Compare 100 µL aux bornes des plages.",
            answer: "Seul l’instrument 20–200 µL accepte 100 µL en un prélèvement. Il faut ensuite respecter ses spécifications."
          },
          {
            text: "Quel manque de l’étiquette B empêche même de savoir comment interpréter 0,40 ?",
            hint: "Cherche ce que mesure ce nombre.",
            answer: "L’unité est absente. Il manque aussi un identifiant permettant de retrouver la préparation."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "1 mL = 1 000 µL.",
      "La dilution conserve la quantité de soluté prélevée.",
      "La concentration et son unité figurent ensemble sur une fiche et une étiquette."
    ],
    vocabulary: [
      {
        term: "Microvolume",
        definition: "Volume de l’ordre du microlitre dans le contexte du laboratoire."
      },
      {
        term: "Solution mère",
        definition: "Solution initiale utilisée pour préparer une solution moins concentrée."
      },
      {
        term: "Traçabilité",
        definition: "Possibilité de retrouver l’identité et l’historique d’une préparation ou d’une mesure."
      }
    ],
    exercises: [
      {
        title: "Changer d’échelle",
        statement: "Convertis 0,075 mL en µL, puis 8 µL en mL.",
        answer: "0,075 × 1 000 = 75 µL. 8/1 000 = 0,008 mL."
      },
      {
        title: "Trouver une erreur",
        statement: "Une fiche propose 20 µL d’une solution à 5 g/L et un volume final de 200 µL. L’étiquette annonce 2,5 g/L. Quelle valeur faut-il retenir ?",
        answer: "La dilution est d’un facteur 10. La concentration calculée vaut 0,50 g/L. Avant toute utilisation, la discordance doit être levée et tracée."
      }
    ],
    quiz: [
      {
        question: "Laquelle des quantités vaut 0,20 mL ?",
        choices: [
          "20 µL",
          "2 µL",
          "200 µL"
        ],
        answer: 2,
        explanation: "On multiplie la valeur en mL par 1 000."
      },
      {
        question: "Pour un volume final de 500 µL dont 50 µL de solution mère, le facteur de dilution vaut…",
        choices: [
          "10",
          "9",
          "0,1"
        ],
        answer: 0,
        explanation: "Le facteur de dilution se calcule par volume final / volume de solution mère : 500/50 = 10."
      }
    ],
    sources: [
      {
        title: "Programme de Terminale STL · T5",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=26"
      }
    ]
  }
};
