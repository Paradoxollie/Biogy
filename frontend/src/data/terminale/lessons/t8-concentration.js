import { extendLesson } from '../extendLesson';
import unit from '../cases/t8-concentration.js';
import chart from '../../../assets/courses/terminale/gamme-glucose.webp';

export default extendLesson({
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
        question: "Dans le modèle A = 0,60 × C + 0,05, que représente l’ordonnée à l’origine ?",
        choices: ["Le facteur de dilution", "Le signal attendu pour C = 0", "La concentration maximale"],
        answer: 1, studyPart: 3, questionType: 'notions',
        hints: ["Aucun rapport de volumes ne figure sur les axes de ce graphique.", "", "L’ordonnée à l’origine se lit sur l’axe vertical, au début de l’axe des concentrations."],
        explanation: "Pour C = 0, le modèle conserve l’absorbance de fond de 0,05.",
      },
      {
        question: "Dans un bilan graphique, quelle donnée décrit la valeur du signal à la fin de la période plutôt que la rapidité de son évolution ?",
        choices: ["La dernière ordonnée, avec son unité", "La pente au début de la courbe", "Les seuls horaires de lecture"],
        answer: 0, studyPart: 2, questionType: 'donnees',
        hints: ["", "Une vitesse exprime une variation rapportée à une durée.", "Des dates seules ne donnent aucune valeur du signal."],
        explanation: "Un point de la courbe donne le signal à une date choisie. Une pente exprime la variation du signal par unité de temps.",
      },
      {
        question: "Dans une légende où U désigne une unité d’activité catalytique, que signifie un résultat exprimé en U/mL ?",
        choices: ["Une masse par volume", "Un volume de substrat", "Une activité catalytique par volume"],
        answer: 2, studyPart: 2, questionType: 'notions',
        hints: ["Une masse serait exprimée par exemple en grammes ou en milligrammes.", "Le volume figure au dénominateur et la grandeur U au numérateur.", ""],
        explanation: "Chaque unité exprime une vitesse de transformation dans des conditions spécifiées.",
      },
      {
        question: "Sur une droite y = 0,05 x + 0,20, de combien y augmente-t-il lorsque x gagne 2 unités ?",
        choices: ["0,05", "0,10", "0,20"],
        answer: 1, studyPart: 3, questionType: 'calculs',
        hints: ["0,05 est la variation de y pour un gain d’une seule unité de x.", "", "Le terme constant fixe la valeur de départ sans modifier la variation."],
        explanation: "La pente multiplie la variation de x. Le terme constant disparaît dans la différence. 0,05 × 2 = 0,10.",
      },
      {
        question: "La relation est y = 0,1 x + 0,2 avec x en mg/L. Quelle concentration correspond à y = 0,8 ?",
        choices: ["6 mg/L", "8 mg/L", "10 mg/L"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "La droite coupe l’axe vertical à 0,2. Tu as utilisé la pente seule.", "Le terme de 0,2 est déjà inclus dans le signal observé."],
        explanation: "On retire 0,2 avant de diviser par 0,1. Le calcul (0,8 − 0,2)/0,1 donne 6.",
      },
      {
        question: "Une valeur observée vaut 0,47 et le modèle prévoit 0,50. Quel est le résidu défini par observation moins prévision ?",
        choices: ["0,03", "0,97", "−0,03"],
        answer: 2, studyPart: 4, questionType: 'calculs',
        hints: ["Le signe dépend de l’ordre de soustraction demandé.", "0,97 est la somme des deux valeurs. Un résidu mesure ici un écart signé.", ""],
        explanation: "0,47 − 0,50 = −0,03. Le point observé se place sous la droite.",
      },
      {
        question: "Le domaine étudié est de 2 à 12 mg/L. Quelle estimation relève de l’interpolation ?",
        choices: ["1 mg/L", "7 mg/L", "15 mg/L"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Cette valeur se situe sous la plus petite concentration du domaine.", "", "Cette valeur est au-delà de la borne supérieure du domaine étudié."],
        explanation: "7 est compris entre les deux limites du domaine. Les deux autres valeurs se situent en dehors.",
      },
      {
        question: "Quelle relation traduit une proportionnalité entre y et x ?",
        choices: ["y = 0,7 x", "y = 0,7 x + 1", "y = 0,7 + x"],
        answer: 0, studyPart: 3, questionType: 'notions',
        hints: ["", "Quand x vaut zéro, cette équation donne y = 1.", "Cette droite a pour pente 1 et une ordonnée à l’origine de 0,7."],
        explanation: "Le rapport y/x est constant pour x non nul et la droite passe par l’origine.",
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
}, unit);
