import { extendLesson } from '../extendLesson';
import unit from '../cases/t10-technologies-vegetales.js';
export default extendLesson({
  version: 2,
  id: "t10-technologies-vegetales",
  duration: "35 à 45 min",
  hook: {
    question: "Un jardin conserve 120 jeunes plants d’une variété ancienne. A-t-il aussi conservé 120 patrimoines génétiques différents ?",
    text: "Le conservatoire souhaite à la fois sauvegarder un pied remarquable et préserver la diversité de la variété. La micropropagation et les semis n’apportent pas la même réponse.",
  },
  objectives: [
    "Relier différenciation, dédifférenciation et régénération végétales.",
    "Calculer un taux de régénération en précisant son dénominateur.",
    "Discuter la diversité génétique de plants issus d’un même pied.",
  ],
  prerequisites: ["Distinguer mitose et reproduction sexuée.", "Calculer une proportion."],
  program: [
    "T10 fait étudier la plasticité des cellules végétales et les enjeux des applications des biotechnologies végétales.",
  ],
  course: {
    parts: [
      {
        title: "Du tissu au plant",
        blocks: [
          {
            type: "p",
            text: "Un **explant** est un fragment végétal prélevé pour l’étude. Certaines cellules peuvent se diviser et changer de spécialisation. Un **cal** est un amas cellulaire peu organisé. Des tissus différenciés peuvent apparaître lors de l’organogenèse, par exemple un bourgeon avec des ébauches de feuilles.",
          },
          {
            type: "p",
            text: "La **totipotence** est la capacité d’une cellule à donner naissance à un organisme entier lorsque les conditions le permettent. L’observation d’un cal montre une prolifération locale. Pour démontrer la totipotence d’une cellule particulière, il faudrait pouvoir relier le nouvel organisme à cette cellule d’origine.",
          },
          {
            type: "example",
            title: "Reconnaître un changement d’organisation",
            text: "Un amas sans organes discernables puis l’apparition d’un axe portant des feuilles correspondent à deux descriptions anatomiques différentes. Les observer à deux dates ne permet pas de reconstituer le devenir exact d’une cellule particulière.",
          },
        ],
      },
      {
        title: "Conserver un caractère ou une diversité",
        blocks: [
          {
            type: "p",
            text: "La micropropagation multiplie des végétaux à partir de tissus d’un pied d’origine. Les descendants issus des divisions cellulaires constituent une **lignée clonale**, avec une variation possible. Les semis issus de reproduction sexuée regroupent des combinaisons génétiques nouvelles.",
          },
          {
            type: "table",
            head: ["Objectif", "Conséquence pour la collection"],
            rows: [
              [
                "Multiplier un pied présentant un caractère recherché",
                "La multiplication végétative conserve généralement sa combinaison génétique.",
              ],
              [
                "Représenter la diversité d’une variété",
                "Il faut considérer le nombre de pieds d’origine et leur diversité, en plus du nombre de descendants.",
              ],
              [
                "Évaluer un projet végétal",
                "Le rendement, le coût, la stabilité des caractères et les conséquences pour la diversité répondent à des questions distinctes.",
              ],
            ],
          },
          {
            type: "note",
            title: "Multiplier et modifier",
            text: "La transgenèse correspond à l’introduction d’une information génétique nouvelle par génie génétique. Le simple fait de multiplier un végétal in vitro ne prouve aucune modification de ce type.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Comparer deux cohortes de végétaux",
        duration: "15 à 20 min",
        context: "Deux cohortes indépendantes ont été suivies. Chaque explant est compté une seule fois à chaque stade. Un « plant complet » possède dans ce dossier un système aérien et un système racinaire identifiables.",
        documents: [
          {
            label: "Document 1",
            title: "Effectifs suivis",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: [
                  "Cohorte",
                  "Explants au départ",
                  "Explants ayant donné au moins un bourgeon",
                  "Explants ayant donné au moins un plant complet",
                ],
                rows: [["A", "40", "30", "24"], ["B", "25", "20", "16"]],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Rapporte le nombre d’explants ayant donné un plant complet au nombre initial d’explants.",
            hint: "Pour chaque cohorte, divise la dernière colonne par la première colonne d’effectif.",
            answer: "A donne 24/40 = 60 %. B donne 16/25 = 64 %. A a davantage de réussites en nombre, B une proportion observée légèrement supérieure.",
          },
          {
            text: "Quelle proportion des explants ayant bourgeonné a donné un plant complet dans chaque cohorte ?",
            hint: "Le dénominateur est maintenant le nombre d’explants ayant bourgeonné.",
            answer: "A donne 24/30 = 80 % et B donne 16/20 = 80 %. La comparaison a changé car le dénominateur répond à une autre question.",
          },
          {
            text: "L’équipe préfère A pour conserver la diversité car elle a plus de plants. Quelle information manque ?",
            hint: "Plusieurs plants peuvent descendre d’un seul pied.",
            answer: "Il faut connaître le nombre de pieds génétiquement distincts dont proviennent les explants. Un grand nombre de descendants clonaux d’un seul pied représente peu de diversité initiale.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "La différenciation se juge sur des structures observables et leur organisation.",
      "Une collection comportant beaucoup de plants peut reposer sur un petit nombre de lignées.",
    ],
    vocabulary: [
      { term: "Organogenèse", definition: "Formation d’organes à partir de tissus en développement." },
      {
        term: "Lignée clonale",
        definition: "Ensemble de descendants obtenus par multiplication végétative d’un même individu, sous réserve de variations possibles.",
      },
    ],
    exercises: [
      {
        title: "Défendre deux objectifs différents",
        statement: "Un conservatoire hésite entre 50 descendants d’un seul pied et 5 descendants de chacun de 10 pieds distincts. Quelle collection représente davantage de pieds fondateurs ? Quelle collection multiplie le plus fortement un pied précis ?",
        answer: "La seconde collection représente dix pieds fondateurs. La première fournit cinquante descendants du même pied et répond à l’objectif de multiplier celui-ci. Le nombre de fondateurs reste un indicateur indirect de diversité génétique.",
      },
      {
        title: "Un pourcentage incomplet",
        statement: "Un compte rendu annonce « 90 % de succès ». Sur 50 explants, 20 ont bourgeonné et 18 ont donné un plant. Rétablis les deux indicateurs utiles.",
        answer: "18/20 = 90 % des explants ayant bourgeonné ont fourni un plant. 18/50 = 36 % des explants de départ ont fourni un plant. Il faut nommer le dénominateur.",
      },
    ],
    quiz: [
      {
        question: "Que montre directement l’image d’un bourgeon organisé en formation sur une branche ?",
        choices: ["La mise en place d’organes végétaux", "Une reproduction sexuée certaine", "L’apparition d’un nouveau patrimoine génétique"],
        answer: 0, studyPart: 1, questionType: 'donnees',
        hints: ["", "La présence d’un bourgeon ne permet pas de savoir si une fécondation a eu lieu.", "L’apparition d’une structure différenciée peut mobiliser le patrimoine génétique déjà présent."],
        explanation: "Un bourgeon organisé est un indice de formation d’organes. La seule augmentation de masse ne suffirait pas à le montrer.",
      },
      {
        question: "Dans un verger, quelle origine commune définit ici une lignée clonale ?",
        choices: ["Des croisements entre plusieurs pieds distincts", "La multiplication végétative d’un même pied", "Des semis de graines issues de plusieurs croisements"],
        answer: 1, studyPart: 2, questionType: 'notions',
        hints: ["Des croisements réunissent généralement des informations génétiques de deux parents.", "", "Un semis fait intervenir une graine. Cela ne définit pas la filiation clonale demandée ici."],
        explanation: "Le terme clonal décrit l’origine commune par multiplication végétative.",
      },
      {
        question: "Deux groupes sont suivis pendant la même durée. Quelles données permettent de comparer leurs taux de réussite ?",
        choices: ["Les seuls nombres finaux", "Les seules durées de suivi", "Les effectifs initiaux et le nombre de réussites définies identiquement"],
        answer: 2, studyPart: 4, questionType: 'demarche',
        hints: ["Deux groupes peuvent aboutir au même effectif final avec des effectifs de départ différents.", "Une durée commune facilite une comparaison. Elle ne donne aucun effectif.", ""],
        explanation: "Le numérateur et le dénominateur doivent correspondre à la même définition pour les cohortes comparées.",
      },
      {
        question: "Une cellule nucléée de feuille et une cellule nucléée de racine du même arbre ont des fonctions différentes. Quelle explication convient souvent ?",
        choices: ["Elles expriment des ensembles de gènes différents", "Une seule possède un patrimoine génétique", "Elles possèdent nécessairement des codes génétiques différents"],
        answer: 0, studyPart: 3, questionType: 'mecanismes',
        hints: ["", "Les cellules nucléées d’une feuille et d’une racine possèdent toutes deux de l’ADN.", "Le code génétique établit la correspondance entre codons et acides aminés. Il ne suffit pas à expliquer la spécialisation."],
        explanation: "La spécialisation dépend notamment des gènes exprimés. Le patrimoine nucléaire est en général partagé.",
      },
      {
        question: "Deux arbres d’une même lignée clonale ont des hauteurs différentes. Quelle conclusion est prudente ?",
        choices: ["Ils descendent forcément de lignées différentes", "Le milieu peut contribuer à la différence", "Leur hauteur ne dépend que de leurs gènes"],
        answer: 1, studyPart: 3, questionType: 'donnees',
        hints: ["Une différence de taille peut apparaître entre deux individus de la même lignée.", "", "La hauteur dépend aussi des conditions de développement et de l’âge."],
        explanation: "Un caractère observable dépend aussi des conditions de vie. Une différence de hauteur seule ne démontre pas une différence génétique.",
      },
      {
        question: "Quel relevé renseigne directement sur la répartition des lignées dans un verger ?",
        choices: ["La masse totale de la récolte", "La hauteur moyenne des arbres", "Le nombre d’arbres de chaque lignée"],
        answer: 2, studyPart: 4, questionType: 'demarche',
        hints: ["La production totale ne dit pas combien d’arbres appartiennent à chaque lignée.", "Une même moyenne de hauteur peut correspondre à différentes répartitions.", ""],
        explanation: "Les effectifs par lignée permettent de voir si l’une domine ou si plusieurs sont également représentées.",
      },
      {
        question: "Une collection compte 12 individus A, 3 B et 5 C. Quelle part représente A ?",
        choices: ["60 %", "12 %", "75 %"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "12 désigne les individus de la lignée A. Additionne d’abord les effectifs des trois lignées.", "Les trois lignées A, B et C entrent dans le dénominateur."],
        explanation: "La collection réunit 20 individus. Le rapport 12/20 vaut 0,6.",
      },
      {
        question: "Un verger passe de 20 à 40 arbres en ajoutant des individus de lignées déjà présentes. Quelle grandeur reste identique ?",
        choices: ["L’effectif total", "Le nombre de lignées représentées", "L’effectif de chaque lignée"],
        answer: 1, studyPart: 4, questionType: 'donnees',
        hints: ["Le nombre total d’arbres est passé de 20 à 40.", "", "Au moins une lignée compte des individus supplémentaires."],
        explanation: "Le nombre d’individus augmente, mais aucune nouvelle lignée ne rejoint l’inventaire.",
      },
    ],
    selfCheck: [
      "Je sais relier différenciation, dédifférenciation et régénération végétales.",
      "Je sais calculer un taux de régénération en précisant son dénominateur.",
      "Je sais discuter la diversité génétique de plants issus d’un même pied.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
}, unit);
