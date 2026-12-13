import { extendLesson } from '../extendLesson';
import unit from '../cases/l2-risques.js';
export default extendLesson({
  version: 2,
  id: "l2-risques",
  duration: "35 à 45 min",
  hook: {
    question: "Un bécher vide se brise sur une paillasse. Que révèle cet incident, même si personne n’est blessé ?",
    text: "Deux élèves transportaient de la verrerie depuis une étagère vers un poste encombré. L’analyse sert à comprendre comment prévenir une nouvelle exposition, en agissant aussi sur l’organisation de la salle.",
  },
  objectives: [
    "Distinguer danger, exposition, événement et dommage.",
    "Choisir une mesure adaptée à la source d’un risque.",
    "Rendre compte d’un incident à partir de faits observés.",
  ],
  prerequisites: ["Décrire une situation de travail et identifier les personnes potentiellement exposées."],
  program: ["L2 développe l’analyse préalable des risques, le choix de mesures de prévention et l’analyse d’un incident."],
  course: {
    parts: [
      {
        title: "Reconstituer la situation de travail",
        blocks: [
          {
            type: "p",
            text: "Un **danger** est une propriété susceptible de provoquer un **dommage**. Une **situation d’exposition** apparaît lorsqu’une personne se trouve au contact ou à proximité de ce danger. L’événement dangereux désigne ce qui peut déclencher le dommage. Le risque se discute en tenant compte de la probabilité et de la gravité.",
          },
          {
            type: "table",
            head: ["Dans le scénario de verrerie", "Élément du raisonnement"],
            rows: [
              ["Un bord de verre brisé est tranchant.", "Danger"],
              ["Une main passe à proximité des éclats.", "Exposition"],
              ["Le bord tranchant entre en contact avec la main.", "Événement dangereux"],
              ["Une plaie est provoquée.", "Dommage possible"],
            ],
          },
          {
            type: "p",
            text: "Le compte rendu sépare les faits observés des hypothèses à examiner. Écrire « le portoir dépassait sur le passage » permet de discuter l’organisation. Attribuer une faute ou une intention ne documente pas la situation.",
          },
        ],
      },
      {
        title: "Agir avant l’exposition",
        blocks: [
          {
            type: "p",
            text: "Rechercher d’abord si le danger peut être supprimé ou remplacé pour l’usage prévu. L’aménagement du poste et l’organisation du travail peuvent protéger toutes les personnes présentes. Des équipements individuels adaptés complètent cette démarche en fonction du **risque résiduel** et des consignes du laboratoire.",
          },
          {
            type: "example",
            title: "Une décision qui agit en amont",
            text: "Si le contenant doit uniquement servir de support de rangement et si le matériau est compatible avec cet usage, un contenant incassable supprime le risque lié aux éclats de verre pour cette tâche. Une zone de passage dégagée réduit aussi le risque de collision.",
          },
          {
            type: "note",
            title: "Au lycée",
            text: "En cas de casse, interrompre le geste, signaler immédiatement l’incident à l’enseignant et éviter l’accès à la zone. Le retrait des débris suit la procédure locale sous responsabilité de l’adulte.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Analyser un registre de presque-accidents",
        duration: "15 à 20 min",
        context: "Une équipe compare deux secteurs lors d’une semaine de déplacements de verrerie. Les quasi-accidents comptés sont des pertes de stabilité sans blessure. Le registre ne recense ici que les événements déclarés.",
        documents: [
          {
            label: "Document 1",
            title: "Relevé de la semaine",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: ["Secteur", "Transport de verrerie", "Quasi-accidents déclarés", "Observation du poste"],
                rows: [
                  ["A", "50 trajets", "5", "Deux chariots empiètent sur le trajet."],
                  ["B", "100 trajets", "4", "Le trajet reste dégagé."],
                ],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Rapporte les événements au nombre de trajets dans chaque secteur.",
            hint: "Calcule un nombre d’événements pour 100 trajets.",
            answer: "A : 5/50 × 100 = 10 événements pour 100 trajets. B : 4/100 × 100 = 4 pour 100 trajets.",
          },
          {
            text: "Propose une mesure collective cohérente avec l’observation de A et un indicateur de suivi.",
            hint: "Choisis une action sur le trajet et conserve le même dénominateur.",
            answer: "Définir une place de stationnement des chariots hors du trajet. Suivre ensuite les événements déclarés pour 100 trajets en gardant la même définition et la même méthode de déclaration.",
          },
          {
            text: "Le registre prouve-t-il que les chariots sont la cause des cinq incidents ?",
            hint: "Distingue piste explicative et lien causal démontré.",
            answer: "L’encombrement est une cause possible à examiner. Les nombres et l’observation signalent une situation prioritaire, mais d’autres différences entre les secteurs ou dans les déclarations restent possibles.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "Le danger se décrit séparément du scénario qui expose une personne.",
      "Une mesure de prévention doit pouvoir être reliée à l’étape du scénario qu’elle modifie.",
    ],
    vocabulary: [
      { term: "Dommage", definition: "Atteinte subie par une personne, par exemple une coupure." },
      { term: "Risque résiduel", definition: "Risque qui subsiste après la mise en place des mesures de prévention." },
    ],
    exercises: [
      {
        title: "Rédiger un signalement",
        statement: "Remplace « l’élève a été irresponsable » par un signalement factuel du cas où un portoir débordait dans l’allée et un bécher vide est tombé.",
        answer: "Exemple : le portoir dépassait de la paillasse dans l’allée. Pendant le passage, le bécher vide est tombé et s’est brisé. Aucune blessure n’a été observée et l’enseignant a été prévenu.",
      },
      {
        title: "Vérifier l’effet d’une action",
        statement: "Après réorganisation du secteur A, 3 quasi-accidents sont déclarés sur 75 trajets. Compare ce taux aux 5 événements des 50 trajets initiaux.",
        answer: "Après réorganisation, 3/75 × 100 = 4 événements pour 100 trajets, contre 10 au départ. La baisse observée est de 6 événements pour 100 trajets. Une seule période ne suffit pas à démontrer l’effet durable de l’action.",
      },
    ],
    quiz: [
      {
        question: "Lors d’un accident avec un morceau de verre, à quoi correspond la coupure à la main ?",
        choices: ["Le danger", "Le dommage", "Une mesure de prévention"],
        answer: 1, studyPart: 1, questionType: 'notions',
        hints: ["Le bord tranchant du verre représente la source possible d’une atteinte.", "", "La coupure est une conséquence déjà survenue."],
        explanation: "La coupure est l’atteinte subie. Le caractère tranchant du verre constitue le danger.",
      },
      {
        question: "Quelle mesure protège collectivement les usagers du passage ?",
        choices: ["Dégager l’allée et organiser le stationnement des chariots", "Demander à une seule personne de ralentir", "Compter seulement les blessures graves"],
        answer: 0, studyPart: 2, questionType: 'demarche',
        hints: ["", "La consigne adressée à une personne laisse le même obstacle aux autres usagers.", "Le recensement des blessures décrit des conséquences passées."],
        explanation: "L’organisation du passage agit sur l’exposition de l’ensemble des personnes qui s’y déplacent.",
      },
      {
        question: "Pourquoi relever le nombre de trajets quand on compare les incidents de deux couloirs ?",
        choices: ["Pour mesurer directement la gravité des incidents", "Pour remplacer l’analyse du poste", "Pour rapporter les événements aux occasions d’exposition"],
        answer: 2, studyPart: 4, questionType: 'demarche',
        hints: ["Le nombre de passages ne renseigne pas sur les conséquences d’un incident.", "Un taux facilite la comparaison. Il reste à comprendre les circonstances des événements.", ""],
        explanation: "Comparer des nombres bruts peut masquer des différences de fréquentation entre les secteurs.",
      },
      {
        question: "Une personne trébuche sur un sac et se rattrape sans subir de dommage. Comment qualifier l’événement ?",
        choices: ["Un presque-accident", "Une blessure légère", "Une mesure de prévention"],
        answer: 0, studyPart: 3, questionType: 'notions',
        hints: ["", "La personne s’est rattrapée sans lésion.", "Trébucher est un événement imprévu. Une action de prévention vise à éviter qu’il se produise."],
        explanation: "Un événement a eu lieu et aurait pu provoquer un dommage, même si la personne s’est rattrapée.",
      },
      {
        question: "Quelle phrase rapporte un fait directement observable ?",
        choices: ["Les visiteurs sont distraits", "Le groupe manque de prudence", "Deux sacs occupent le passage près de la porte"],
        answer: 2, studyPart: 3, questionType: 'donnees',
        hints: ["La distraction attribue un état d’esprit aux visiteurs.", "Le manque de prudence est un jugement qui demanderait des éléments factuels.", ""],
        explanation: "Le nombre, les objets et le lieu sont observables. Les deux autres phrases attribuent une intention ou un comportement général.",
      },
      {
        question: "Un bilan compte 9 signalements pour 3 000 passages. Combien de signalements cela représente-t-il pour 1 000 passages ?",
        choices: ["0,3", "3", "27"],
        answer: 1, studyPart: 4, questionType: 'calculs',
        hints: ["0,3 correspond au nombre moyen pour cent passages.", "", "Le passage de 3 000 à 1 000 réduit d’un facteur trois le nombre de passages de référence."],
        explanation: "Trois groupes de mille passages totalisent 9 signalements. La moyenne est donc de 3 par millier.",
      },
      {
        question: "Pourquoi tenir compte d’une modification du formulaire dans un bilan ?",
        choices: ["Elle peut modifier la fréquence des déclarations", "Elle modifie nécessairement le nombre de passages", "Elle supprime les événements antérieurs"],
        answer: 0, studyPart: 4, questionType: 'demarche',
        hints: ["", "Un outil de déclaration peut changer sans que la fréquentation du lieu change.", "Un nouveau formulaire ne modifie pas les événements qui se sont déjà produits."],
        explanation: "Des événements comparables peuvent être davantage déclarés si la démarche devient plus simple.",
      },
      {
        question: "Après un nouvel aménagement, quelle observation permet de vérifier son effet sur la circulation ?",
        choices: ["Le prix des rangements", "Le nombre de réunions du projet", "La part des changements de groupe où l’allée reste libre"],
        answer: 2, studyPart: 2, questionType: 'demarche',
        hints: ["Le coût décrit les moyens mobilisés.", "Les réunions décrivent l’organisation du projet.", ""],
        explanation: "Ce dernier indicateur porte sur le passage réel des personnes aux moments concernés par l’aménagement.",
      },
    ],
    selfCheck: [
      "Je sais distinguer danger, exposition, événement et dommage.",
      "Je sais choisir une mesure adaptée à la source d’un risque.",
      "Je sais rendre compte d’un incident à partir de faits observés.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
      {
        title: "INRS — Prévention dans un laboratoire d’analyses biologiques",
        url: "https://www.inrs.fr/metiers/sante-aide-personne/laboratoire-analyse.html",
      },
    ],
  },
}, unit);
