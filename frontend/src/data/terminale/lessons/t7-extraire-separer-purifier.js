export default {
  version: 2,
  id: "t7-extraire-separer-purifier",
  duration: "35 à 45 min",
  hook: {
    question: "Un extrait perd de l’activité totale au cours de sa purification. Le travail a-t-il échoué ?",
    text: "Une équipe étudie l’activité d’une enzyme du radis. Les autres protéines de l’extrait brouillent sa caractérisation. Chaque fraction doit être évaluée à la fois sur sa richesse en enzyme active et sur la quantité récupérée.",
  },
  objectives: [
    "Relier une séparation à une propriété physique ou chimique.",
    "Calculer un rendement d’activité et un facteur de purification.",
    "Expliquer un compromis à partir de résultats chiffrés.",
  ],
  prerequisites: ["Calculer un rapport et un pourcentage.", "Distinguer activité enzymatique et masse de protéines."],
  program: ["T7 relie les propriétés des constituants aux méthodes de séparation et à l’évaluation d’une purification."],
  course: {
    parts: [
      {
        title: "Suivre le constituant d’intérêt",
        blocks: [
          {
            type: "p",
            text: "Un extrait de tissu végétal contient des protéines, des pigments et des débris. L’extraction rend un constituant accessible à l’analyse. Une séparation répartit ensuite les constituants en fractions. La purification cherche à enrichir une fraction en constituant d’intérêt.",
          },
          {
            type: "table",
            head: ["Méthode", "Propriété qui fonde la séparation"],
            rows: [
              ["Centrifugation", "Les particules sédimentent différemment selon leur taille, leur forme et leur densité."],
              ["Chromatographie d’exclusion", "Les molécules explorent différemment les pores d’un support selon leur taille."],
              [
                "Électrophorèse",
                "Un champ électrique entraîne des différences de migration selon la charge et les conditions du support.",
              ],
            ],
          },
          {
            type: "example",
            title: "Une seule bande visible",
            text: "Un profil simplifié après séparation suggère un enrichissement. Deux protéines différentes peuvent migrer ensemble, et certaines sont peu visibles. Une bande isolée ne prouve donc pas une pureté absolue.",
          },
        ],
      },
      {
        title: "Mettre la récupération en regard de l’enrichissement",
        blocks: [
          {
            type: "p",
            text: "L’**activité spécifique** est le rapport entre activité totale en unités (U) et masse totale de protéines (mg). Elle peut augmenter quand des protéines étrangères à l’activité recherchée sont éliminées. Les activités comparées doivent être mesurées dans des conditions identiques.",
          },
          {
            type: "example",
            title: "Un premier bilan",
            text: "L’extrait porte 100 U dans 20 mg, soit 5 U/mg. Une fraction porte 75 U dans 5 mg, soit 15 U/mg. Le facteur de purification est 15 ÷ 5 = 3. Le rendement d’activité vaut 75 ÷ 100 × 100 = 75 %.",
          },
          {
            type: "retenir",
            title: "Deux indicateurs",
            text: "La fraction qui conserve le plus d’unités d’activité peut être moins enrichie que celle qui offre le plus d’unités par milligramme de protéines.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Choisir une fraction d’enzyme de radis",
        duration: "15 à 20 min",
        context: "Deux fractions candidates proviennent de deux essais séparés conduits sur des extraits de départ identiques. L’activité est exprimée en unités mesurées dans les mêmes conditions.",
        documents: [
          {
            label: "Document 1",
            title: "Bilans après séparation",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: ["Préparation", "Activité totale (U)", "Protéines totales (mg)"],
                rows: [["Extrait de départ", "240", "60"], ["Fraction A", "180", "15"], ["Fraction B", "120", "5"]],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Calcule l’activité spécifique des trois préparations.",
            hint: "Divise chaque activité totale par la masse protéique correspondante.",
            answer: "Extrait 240 ÷ 60 = 4 U/mg. A donne 12 U/mg et B donne 24 U/mg.",
          },
          {
            text: "Établis pour A et B le facteur de purification et le rendement d’activité.",
            hint: "Compare chaque fraction au même extrait de départ.",
            answer: "A est enrichie 12 ÷ 4 = 3 fois, avec 180 ÷ 240 = 75 % de rendement. B est enrichie 24 ÷ 4 = 6 fois, avec 50 % de rendement.",
          },
          {
            text: "L’équipe doit disposer d’au moins 150 U et souhaite la fraction la plus enrichie compatible avec cette contrainte. Laquelle choisis-tu ?",
            hint: "Commence par le critère éliminatoire.",
            answer: "Seule A satisfait les 150 U demandées avec 180 U et un enrichissement d’un facteur 3. B est davantage enrichie mais ses 120 U sont insuffisantes.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "L’activité spécifique relie l’activité suivie à la masse totale de protéines.",
      "Le rendement indique la part de l’activité initiale retrouvée dans la fraction étudiée.",
    ],
    vocabulary: [
      { term: "Fraction", definition: "Portion recueillie à l’issue d’une séparation." },
      {
        term: "Facteur de purification",
        definition: "Rapport entre l’activité spécifique de la fraction et celle de l’extrait initial.",
      },
    ],
    exercises: [
      {
        title: "Comparer deux lots",
        statement: "Le lot X contient 60 U dans 4 mg, le lot Y 48 U dans 2 mg. Lequel est le plus riche en activité par unité de masse ?",
        answer: "X fournit 15 U/mg et Y 24 U/mg. Y est plus riche par milligramme alors que X renferme davantage d’activité totale.",
      },
      {
        title: "Revenir à la valeur de départ",
        statement: "Une fraction finale contient 90 U avec un rendement d’activité de 60 %. Retrouve l’activité initiale.",
        answer: "90 U = 0,60 × activité initiale. L’activité de départ est donc 150 U.",
      },
    ],
    quiz: [
      {
        question: "Que mesure le rendement d’activité ?",
        choices: ["La masse totale de protéines", "La part de l’activité initiale retrouvée", "La taille de l’enzyme"],
        answer: 1,
        explanation: "On divise l’activité récupérée par l’activité initiale et on exprime le rapport en pourcentage.",
      },
      {
        question: "Un facteur de purification de 5 correspond à…",
        choices: [
          "Une activité spécifique multipliée par cinq",
          "Une perte de 5 %",
          "Une quantité de protéines multipliée par cinq",
        ],
        answer: 0,
        explanation: "Ce facteur compare deux activités spécifiques exprimées dans les mêmes unités.",
      },
      {
        question: "Quelle propriété intervient en chromatographie d’exclusion ?",
        choices: ["Le nom de l’enzyme", "La couleur du tube", "La taille des molécules"],
        answer: 2,
        explanation: "La taille détermine en partie l’accès aux pores du support.",
      },
    ],
    selfCheck: [
      "Je sais relier une séparation à une propriété physique ou chimique.",
      "Je sais calculer un rendement d’activité et un facteur de purification.",
      "Je sais expliquer un compromis à partir de résultats chiffrés.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
};
