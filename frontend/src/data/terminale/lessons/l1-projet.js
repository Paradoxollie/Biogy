import { extendLesson } from '../extendLesson';
import unit from '../cases/l1-projet.js';
export default extendLesson({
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
            text: "Un besoin est une demande générale. La **problématique** la transforme en question précise. Une **hypothèse** propose une explication dont on peut déduire une prédiction observable. L’**indicateur** et le **critère de décision** sont fixés avant de connaître le résultat.",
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
        question: "À quel moment fixer le critère de décision pour éviter de l’adapter au résultat obtenu ?",
        choices: ["Après avoir repéré la valeur la plus élevée", "Avant d’examiner les résultats", "Au moment de la présentation des résultats"],
        answer: 1, studyPart: 1, questionType: 'demarche',
        hints: ["La valeur la plus élevée risque alors d’influencer le choix de la règle.", "", "Le jury doit pouvoir distinguer les règles prévues des explications suggérées par les résultats."],
        explanation: "Un critère défini avant l’observation limite le risque de l’ajuster pour favoriser un résultat.",
      },
      {
        question: "Quel est l’écart en points de pourcentage entre 80 % et 65 % ?",
        choices: ["15 points de pourcentage", "23,1 points de pourcentage", "1,5 point de pourcentage"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "23,1 % donne ici une hausse relative approximative en prenant 65 % comme valeur de départ.", "Vérifie la différence entre les deux valeurs écrites sur 100."],
        explanation: "On soustrait deux proportions exprimées en pourcentage.",
      },
      {
        question: "Quel document permet de comprendre un changement de méthode ?",
        choices: ["La liste initiale des objectifs", "Le graphique final sans historique", "Le cahier de bord daté et argumenté"],
        answer: 2, studyPart: 2, questionType: 'demarche',
        hints: ["Les objectifs de départ ne rendent pas compte des décisions prises en cours de projet.", "Le graphique permet de voir le résultat du choix sans en retrouver la justification.", ""],
        explanation: "Le cahier de bord garde la trace des choix et de leurs raisons.",
      },
      {
        question: "Quel indicateur répond le mieux à la question « Les lecteurs trouvent-ils la légende en dix secondes ? »",
        choices: ["La part des lecteurs qui la trouvent dans le temps imparti", "La durée totale de conception de la légende", "La note esthétique donnée à l’affiche"],
        answer: 0, studyPart: 3, questionType: 'demarche',
        hints: ["", "Le temps de fabrication concerne l’équipe de conception. La question concerne les lecteurs.", "Une légende peut plaire sans être trouvée rapidement."],
        explanation: "L’indicateur reprend à la fois la tâche demandée et le critère de temps.",
      },
      {
        question: "Un même visiteur remplit trois fois le questionnaire. Quelle phrase décrit exactement ce cas ?",
        choices: ["Trois réponses signifient trois visiteurs", "Trois réponses correspondent à un seul visiteur", "Un visiteur unique implique qu’une seule réponse a été soumise"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Une réponse supplémentaire peut provenir de la même personne.", "", "Une seule personne peut soumettre plusieurs formulaires complets."],
        explanation: "Le nombre de formulaires remplis est ici différent du nombre de personnes interrogées. Pour le bilan, il faut préciser quelle unité est comptée.",
      },
      {
        question: "La version A est présentée aux seuls débutants, B aux seuls spécialistes. Quelle réserve s’impose ?",
        choices: ["Les taux sont forcément identiques", "Le nombre de supports rend les résultats inutilisables", "Le niveau du public peut influencer la comparaison"],
        answer: 2, studyPart: 3, questionType: 'donnees',
        hints: ["Le niveau du public peut modifier les résultats, même à support constant.", "Deux supports peuvent être comparés. La difficulté vient ici des groupes auxquels ils sont présentés.", ""],
        explanation: "Deux facteurs varient ensemble, la version et l’expérience des visiteurs. L’écart ne peut pas être attribué à la seule affiche.",
      },
      {
        question: "La règle exige au moins 12 points d’avance. Deux taux sont de 69 % et 81 %. Le seuil est-il atteint ?",
        choices: ["Oui, l’écart vaut exactement 12 points", "Non, il faudrait plus de 12 points", "Non, l’écart vaut 0,12 point"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "Le mot « au moins » inclut la valeur limite.", "La différence de 0,12 entre les proportions correspond à douze points de pourcentage."],
        explanation: "81 − 69 = 12. L’expression « au moins » inclut la valeur limite.",
      },
      {
        question: "Une classe obtient 27 réussites sur 30. Quelle phrase convient pour son bilan ?",
        choices: ["90 % de tous les lycéens réussiraient", "90 % des élèves de cette classe ont réussi", "La méthode explique à elle seule 90 % des réussites"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Les données ne portent que sur une classe.", "", "Un résultat collectif ne permet pas, à lui seul, d’isoler la cause des réussites."],
        explanation: "Le taux observé porte sur les trente élèves. Une généralisation ou une affirmation causale demanderait d’autres éléments.",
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
}, unit);
