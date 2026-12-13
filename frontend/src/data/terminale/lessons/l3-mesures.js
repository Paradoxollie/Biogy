import { extendLesson } from '../extendLesson';
import unit from '../cases/l3-mesures.js';
import chart from '../../../assets/courses/terminale/controle-balances.webp';

export default extendLesson({
  version: 2,
  id: "l3-mesures",
  duration: "35 à 45 min",
  hook: {
    question: "Trois pesées presque identiques peuvent-elles toutes donner une mauvaise estimation ?",
    text: "Deux balances sont contrôlées avec une masse de référence. Sur l’une, les mesures se regroupent très bien. Sur l’autre, elles s’écartent davantage. Pour les comparer, il faut regarder où se trouve la référence.",
  },
  objectives: [
    "Distinguer fidélité et justesse à partir de mesures répétées.",
    "Appliquer un critère d’acceptation fourni.",
    "Communiquer un résultat avec son unité et son incertitude.",
  ],
  prerequisites: ["Calculer une moyenne et convertir des unités de masse."],
  program: ["L3 relie modèle de mesure, justesse, fidélité, acceptabilité des mesures et communication d’un résultat."],
  course: {
    parts: [
      {
        title: "Du modèle de mesure au contrôle",
        blocks: [
          {
            type: "p",
            text: "Un modèle relie les grandeurs d’entrée à la grandeur recherchée. Par exemple, pour une pesée par différence : masse de produit = masse du récipient plein − masse du récipient vide. Les deux valeurs sont des mesures, et chacune contribue à l’incertitude finale.",
          },
          {
            type: "p",
            text: "La **fidélité** décrit l’accord entre des mesures répétées. La **justesse** décrit l’accord entre la moyenne que l’on obtiendrait sur de nombreuses mesures et une valeur de référence. Avec une série courte, on peut estimer un écart et repérer un biais possible.",
          },
          {
            type: "example",
            title: "Une dispersion faible n’exclut pas un décalage",
            text: "Pour une référence à 2,00 g, des lectures de 2,09, 2,10 et 2,11 g sont resserrées. Leur moyenne de 2,10 g présente pourtant un écart de +0,10 g à la référence.",
          },
        ],
      },
      {
        title: "Une décision dépend de sa règle",
        blocks: [
          {
            type: "p",
            text: "Un laboratoire précise la grandeur du contrôle et les limites d’acceptation. Il peut, par exemple, comparer la moyenne d’une série à une valeur assignée. Une limite fixée pour la moyenne ne doit pas être appliquée à une autre grandeur sans justification.",
          },
          {
            type: "example",
            title: "Exprimer le résultat",
            text: "Dans un dossier où l’**incertitude élargie** fournie est U = 0,04 g, une estimation de 5,126 g s’écrit (5,13 ± 0,04) g après arrondi au même rang décimal. Les informations disponibles sur le **facteur d’élargissement** accompagnent le compte rendu.",
          },
          {
            type: "p",
            text: "Un intervalle de spécification décrit ce qui est accepté pour un produit. Une incertitude décrit la qualité de connaissance associée au résultat mesuré. Comparer les deux demande une règle de décision explicitée.",
          },
          { type: 'explore', model: 'interval', title: 'Appliquer une règle de décision', instruction: 'La longueur acceptée va de 19,80 à 20,20 mm, bornes incluses. Ici, tout l’intervalle de mesure doit être inclus dans cette plage. Essaie de conserver la même valeur mesurée en faisant varier l’incertitude élargie.' },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Contrôler deux balances",
        duration: "15 à 20 min",
        context: "Une masse de référence est assignée à 10,00 g. Pour cet exercice, la règle de contrôle accepte une série si la valeur absolue de l’écart entre sa moyenne et la référence est au plus 0,05 g. L’incertitude de la référence est négligée dans cette règle simplifiée.",
        documents: [
          {
            label: "Document 1",
            title: "Cinq indications pour chaque balance",
            source: "Données pédagogiques simulées",
            text: "La ligne horizontale indique la référence. Les points représentent les mesures individuelles.",
            blocks: [
              {
                type: "table",
                head: ["Balance", "Essai 1", "Essai 2", "Essai 3", "Essai 4", "Essai 5"],
                rows: [["A (g)", "10,19", "10,20", "10,21", "10,20", "10,20"], ["B (g)", "9,96", "10,04", "10,00", "9,98", "10,02"]],
              },
            ],
            image: { src: chart, alt: "Balance A, cinq valeurs proches de 10,20 g, au-dessus de la référence 10,00 g. Balance B, valeurs de 9,96 à 10,04 g autour de la référence.", kind: 'schema', width: 1080, height: 630 },
            caption: "Lire séparément la dispersion autour de chaque moyenne et l’écart de cette moyenne à la référence.",
          },
        ],
        questions: [
          {
            text: "Calcule l’étendue des mesures pour chaque balance.",
            hint: "L’étendue vaut maximum moins minimum.",
            answer: "A : 10,21 − 10,19 = 0,02 g. B : 10,04 − 9,96 = 0,08 g. A présente ici la plus faible dispersion.",
          },
          {
            text: "Calcule la moyenne et l’écart à la référence, puis applique la règle donnée.",
            hint: "L’écart signé est moyenne moins référence. La règle utilise sa valeur absolue.",
            answer: "A donne 10,20 g, soit +0,20 g, au-delà de 0,05 g. B donne 10,00 g, soit un écart nul. Seule la série B satisfait le critère annoncé.",
          },
          {
            text: "Que réponds-tu à l’affirmation « A est meilleure car ses points se touchent presque » ?",
            hint: "Nomme les deux propriétés et appuie-toi sur les résultats.",
            answer: "A est plus fidèle sur ces répétitions, mais sa moyenne est décalée de 0,20 g. B est plus dispersée, mais sa moyenne est compatible avec le critère donné.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "Une série fidèle peut présenter un biais.",
      "La validité d’une conclusion se discute avec la grandeur contrôlée, la référence et le critère d’acceptation.",
    ],
    vocabulary: [
      { term: "Étendue", definition: "Différence entre la plus grande et la plus petite valeur d’une série." },
      {
        term: "Répétabilité",
        definition: "Fidélité évaluée sous des conditions identiques précisées sur une courte durée.",
      },
      {
        term: "Incertitude élargie",
        definition: "Valeur obtenue en multipliant une incertitude-type composée par un facteur d’élargissement.",
      },
    ],
    exercises: [
      {
        title: "Une mesure par différence",
        statement: "Un flacon plein pèse 44,62 g et le même flacon vide 32,18 g. Donne le modèle puis le résultat pour la masse de produit.",
        answer: "m produit = m plein − m vide = 44,62 − 32,18 = 12,44 g.",
      },
      {
        title: "Un critère sur deux lectures",
        statement: "La fiche impose |x₁ − x₂| ≤ 0,12 g. Deux portions donnent 5,16 et 5,03 g. Peut-on appliquer directement la moyenne prévue pour une paire acceptée ?",
        answer: "|5,16 − 5,03| = 0,13 g, supérieur à 0,12 g. La paire ne satisfait pas ce critère et sa moyenne ne peut pas être validée selon cette règle.",
      },
    ],
    quiz: [
      {
        question: "Des lectures répétées de la même grandeur ont une très faible étendue. Qu’indique directement ce constat ?",
        choices: ["Une faible dispersion observée", "Une référence forcément exacte", "Une absence certaine de biais"],
        answer: 0, studyPart: 1, questionType: 'donnees',
        hints: ["", "Des mesures très groupées ne renseignent pas sur la qualité de la référence.", "Toutes les lectures peuvent subir le même décalage."],
        explanation: "L’étendue compare les mesures entre elles, sans utiliser la référence.",
      },
      {
        question: "Une estimation vaut 1,267 g avec U = 0,03 g. Quelle écriture aligne le dernier chiffre du résultat sur celui de l’incertitude ?",
        choices: ["(1,26700 ± 0,03) g", "(1,27 ± 0,03) g", "(1 ± 0,03) g"],
        answer: 1, studyPart: 2, questionType: 'calculs',
        hints: ["Les décimales au-delà du centième suggèrent une finesse que l’incertitude donnée ne justifie pas.", "", "Cet arrondi à l’unité perd des chiffres utiles pour comparer le résultat à son incertitude."],
        explanation: "On arrondit l’estimation au même rang décimal que l’incertitude annoncée.",
      },
      {
        question: "Une moyenne est voisine de la référence. Que faut-il encore regarder pour juger la fidélité ?",
        choices: ["Le seul écart entre moyenne et référence", "Le seul nombre de décimales du résultat", "La dispersion des répétitions"],
        answer: 2, studyPart: 1, questionType: 'demarche',
        hints: ["Cet écart renseigne sur la position de la moyenne. Il ne dit pas si les valeurs se ressemblent.", "L’affichage du résultat peut changer alors que les valeurs de la série restent les mêmes.", ""],
        explanation: "La moyenne peut masquer des valeurs individuelles très dispersées.",
      },
      {
        question: "Quatre lectures indépendantes de même distribution donnent s = 0,16 mm. Que vaut s/√n ?",
        choices: ["0,04 mm", "0,08 mm", "0,32 mm"],
        answer: 1, studyPart: 3, questionType: 'calculs',
        hints: ["Tu as divisé par quatre. La formule utilise la racine carrée de quatre.", "", "Tu as multiplié par la racine de l’effectif au lieu de diviser."],
        explanation: "La racine carrée de quatre vaut deux. On obtient 0,16/2 = 0,08 mm.",
      },
      {
        question: "Une fiche annonce U = 0,12 g et U = 2u. Quelle incertitude-type en déduire ?",
        choices: ["0,06 g", "0,12 g", "0,24 g"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "Tu as repris l’incertitude élargie U. Il faut retrouver la valeur avant élargissement.", "L’incertitude de départ a déjà été multipliée par deux pour obtenir U."],
        explanation: "On divise l’incertitude élargie par le facteur annoncé. 0,12/2 vaut 0,06.",
      },
      {
        question: "Deux lectures indépendantes ont pour incertitudes-types 3 et 4 mm. Que vaut √(3² + 4²) en mm ?",
        choices: ["7", "25", "5"],
        answer: 2, studyPart: 4, questionType: 'calculs',
        hints: ["Les valeurs sont mises au carré avant leur addition.", "25 correspond à la somme des carrés. Il reste à prendre la racine carrée.", ""],
        explanation: "Les carrés donnent 9 et 16. Leur somme vaut 25 et sa racine carrée vaut 5.",
      },
      {
        question: "Un écart absolu de 0,12 g est divisé par 0,05 g. Quelle est la valeur du rapport ?",
        choices: ["2,4 g", "2,4 sans unité", "0,6 sans unité"],
        answer: 1, studyPart: 4, questionType: 'calculs',
        hints: ["Écris les unités au numérateur et au dénominateur, puis simplifie-les.", "", "0,12 est supérieur à 0,05. Le rapport doit dépasser 1."],
        explanation: "Les grammes se simplifient au quotient. 0,12/0,05 donne 2,4.",
      },
      {
        question: "Un sujet retient la compatibilité pour z ≤ 2. Que conclure pour z = 2 exactement ?",
        choices: ["Le critère est satisfait", "Le critère est dépassé", "Le rapport doit être nul pour conclure"],
        answer: 0, studyPart: 4, questionType: 'donnees',
        hints: ["", "Le symbole ≤ inclut explicitement l’égalité.", "Le critère accepte plusieurs valeurs de z. Un écart exactement nul est un cas particulier."],
        explanation: "Le signe ≤ inclut l’égalité. Le critère serait différent si le sujet imposait z strictement inférieur à 2.",
      },
    ],
    selfCheck: [
      "Je sais distinguer fidélité et justesse à partir de mesures répétées.",
      "Je sais appliquer un critère d’acceptation fourni.",
      "Je sais communiquer un résultat avec son unité et son incertitude.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
}, unit);
