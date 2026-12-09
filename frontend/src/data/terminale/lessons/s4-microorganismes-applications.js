export default {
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
            text: "Un microbiote est une communauté de micro-organismes associée à un milieu, comme la peau ou l’intestin. Dans un mutualisme, les deux partenaires tirent un bénéfice ; dans un commensalisme, l’un bénéficie de l’association sans effet mesurable sur l’autre. Dans un parasitisme, l’avantage de l’un a un coût pour l’autre."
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
            text: "À l’échelle de l’hôte, les effets dépendent de l’interaction. Le VIH affecte notamment des lymphocytes T CD4, impliqués dans la coordination de la réponse immunitaire. Détecter des anticorps spécifiques, observer une cellule et estimer l’abondance relative d’une communauté répondent à trois questions différentes."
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
        question: "Quelle mesure est relative ?",
        choices: [
          "20 cellules par mL",
          "20 mg de biomasse",
          "20 % des observations"
        ],
        answer: 2,
        explanation: "Le pourcentage exprime une part de l’ensemble observé."
      },
      {
        question: "Quel élément caractérise une levure parmi ces propositions ?",
        choices: [
          "Une organisation eucaryote",
          "Une capside sans cellule",
          "Des chloroplastes obligatoires"
        ],
        answer: 0,
        explanation: "Une levure est un champignon eucaryote unicellulaire."
      }
    ],
    sources: [
      {
        title: "Programme de Terminale STL · S4",
        url: "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/16/5/spe260_annexe2_1159165.pdf#page=19"
      }
    ]
  }
};
