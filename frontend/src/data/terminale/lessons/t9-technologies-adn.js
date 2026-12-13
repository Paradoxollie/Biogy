import { extendLesson } from '../extendLesson';
import unit from '../cases/t9-technologies-adn.js';
export default extendLesson({
  version: 2,
  id: "t9-technologies-adn",
  duration: "35 à 45 min",
  hook: {
    question: "Un signal de pomme apparaît dans une compote. Peut-on dire qu’elle contient uniquement de la pomme ?",
    text: "L’étiquette d’une compote pomme-poire est comparée à deux marqueurs d’ADN végétal. Le compte rendu fournit les résultats et les contrôles. Leur lecture oblige à préciser exactement ce que l’analyse montre.",
  },
  objectives: [
    "Distinguer amplification, séparation et lecture d’une séquence.",
    "Interpréter des signaux d’ADN végétal avec leurs contrôles.",
    "Délimiter la portée d’une conclusion d’identification.",
  ],
  prerequisites: ["Relier ADN et information génétique.", "Connaître l’unité paire de bases (pb)."],
  program: [
    "T9 relie la question posée à l’information fournie par les technologies de l’ADN et invite à en discuter les limites et les enjeux.",
  ],
  course: {
    parts: [
      {
        title: "Quel document fournit chaque technologie ?",
        blocks: [
          {
            type: "table",
            head: ["Type d’information", "Lecture possible"],
            rows: [
              [
                "Une amplification ciblée par PCR",
                "La présence du signal recherché appuie la détection du marqueur dans l’échantillon.",
              ],
              [
                "Une séparation de fragments par taille",
                "La position d’une bande par rapport aux références renseigne sur une taille apparente en paires de bases.",
              ],
              ["Une séquence d’ADN", "La succession des nucléotides peut être comparée à des références documentées."],
            ],
          },
          {
            type: "p",
            text: "Un résultat dépend de la question initiale. Un marqueur choisi pour distinguer deux fruits informe sur ces fruits dans le cadre validé par le laboratoire. Une autre variété, un autre ingrédient ou le pourcentage massique du mélange nécessiteraient d’autres informations.",
          },
          {
            type: "note",
            title: "Des questions différentes autour de l’ADN",
            text: "Le clonage moléculaire consiste à obtenir des copies d’un fragment donné pour l’étudier. La lecture d’un résultat d’identification porte sur un marqueur. L’interprétation de données génétiques humaines soulève en outre des questions de consentement et de confidentialité.",
          },
        ],
      },
      {
        title: "Vérifier la série puis circonscrire la conclusion",
        blocks: [
          {
            type: "p",
            text: "Une référence connue relie un signal à une cible. Un blanc renseigne sur un signal parasite. Dans le dossier étudié, un contrôle interne doit produire un signal dans chaque extrait pour autoriser l’interprétation d’un résultat négatif.",
          },
          {
            type: "example",
            title: "Un contrôle interne manquant",
            text: "Une fiche indique « marqueur poire absent » et « contrôle interne absent ». L’absence de signal de poire reste indéterminée puisque la série ne permet pas de confirmer la lecture négative de cet extrait.",
          },
          {
            type: "retenir",
            title: "Un signal, une portée précise",
            text: "Deux bandes de taille identique peuvent correspondre à des séquences différentes. Une taille attendue et des contrôles conformes appuient la conclusion dans le cadre de l’essai.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Confronter un dossier analytique à une étiquette",
        duration: "15 à 20 min",
        context: "Deux marqueurs ont été validés pour distinguer pomme et poire dans ce dossier. Le laboratoire fournit des signaux binaires. Le blanc, sans ADN végétal et sans contrôle interne ajouté, doit rester négatif pour ces deux marqueurs.",
        documents: [
          {
            label: "Document 1",
            title: "Lecture du compte rendu",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: ["Échantillon", "Marqueur pomme", "Marqueur poire", "Contrôle interne"],
                rows: [
                  ["Référence pomme", "Détecté", "Non détecté", "Détecté"],
                  ["Référence poire", "Non détecté", "Détecté", "Détecté"],
                  ["Blanc", "Non détecté", "Non détecté", "Sans objet"],
                  ["Compote A", "Détecté", "Détecté", "Détecté"],
                  ["Compote B", "Non détecté", "Non détecté", "Non détecté"],
                ],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Quelles observations rendent les deux lectures de référence cohérentes ?",
            hint: "Lis les colonnes pour chacun des témoins, puis le blanc.",
            answer: "Chaque référence est détectée par le marqueur attendu, seulement. Les deux marqueurs sont négatifs dans le blanc et le contrôle interne est détecté dans chaque référence.",
          },
          {
            text: "La mention « pomme-poire » est-elle compatible avec le résultat de A ?",
            hint: "Compare les deux colonnes de marqueurs à l’étiquette.",
            answer: "Oui. Les deux marqueurs sont détectés et le contrôle interne répond. Cela appuie la présence d’ADN des deux fruits dans A, sans fixer leurs proportions ou exclure des ingrédients supplémentaires.",
          },
          {
            text: "Pourquoi ne peut-on pas déclarer B exempt des deux fruits ?",
            hint: "Lis la dernière colonne avant de conclure.",
            answer: "Le contrôle interne de B est également non détecté. La capacité de cet extrait à fournir une lecture négative valide n’est pas établie.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "Une PCR analytique ciblée renseigne sur un marqueur précis.",
      "Les contrôles conditionnent la validité de la série et de chaque résultat négatif.",
    ],
    vocabulary: [
      { term: "Marqueur", definition: "Caractéristique génétique choisie pour renseigner sur un objet donné." },
      { term: "Électrophorèse", definition: "Séparation de molécules sous l’effet d’un champ électrique." },
    ],
    exercises: [
      {
        title: "Taille ou identité ?",
        statement: "L’échantillon X et une référence montrent tous deux une bande estimée à 180 pb. Un élève en déduit que leur séquence est identique. Analyse cet argument.",
        answer: "La taille apparente est compatible avec la référence. Des fragments différents peuvent comporter 180 paires de bases. Identifier la succession des bases nécessite une information de séquence.",
      },
      {
        title: "Consentement et diffusion",
        statement: "Une classe veut publier une comparaison pédagogique de profils génétiques humains. Elle dispose de profils fictifs et de profils nominatifs. Quel choix suffit pour illustrer la méthode ?",
        answer: "Les profils fictifs suffisent pour apprendre la démarche et évitent d’exposer l’information génétique des personnes. La diffusion de résultats nominatifs soulève un enjeu de confidentialité et de consentement.",
      },
    ],
    quiz: [
      {
        question: "Dans la notice d’un fragment d’ADN, que représente l’indication « 180 pb » ?",
        choices: ["Une quantité de matière", "Une longueur de fragment", "Une masse moléculaire"],
        answer: 1, studyPart: 1, questionType: 'notions',
        hints: ["Une quantité de matière s’exprime en moles.", "", "La masse moléculaire et la longueur décrivent deux propriétés différentes. Repère les lettres pb."],
        explanation: "La paire de bases est une unité de longueur des fragments d’ADN double brin.",
      },
      {
        question: "Quel document renseigne directement sur l’ordre des nucléotides ?",
        choices: ["Une longueur en paires de bases", "Une seule bande sur un gel", "Un résultat de séquençage"],
        answer: 2, studyPart: 1, questionType: 'demarche',
        hints: ["Une longueur décrit la taille de l’information. Deux messages de même longueur peuvent être différents.", "Un repère de position ne fournit pas la succession des bases.", ""],
        explanation: "Le séquençage fournit une succession de nucléotides. La migration sur un gel renseigne principalement sur la taille dans ce contexte.",
      },
      {
        question: "Deux notices d’archives concordantes signalent des traces de pomme et de poire dans un dessert. Elles ne donnent aucune quantité. Peut-on déduire qu’il contient 50 % de chaque fruit ?",
        choices: ["Non, les mentions de présence ne donnent pas les proportions", "Oui, car deux fruits sont signalés", "Oui, car les deux notices concordent"],
        answer: 0, studyPart: 4, questionType: 'donnees',
        hints: ["", "Deux informations de présence ne signifient pas que les deux quantités sont égales.", "Retrouver deux fois la même mention renforce la concordance des notices sans en changer la nature qualitative."],
        explanation: "Les notices n’indiquent ni la masse des deux fruits ni celle d’autres ingrédients éventuels. De nombreuses compositions restent possibles.",
      },
      {
        question: "Quel renseignement relie plusieurs documents à une même planche d’herbier ?",
        choices: ["Le format des images", "Le numéro d’inventaire du spécimen", "Le nombre de pages des notices"],
        answer: 1, studyPart: 3, questionType: 'demarche',
        hints: ["Deux fichiers de même format peuvent décrire des objets différents.", "", "Deux notices de même longueur peuvent se rapporter à des planches différentes."],
        explanation: "Un identifiant de spécimen reste la référence commune, même si les fichiers ont des formats différents.",
      },
      {
        question: "Deux plantes ont exactement la même séquence publiée pour une région de leur ADN. Que peut-on affirmer directement ?",
        choices: ["Tout leur génome est identique", "Elles ont grandi au même endroit", "Elles concordent sur la région documentée"],
        answer: 2, studyPart: 4, questionType: 'donnees',
        hints: ["La région publiée peut représenter une petite fraction de chaque génome.", "Pour comparer les lieux, il faut disposer de données géographiques.", ""],
        explanation: "Les régions qui ne figurent pas dans le document peuvent différer. La conclusion porte sur la partie décrite.",
      },
      {
        question: "Sur 240 spécimens, 60 ont une donnée génétique associée. Quelle part de la collection est documentée sur ce point ?",
        choices: ["25 %", "40 %", "60 %"],
        answer: 0, studyPart: 3, questionType: 'calculs',
        hints: ["", "240/60 donne quatre, le nombre de groupes de 60 contenus dans 240.", "60 désigne les spécimens documentés parmi les 240 de la collection."],
        explanation: "La base est l’ensemble des 240 spécimens. 60/240 donne un quart.",
      },
      {
        question: "Deux versions successives d’une notice gardent le même numéro de spécimen. Combien d’objets de collection désignent-elles ?",
        choices: ["Deux", "Un", "Autant que de corrections"],
        answer: 1, studyPart: 3, questionType: 'donnees',
        hints: ["Une nouvelle version met à jour la description d’un objet déjà référencé.", "", "Un même enregistrement peut faire l’objet de plusieurs corrections."],
        explanation: "Réviser une notice crée une nouvelle version documentaire. L’objet de collection reste le même.",
      },
      {
        question: "Le nombre de notices génétiques double après la numérisation d’un herbier. Quelle évolution est directement documentée ?",
        choices: ["Un doublement des espèces dans la région", "Un doublement du nombre de plantes dans la région", "Une hausse du nombre de notices disponibles"],
        answer: 2, studyPart: 4, questionType: 'donnees',
        hints: ["Une même espèce peut figurer dans de nombreuses notices.", "La numérisation modifie la quantité de renseignements accessibles sur des plantes déjà inventoriées.", ""],
        explanation: "Une collection déjà existante peut devenir mieux documentée sans changement dans les populations du milieu.",
      },
    ],
    selfCheck: [
      "Je sais distinguer amplification, séparation et lecture d’une séquence.",
      "Je sais interpréter des signaux d’ADN végétal avec leurs contrôles.",
      "Je sais délimiter la portée d’une conclusion d’identification.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
}, unit);
