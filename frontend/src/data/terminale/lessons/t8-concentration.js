import chart from '../../../assets/courses/terminale/gamme-glucose.webp';

export default {
  version: 2,
  id: "t8-concentration",
  duration: "35 à 45 min",
  hook: {
    question: "Un jus dilué donne une absorbance de 0,35. Quelle teneur en glucose figure dans le compte rendu du jus initial ?",
    text: "Le lecteur mesure de la lumière. Pour passer de son signal à une concentration dans l’aliment, il faut une gamme de référence et la trace de la dilution.",
  },
  objectives: [
    "Lire une concentration par interpolation sur une gamme.",
    "Retrouver la concentration du produit avant dilution.",
    "Distinguer dosage d’un substrat, d’une activité et dosage immunologique.",
  ],
  prerequisites: [
    "Relier concentration, volume et quantité de matière.",
    "Reconnaître les axes d’un graphique et un facteur de dilution.",
  ],
  program: [
    "T8 aborde le dosage d’un substrat en point final, le dosage d’une activité enzymatique et la quantification par reconnaissance antigène-anticorps.",
  ],
  course: {
    parts: [
      {
        title: "Du signal à la concentration",
        blocks: [
          {
            type: "p",
            text: "Un étalon contient une concentration connue. Une série d’étalons permet d’associer absorbance et concentration dans un domaine déterminé. Le point à concentration nulle révèle un éventuel signal de fond. La relation indiquée précise si ce fond est déjà pris en compte.",
          },
          {
            type: "example",
            title: "Une droite qui ne passe pas par zéro",
            text: "Si A = 0,40 × C + 0,02 avec C en g/L, un signal de 0,22 correspond à C = (0,22 − 0,02) ÷ 0,40 = 0,50 g/L. Soustraire une seconde fois le fond fausserait le résultat.",
          },
          {
            type: "p",
            text: "Pour une dilution de facteur F, C initiale = F × C diluée. Avant de calculer, vérifie que le signal de l’échantillon dilué tombe entre ceux des étalons extrêmes.",
          },
        ],
      },
      {
        title: "Trois dosages, trois lectures",
        blocks: [
          {
            type: "table",
            head: ["Question posée", "Lecture utilisée"],
            rows: [
              [
                "Combien de substrat était présent ?",
                "Dans un dosage enzymatique en point final, la quantité de produit formé à la fin de la réaction est reliée à la quantité initiale de substrat par la stœchiométrie.",
              ],
              [
                "L’échantillon contient-il beaucoup d’enzyme active ?",
                "Pendant la phase linéaire initiale, la vitesse de formation du produit renseigne sur l’activité enzymatique, à conditions de mesure fixées.",
              ],
              [
                "Quelle quantité de protéine spécifique est présente ?",
                "Dans un immunodosage, la reconnaissance par un anticorps fournit un signal comparé à la gamme propre au test.",
              ],
            ],
          },
          {
            type: "example",
            title: "Relier vitesse et activité",
            text: "Une préparation transforme 0,60 µmol en 2,0 min pendant la phase linéaire, soit 0,30 µmol/min ou 0,30 U. Si cette activité provient de 0,10 mL d’extrait, sa concentration d’activité est 3,0 U/mL.",
          },
          {
            type: "note",
            title: "Le sens de variation dépend du test",
            text: "Dans certains immunodosages compétitifs, la réponse diminue lorsque la concentration augmente. Lis toujours la gamme de la méthode utilisée.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Interpréter la gamme d’un dosage de glucose",
        duration: "15 à 20 min",
        context: "Un jus de fruit a été dilué d’un facteur 20. Le dosage en point final a donné une absorbance de 0,35 sur le jus dilué. La droite validée pour cet exercice est A = 0,60 × C + 0,05 avec C en g/L.",
        documents: [
          {
            label: "Document 1",
            title: "Étalons de glucose",
            source: "Données pédagogiques simulées",
            text: "L’absorbance est sans unité. Le graphique reprend les mêmes points que le tableau.",
            blocks: [
              {
                type: "table",
                head: ["Glucose (g/L)", "Absorbance"],
                rows: [["0,00", "0,05"], ["0,25", "0,20"], ["0,50", "0,35"], ["0,75", "0,50"], ["1,00", "0,65"]],
              },
            ],
            image: { src: chart, alt: "Cinq étalons alignés, de 0 g/L pour une absorbance de 0,05 à 1 g/L pour 0,65. Le signal 0,35 correspond à 0,50 g/L.", kind: 'schema', width: 1080, height: 630 },
            caption: "Lire d’abord le signal sur l’axe vertical, puis la concentration correspondante sur l’axe horizontal.",
          },
        ],
        questions: [
          {
            text: "Quel point permet de lire la concentration du jus dilué ?",
            hint: "Cherche l’ordonnée 0,35.",
            answer: "Le troisième étalon a une absorbance de 0,35 pour 0,50 g/L. Le jus dilué présente donc une concentration de 0,50 g/L en glucose.",
          },
          {
            text: "Retrouve la concentration dans le jus initial et vérifie le sens de ta correction.",
            hint: "Le jus initial est plus concentré que le jus dilué.",
            answer: "0,50 × 20 = 10 g/L de glucose dans le jus initial. La dilution a bien diminué la concentration mesurée.",
          },
          {
            text: "Un second jus dilué donne 0,80. Peux-tu publier la concentration obtenue en prolongeant la droite ?",
            hint: "Repère le signal de l’étalon le plus concentré.",
            answer: "0,80 dépasse 0,65. L’inconnu est hors du domaine validé et ce résultat ne permet pas de publier une concentration fiable.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "L’étalonnage établit la relation entre signal et concentration dans une plage validée.",
      "La valeur lue correspond à l’échantillon effectivement mesuré. Le facteur de dilution permet de remonter au produit initial.",
    ],
    vocabulary: [
      {
        term: "Interpolation",
        definition: "Estimation entre des points de référence qui encadrent la valeur recherchée.",
      },
      {
        term: "Unité d’activité U",
        definition: "Activité catalysant la transformation d’une micromole de substrat par minute dans des conditions précisées.",
      },
    ],
    exercises: [
      {
        title: "Une autre dilution",
        statement: "Une droite A = 0,50 × C + 0,10 (C en g/L) est valide de 0 à 2,0 g/L. Un sirop dilué 8 fois donne A = 0,60. Calcule sa concentration initiale.",
        answer: "C diluée = (0,60 − 0,10) ÷ 0,50 = 1,0 g/L, dans la gamme. C initiale = 8 × 1,0 = 8,0 g/L.",
      },
      {
        title: "Une pente et des unités",
        statement: "Un échantillon de 0,20 mL produit 0,90 µmol en 3,0 min pendant la phase linéaire. Calcule l’activité et la concentration d’activité.",
        answer: "Activité = 0,90 ÷ 3,0 = 0,30 U. Concentration d’activité = 0,30 ÷ 0,20 = 1,5 U/mL.",
      },
    ],
    quiz: [
      {
        question: "Que représente l’ordonnée à l’origine du modèle de l’activité ?",
        choices: ["Le facteur de dilution", "Le signal attendu pour C = 0", "La concentration maximale"],
        answer: 1,
        explanation: "Pour C = 0, le modèle conserve l’absorbance de fond de 0,05.",
      },
      {
        question: "Quel document utilise-t-on pour un dosage en point final ?",
        choices: ["Un signal final accompagné d’une relation de dosage", "La couleur du bouchon", "La seule durée de l’analyse"],
        answer: 0,
        explanation: "La quantité de produit formé ou le signal final doit pouvoir être relié à la quantité de substrat recherchée.",
      },
      {
        question: "Un résultat en U/mL désigne…",
        choices: ["Une masse par volume", "Un volume de substrat", "Une activité catalytique par volume"],
        answer: 2,
        explanation: "Chaque unité exprime une vitesse de transformation dans des conditions spécifiées.",
      },
    ],
    selfCheck: [
      "Je sais lire une concentration par interpolation sur une gamme.",
      "Je sais retrouver la concentration du produit avant dilution.",
      "Je sais distinguer dosage d’un substrat, d’une activité et dosage immunologique.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
};
