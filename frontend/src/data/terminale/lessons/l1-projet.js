export default {
  version: 2,
  id: "l1-projet",
  duration: "35 à 45 min",
  hook: {
    question: "Un emballage opaque protège-t-il la couleur d’un jus de fruit pendant sa présentation en vitrine ?",
    text: "La cantine vous demande un avis sur deux emballages. Une proposition de projet doit préciser ce que vous comparerez, ce que vous mesurerez et sur quelles preuves vous appuierez votre recommandation.",
  },
  objectives: [
    "Transformer une demande en question testable.",
    "Repérer un facteur de confusion dans un projet.",
    "Soutenir une conclusion par une différence chiffrée et une limite.",
  ],
  prerequisites: ["Distinguer observation et hypothèse.", "Calculer une moyenne et une différence de proportions."],
  program: [
    "L1 développe la démarche de recherche et de projet, la coopération, l’analyse critique et la communication des résultats.",
  ],
  course: {
    parts: [
      {
        title: "Du besoin au critère de décision",
        blocks: [
          {
            type: "p",
            text: "Un besoin est une demande générale. La **problématique** la transforme en question précise. Une **hypothèse** propose une explication dont on peut déduire une prédiction observable. L’indicateur et le critère de décision sont fixés avant de connaître le résultat.",
          },
          {
            type: "example",
            title: "Rendre une question testable",
            text: "Pour une même durée, à température et lot de jus identiques, la fraction de couleur restante dépend-elle de l’opacité de l’emballage ? L’équipe prévoit de comparer le signal final au signal initial dans chaque condition.",
          },
          {
            type: "p",
            text: "Un témoin permet d’attribuer du sens à la comparaison. Des répétitions sur des échantillons indépendants permettent d’apprécier la variabilité. Trois lectures successives du même échantillon ne représentent qu’un seul échantillon pour étudier un effet d’emballage.",
          },
        ],
      },
      {
        title: "Organiser le projet et défendre la conclusion",
        blocks: [
          {
            type: "table",
            head: ["Trace du projet", "Information qui la rend utile"],
            rows: [
              ["Cahier de bord", "Date, identifiant du lot, responsable, évolution de la question et justification."],
              ["Table de données", "Valeurs brutes conservées, unités et conditions comparées."],
              ["Synthèse pour le commanditaire", "Résultat quantifié, domaine d’application et décision rendue possible."],
            ],
          },
          {
            type: "p",
            text: "Le groupe répartit collecte documentaire, lecture des mesures et vérification. Il prévoit un point de confrontation avant l’exposé. Si plusieurs paramètres ont changé ensemble, une différence mesurée ne suffit pas à isoler l’effet de l’un d’eux.",
          },
          {
            type: "example",
            title: "Un écart en points",
            text: "Une rétention de 80 % contre 65 % représente un écart de 15 points de pourcentage. Le gain relatif par rapport à 65 % est différent et doit préciser sa base de calcul.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Préparer la réponse à la cantine",
        duration: "15 à 20 min",
        context: "Le projet compare à durée fixée deux emballages sur un même lot de jus. Le critère convenu est de conserver en moyenne au moins 80 % du signal de couleur initial. Chaque valeur provient d’un flacon distinct.",
        documents: [
          {
            label: "Document 1",
            title: "Rétention de la couleur du lot étudié",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: ["Emballage", "Flacon 1", "Flacon 2", "Flacon 3", "Température suivie"],
                rows: [["Opaque", "86 %", "88 %", "90 %", "20 °C"], ["Transparent", "68 %", "70 %", "72 %", "20 °C"]],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Quel indicateur décide de la réponse ? Calcule-le pour chaque emballage.",
            hint: "Additionne les trois rétentions puis divise par trois.",
            answer: "Opaque : (86 + 88 + 90)/3 = 88 %. Transparent : (68 + 70 + 72)/3 = 70 %. Le critère annoncé porte sur ces moyennes.",
          },
          {
            text: "En trois phrases, recommande un emballage, cite un écart et donne une limite.",
            hint: "Utilise « points de pourcentage » et précise le périmètre.",
            answer: "L’emballage opaque satisfait le seuil de 80 % avec 88 % de rétention moyenne. L’écart observé est de 18 points en sa faveur. Le résultat concerne ce lot, cette durée et cette température.",
          },
          {
            text: "Un deuxième groupe compare l’emballage opaque à 10 °C à l’autre à 25 °C. Quelle difficulté faut-il noter ?",
            hint: "Compte les paramètres qui diffèrent entre ses deux groupes.",
            answer: "L’emballage et la température varient simultanément. Un éventuel écart ne peut être attribué au seul emballage avec cette comparaison.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "Une question testable précise les conditions et une grandeur mesurable.",
      "Une conclusion relie le critère défini en amont aux résultats et indique sa portée.",
    ],
    vocabulary: [
      {
        term: "Facteur de confusion",
        definition: "Facteur variant avec celui que l’on étudie et pouvant expliquer tout ou partie de l’écart.",
      },
      {
        term: "Critère de décision",
        definition: "Règle explicite qui permet d’interpréter un résultat selon l’objectif du projet.",
      },
    ],
    exercises: [
      {
        title: "Une demande trop large",
        statement: "Un groupe écrit « étudier les jus ». Formule une question exploitable et propose une variable mesurée.",
        answer: "Exemple : le signal de couleur restant après une durée donnée diffère-t-il entre deux emballages pour un même lot et à température identique ? La réponse s’appuie sur la fraction du signal initial conservée.",
      },
      {
        title: "Un message pour le jury",
        statement: "Trois mesures d’un seul lot satisfont la cible. Reformule « notre solution fonctionne pour tous les jus » et indique quelle donnée manque.",
        answer: "La cible est atteinte dans les conditions étudiées pour ce lot. Pour généraliser à d’autres jus, il faudrait des observations sur d’autres lots ou formulations appropriés à la question.",
      },
    ],
    quiz: [
      {
        question: "Quand fixer le critère de décision ?",
        choices: ["Après avoir choisi la conclusion", "Avant d’examiner les résultats", "Uniquement à l’oral"],
        answer: 1,
        explanation: "Un critère défini avant l’observation limite le risque de l’ajuster pour favoriser un résultat.",
      },
      {
        question: "80 % contre 65 % représente quel écart absolu ?",
        choices: ["15 points de pourcentage", "15 g/L", "145 %"],
        answer: 0,
        explanation: "On soustrait deux proportions exprimées en pourcentage.",
      },
      {
        question: "Quel document permet de comprendre un changement de méthode ?",
        choices: ["Le nom du lycée", "Une illustration de couverture", "Le cahier de bord daté et argumenté"],
        answer: 2,
        explanation: "Le cahier de bord garde la trace des choix et de leurs raisons.",
      },
    ],
    selfCheck: [
      "Je sais transformer une demande en question testable.",
      "Je sais repérer un facteur de confusion dans un projet.",
      "Je sais soutenir une conclusion par une différence chiffrée et une limite.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
};
