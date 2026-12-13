import { extendLesson } from '../extendLesson';
import unit from '../cases/s4-microorganismes-applications.js';
export default extendLesson({
  version: 2,
  id: "s4-microorganismes-applications",
  duration: "35 à 45 min, travail guidé compris",
  hook: {
    question: "Si une famille microbienne représente 40 % des observations, cela veut-il dire qu’elle a doublé ?",
    text: "Une proportion est calculée par rapport à un total. Cette distinction change l’interprétation des données sur un microbiote ou une bio-industrie."
  },
  objectives: [
    "Comparer l’organisation d’une bactérie, d’une levure et d’une microalgue.",
    "Distinguer interaction avec un hôte et usage industriel.",
    "Interpréter des abondances relatives avec prudence."
  ],
  prerequisites: ["Distinguer cellule procaryote et cellule eucaryote.","Calculer un pourcentage."],
  program: ["S4 établit des liens entre structure, interactions avec les hôtes et applications des micro-organismes."],
  course: {
    parts: [
      {
        title: "Reconnaître des organisations biologiques",
        blocks: [
          {
            type: "p",
            text: "Une bactérie est une cellule procaryote. Son ADN se situe dans un nucléoïde, sans noyau entouré d’une enveloppe. Une levure est un champignon unicellulaire eucaryote avec noyau et mitochondries. Les moisissures forment généralement des filaments, les hyphes. Une microalgue eucaryote photosynthétique possède des chloroplastes."
          },
          {
            type: "p",
            text: "Un virus est une entité acellulaire composée d’un génome protégé par une capside, avec une enveloppe chez certains virus. Sa multiplication dépend d’une cellule hôte. Taille et forme orientent une interprétation, mais une silhouette seule peut correspondre à plusieurs organismes."
          }
        ]
      },
      {
        title: "Du microbiote à la bio-industrie",
        blocks: [
          {
            type: "p",
            text: "Un **microbiote** est une communauté de micro-organismes associée à un milieu, comme la peau ou l’intestin. Dans un mutualisme, les deux partenaires tirent un bénéfice ; dans un commensalisme, l’un bénéficie de l’association sans effet mesurable sur l’autre. Dans un parasitisme, l’avantage de l’un a un coût pour l’autre."
          },
          {
            type: "p",
            text: "L’étude collective des ADN présents dans un échantillon peut révéler des groupes très divers. La proportion des lectures dépend aussi de la méthode. Un profil de communauté ne suffit pas à démontrer quelle espèce cause un phénomène."
          },
          {
            type: "example",
            title: "Identifier le produit d’intérêt",
            text: "Dans la fabrication de levure boulangère, la biomasse est le produit commercialisé. Lors de la levée de la pâte, la production de CO₂ par les levures contribue à augmenter le volume. Une même cellule peut donc intéresser le producteur pour sa biomasse ou pour une transformation qu’elle réalise."
          }
        ]
      },
      {
        title: "Distinguer présence, activité et impact",
        blocks: [
          {
            type: "p",
            text: "Une station d’épuration mobilise des communautés microbiennes qui transforment la matière organique. Détecter un groupe dans une station indique que sa signature est présente dans l’échantillon. Démontrer sa contribution à une transformation demande une autre mesure, par exemple un bilan de matière."
          },
          {
            type: "p",
            text: "À l’échelle de l’hôte, les effets dépendent de l’interaction. Le VIH affecte notamment des lymphocytes T CD4, impliqués dans la coordination de la réponse immunitaire. Détecter des anticorps spécifiques, observer une cellule et estimer l’**abondance relative** d’une communauté répondent à trois questions différentes."
          }
        ]
      }
    ]
  },
  guided: {
    activities: [
      {
        title: "Relire deux inventaires d’une communauté",
        context: "Deux inventaires fictifs classent chaque observation dans un seul groupe. Utilise les effectifs du tableau, puis discute ce que permet un résultat relatif.",
        documents: [
          {
            label: "Document",
            title: "Effectifs relevés avec la même méthode",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                caption: "",
                head: [
                  "Inventaire",
                  "Groupe A",
                  "Autres groupes",
                  "Total observé"
                ],
                rows: [
                  [
                    "I",
                    "20",
                    "80",
                    "100"
                  ],
                  [
                    "II",
                    "20",
                    "30",
                    "50"
                  ]
                ]
              }
            ]
          }
        ],
        questions: [
          {
            text: "Calcule la proportion de A dans chaque inventaire.",
            hint: "Rapporte A au total de sa ligne.",
            answer: "I : 20/100 = 20 %. II : 20/50 = 40 %. Le total observé a diminué de moitié."
          },
          {
            text: "Un élève écrit « A a doublé dans le milieu ». Reformule uniquement ce que les données autorisent.",
            hint: "Compare effectif observé, proportion et population réelle.",
            answer: "La part de A dans l’inventaire passe de 20 à 40 %. On y compte 20 observations dans les deux cas. Ces inventaires ne démontrent pas un doublement de l’abondance absolue dans le milieu."
          }
        ]
      }
    ]
  },
  review: {
    keyPoints: [
      "Procaryotes et eucaryotes se distinguent par leur organisation cellulaire.",
      "Une communauté microbienne peut être décrite par ses proportions ou par des quantités absolues.",
      "L’intérêt d’un micro-organisme dépend du produit ou du service étudié."
    ],
    vocabulary: [
      {
        term: "Microbiote",
        definition: "Communauté microbienne associée à un milieu défini."
      },
      {
        term: "Biomasse",
        definition: "Masse de matière biologique considérée dans un système donné."
      },
      {
        term: "Abondance relative",
        definition: "Part d’un groupe dans l’ensemble compté ou mesuré."
      }
    ],
    exercises: [
      {
        title: "Identifier le service",
        statement: "Une collectivité suit la diminution de matière organique dans une station d’épuration. Quelle mesure complète un simple inventaire des micro-organismes ?",
        answer: "Comparer les flux entrants et sortants de matière organique, en tenant compte des débits. Cette comparaison renseigne sur la transformation ou la rétention à l’échelle de la station."
      },
      {
        title: "Un organisme mystérieux",
        statement: "Une micrographie révèle une cellule à noyau contenant des chloroplastes. Quelles hypothèses retires-tu entre bactérie, levure et microalgue photosynthétique ?",
        answer: "Parmi ces choix, une microalgue photosynthétique est compatible. Le noyau contredit l’hypothèse bactérienne et les chloroplastes ne caractérisent pas une levure."
      }
    ],
    quiz: [
      {
        question: "Quelle donnée exprime la part d’un groupe dans une communauté ?",
        choices: ["20 cellules par mL", "20 mg de biomasse", "20 % des observations"],
        answer: 2, studyPart: 4, questionType: 'notions',
        hints: ["Cette unité indique un effectif rapporté à un volume.", "Une masse seule ne donne pas la fraction d’un ensemble.", ""],
        explanation: "Le pourcentage exprime une part de l’ensemble observé.",
      },
      {
        question: "Quel élément caractérise une levure parmi ces propositions ?",
        choices: ["Une organisation eucaryote", "Une capside sans cellule", "Des chloroplastes obligatoires"],
        answer: 0, studyPart: 1, questionType: 'notions',
        hints: ["", "Une capside appartient à l’organisation d’un virus.", "La présence d’un noyau ne rend pas les chloroplastes obligatoires."],
        explanation: "Une levure est un champignon eucaryote unicellulaire.",
      },
      {
        question: "Un groupe réunit 45 des 180 individus observés. Quelle est sa part ?",
        choices: ["4 %", "25 %", "45 %"],
        answer: 1, studyPart: 4, questionType: 'calculs',
        hints: ["Diviser le total par l’effectif du groupe indique combien de fois ce groupe tient dans le total.", "", "45 désigne l’effectif. Pour obtenir un pourcentage, il faut aussi utiliser le total."],
        explanation: "45 est le quart de 180. Le rapport 45/180 vaut 0,25.",
      },
      {
        question: "Deux communautés comptent chacune cinq espèces. Quel caractère ont-elles en commun ?",
        choices: ["Leur effectif total", "La part de chaque espèce", "Leur richesse en espèces"],
        answer: 2, studyPart: 4, questionType: 'donnees',
        hints: ["Cinq espèces peuvent être représentées par des nombres très différents d’individus.", "Une espèce peut dominer dans la première communauté et être rare dans la seconde.", ""],
        explanation: "Cinq espèces dans chaque communauté donnent la même richesse, même si leurs noms et leurs effectifs diffèrent.",
      },
      {
        question: "La part de B passe de 10 % à 20 % et le total est divisé par deux. Comment évolue son effectif ?",
        choices: ["Il reste stable", "Il double", "Il diminue de moitié"],
        answer: 0, studyPart: 4, questionType: 'calculs',
        hints: ["", "C’est la proportion qui double. Relis aussi la variation du total.", "Tu as tenu compte du nouveau total en conservant la proportion initiale."],
        explanation: "Avec 100 individus, 10 % donnent 10 individus. Avec 50, 20 % donnent encore 10 individus.",
      },
      {
        question: "Quel document répond directement à la question « Quels groupes sont présents ? »",
        choices: ["Une mesure de l’activité totale", "Un inventaire des groupes observés", "Un relevé de température du site"],
        answer: 1, studyPart: 3, questionType: 'demarche',
        hints: ["Une activité globale additionne des contributions sans indiquer quels groupes y participent.", "", "La température décrit une caractéristique du milieu."],
        explanation: "Un inventaire décrit la composition. Deux communautés différentes peuvent présenter une même activité totale.",
      },
      {
        question: "Deux quartiers diffèrent par la diversité moyenne du microbiote de leurs habitants. L’âge, associé à cette diversité, diffère entre quartiers. Quel rôle pourrait jouer l’âge dans la comparaison ?",
        choices: ["Unité de comparaison", "Indicateur d’abondance", "Facteur de confusion"],
        answer: 2, studyPart: 5, questionType: 'donnees',
        hints: ["L’âge est une caractéristique des personnes. L’unité de comparaison peut être le quartier.", "Il s’agit ici d’une variable susceptible d’influencer la comparaison entre quartiers.", ""],
        explanation: "Si la répartition des âges varie selon le quartier et que l’âge est lié au phénomène étudié, une autre explication est possible.",
      },
      {
        question: "Pour comparer deux emballages destinés au même usage, quelle information élargit le bilan environnemental ?",
        choices: ["L’énergie consommée sur tout le cycle de vie", "Le seul pourcentage de matière végétale", "La part du prix consacrée au transport"],
        answer: 0, studyPart: 5, questionType: 'demarche',
        hints: ["", "La composition seule ne renseigne ni sur la fabrication ni sur la fin de vie.", "Le prix dépend de nombreux facteurs économiques et ne mesure pas directement les ressources consommées."],
        explanation: "Le cycle de vie inclut plusieurs étapes. L’énergie en donne un premier indicateur à compléter, par exemple avec la consommation d’eau.",
      },
      {
        question: "Quelle phrase distingue correctement le VIH du sida ?",
        choices: ["Le VIH est un virus. Le sida est un stade avancé de l’infection.", "Le sida est le nom scientifique du virus VIH.", "Toute personne vivant avec le VIH est au stade sida."],
        answer: 0, studyPart: 6, questionType: 'notions',
        hints: ["", "Le mot « syndrome » dans le sigle sida désigne un ensemble de manifestations. Le nom du virus est VIH.", "Le stade de l’infection peut varier. Un traitement efficace peut éviter l’évolution vers le sida."],
        explanation: "Le VIH désigne le virus. Le sida est le stade le plus avancé de l’infection par ce virus.",
      },
      {
        question: "Un document mentionne une charge virale du VIH indétectable sous traitement. Que décrit le mot « indétectable » ?",
        choices: ["L’absence de tout anticorps contre le VIH", "La disparition du VIH dans tout l’organisme", "Une quantité de virus dans le sang inférieure au seuil de détection"],
        answer: 2, studyPart: 6, questionType: 'donnees',
        hints: ["La charge virale porte sur la quantité de virus. Les anticorps sont des molécules de la réponse immunitaire.", "Une valeur sous le seuil de détection ne permet pas de conclure à l’élimination du virus dans l’organisme.", ""],
        explanation: "La charge virale est sous le seuil de détection de la mesure. Si elle reste indétectable sous traitement antirétroviral, il n’y a pas de transmission sexuelle du VIH.",
      },
    ],
    sources: [
      { title: 'VIH et sida, principaux repères · OMS', url: 'https://www.who.int/fr/news-room/fact-sheets/detail/hiv-aids' },
      { title: 'Questions et réponses sur le VIH et le sida · OMS', url: 'https://www.who.int/fr/news-room/questions-and-answers/item/hiv-aids' },
      {
        title: "Programme de Terminale STL · S4",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf#page=19"
      }
    ]
  }
}, unit);
