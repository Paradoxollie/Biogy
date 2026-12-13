import { extendLesson } from '../extendLesson';
import unit from '../cases/t5-solutions-biologie-moleculaire.js';
export default extendLesson({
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
        question: "Un document donne une capacité de 0,20 mL. Quelle écriture désigne le même volume ?",
        choices: ["20 µL", "2 µL", "200 µL"],
        answer: 2, studyPart: 1, questionType: 'calculs',
        hints: ["20 µL correspondent à deux centièmes de millilitre.", "2 µL correspondent à deux millièmes de millilitre.", ""],
        explanation: "Un millilitre contient 1 000 microlitres. On obtient 0,20 × 1 000 = 200 µL.",
      },
      {
        question: "Quel rapport entre les unités litre et microlitre découle du préfixe « micro » ?",
        choices: ["1 L = 1 000 000 µL", "1 L = 100 000 µL", "1 L = 1 000 µL"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "Un litre contient mille millilitres et chaque millilitre contient mille microlitres.", "1 000 microlitres représentent un millilitre. Un litre est mille fois plus grand."],
        explanation: "Le préfixe micro exprime un millionième de l’unité. Un litre correspond donc à un million de microlitres.",
      },
      {
        question: "Quelle unité convient à une concentration en masse ?",
        choices: ["mg·L⁻¹", "mg·L", "L·mg⁻¹"],
        answer: 0, studyPart: 4, questionType: 'notions',
        hints: ["", "Le produit d’une masse et d’un volume se distingue du quotient par l’exposant du litre.", "Le litre figure ici au numérateur. Cette unité décrit le rapport inverse."],
        explanation: "Une masse est divisée par un volume. L’exposant −1 signifie ici « par litre ».",
      },
      {
        question: "Quelle écriture correspond à 0,045 g/L ?",
        choices: ["4,5 mg/L", "45 mg/L", "450 mg/L"],
        answer: 1, studyPart: 5, questionType: 'calculs',
        hints: ["4,5 mg équivalent à 0,0045 g. Il manque un facteur dix.", "", "450 mg correspondent à 0,45 g. Vérifie la position de la virgule."],
        explanation: "On multiplie la valeur en grammes par 1 000. Le volume de référence reste le litre.",
      },
      {
        question: "L’étiquette d’une boisson homogène indique 7 mg de calcium pour 100 mL. Quelle est la concentration en calcium ?",
        choices: ["0,7 mg/L", "7 mg/L", "70 mg/L"],
        answer: 2, studyPart: 5, questionType: 'calculs',
        hints: ["Le volume de référence augmente. Pour une même boisson, la masse correspondante augmente aussi.", "Les 7 mg sont indiqués pour un dixième de litre seulement.", ""],
        explanation: "Un litre représente dix fois le volume de référence. La masse correspondante est dix fois plus grande.",
      },
      {
        question: "Une bouteille contient 0,75 L de boisson à 80 mg de calcium par litre. Quelle masse de calcium contient-elle ?",
        choices: ["60 mg", "80 mg", "106,7 mg"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "80 mg seraient contenus dans un litre entier.", "Le quotient par 0,75 donnerait une masse supérieure à celle contenue dans un litre."],
        explanation: "La multiplication 80 mg/L × 0,75 L donne 60 mg. Le résultat est inférieur à 80 mg puisque le volume est inférieur à un litre.",
      },
      {
        question: "Quelle information permet de passer de g/L à mol/L pour un constituant donné ?",
        choices: ["La masse de la bouteille", "La masse molaire du constituant", "La contenance du verre"],
        answer: 1, studyPart: 4, questionType: 'notions',
        hints: ["L’emballage est étranger à la quantité de matière dissoute.", "", "Les deux concentrations utilisent déjà le litre au dénominateur."],
        explanation: "Diviser une concentration en g/L par une masse molaire en g/mol donne une concentration en mol/L.",
      },
      {
        question: "Deux bouteilles du même produit homogène contiennent 0,5 L et 1 L. Quelle propriété du liquide est commune aux deux bouteilles ?",
        choices: ["La masse totale de la bouteille pleine", "La masse totale de chaque constituant", "La concentration de chaque constituant"],
        answer: 2, studyPart: 4, questionType: 'notions',
        hints: ["La masse totale dépend également de la quantité de produit et de l’emballage.", "Plus de produit de même composition signifie aussi plus de chaque constituant.", ""],
        explanation: "Changer la portion d’un même mélange homogène conserve sa composition. Les masses dépendent de la portion.",
      },
    ],
    sources: [
      {
        title: "Programme de Terminale STL · T5",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=26"
      }
    ]
  }
}, unit);
