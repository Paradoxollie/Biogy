import { extendLesson } from '../extendLesson';
import unit from '../cases/l4-numerique.js';
import chart from '../../../assets/courses/terminale/absorbance-temps.webp';

export default extendLesson({
  version: 2,
  id: "l4-numerique",
  duration: "35 à 45 min",
  hook: {
    question: "Un tableur espace quatre mesures de la même distance. Où sont passées les six minutes qui séparent les deux dernières ?",
    text: "L’acquisition d’une couleur a produit un fichier horodaté. Deux groupes tracent des graphiques différents avec les mêmes nombres. Les axes et la gestion d’une **valeur manquante** changent ce que le lecteur croit voir.",
  },
  objectives: [
    "Organiser des données brutes avec unités et métadonnées.",
    "Représenter un temps numérique en respectant les intervalles réels.",
    "Interpréter une notice de base de données et conserver sa provenance.",
  ],
  prerequisites: ["Lire un tableau de mesures.", "Repérer abscisse et ordonnée sur une courbe."],
  program: [
    "L4 mobilise le traitement numérique des mesures, la recherche documentaire et l’exploitation critique de bases de données biologiques.",
  ],
  course: {
    parts: [
      {
        title: "Du fichier brut au graphique reproductible",
        blocks: [
          {
            type: "p",
            text: "Conserve le fichier d’acquisition initial et traite une copie. Utilise une colonne par variable et une ligne par observation. L’identifiant d’échantillon, l’unité, le nom de la grandeur, la date et la signification des cellules vides rendent les valeurs interprétables. Chacune de ces indications peut servir de **métadonnée** pour décrire le relevé.",
          },
          {
            type: "p",
            text: "Pour représenter une grandeur mesurée en fonction d’une autre grandeur numérique, un nuage de points XY conserve les distances sur l’axe des abscisses. Un graphique à catégories peut placer 0, 1, 4 et 10 minutes à la même distance les uns des autres.",
          },
          {
            type: "example",
            title: "Une vitesse moyenne",
            text: "Un signal passe de 0,12 à 0,36 entre 1 et 5 min. La variation moyenne vaut (0,36 − 0,12)/(5 − 1) = 0,06 unité de signal par minute. La différence de signal seule ne fournit pas une vitesse.",
          },
        ],
      },
      {
        title: "Lire et citer une notice biologique",
        blocks: [
          {
            type: "p",
            text: "Une base de données associe un identifiant à un objet documenté. Avant de citer une notice, relève l’organisme, la nature de l’objet (ADN, protéine ou structure), l’unité de longueur, la version ou la date de consultation, et la provenance de l’annotation.",
          },
          {
            type: "table",
            head: ["Type d’information", "Question à poser"],
            rows: [
              [
                "Une séquence protéique de 210 acides aminés",
                "Quelle protéine, quel organisme et quelle version de la notice ?",
              ],
              [
                "Un modèle tridimensionnel",
                "S’agit-il d’une structure expérimentale ou d’une prédiction ? Quelles régions sont décrites ?",
              ],
              ["Un extrait d’article", "Qui a produit les données, avec quelle méthode et dans quelles limites ?"],
            ],
          },
          {
            type: "note",
            title: "Garder une trace vérifiable",
            text: "Sur une figure, précise la source des données et garde la feuille de calcul avec ses formules. Pour une notice, cite son identifiant et la base consultée. Un simple nom de fichier ou une capture d’écran rend la vérification difficile.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Corriger un graphique avant publication",
        duration: "15 à 20 min",
        context: "Un capteur suit l’absorbance d’une solution de pigments végétaux. À 4 minutes, la seconde mesure n’a pas été enregistrée. Elle est codée « manquante » dans le fichier brut.",
        documents: [
          {
            label: "Document 1",
            title: "Export de la série temporelle",
            source: "Données pédagogiques simulées",
            text: "L’axe horizontal du nuage de points est gradué en minutes. Les deux marqueurs à t = 0 se superposent.",
            blocks: [
              {
                type: "table",
                head: ["Temps (min)", "Essai A, absorbance", "Essai B, absorbance"],
                rows: [["0", "0,10", "0,10"], ["1", "0,16", "0,17"], ["4", "0,34", "Manquante"], ["10", "0,46", "0,45"]],
              },
            ],
            image: { src: chart, alt: "Nuage de points aux temps 0, 1, 4 et 10 minutes. A augmente de 0,10 à 0,46. B a 0,10, 0,17 et 0,45 aux temps 0, 1 et 10 minutes. Sa mesure à 4 minutes manque.", kind: 'schema', width: 1080, height: 630 },
            caption: "Chaque symbole correspond à une observation enregistrée. La seconde série ne contient aucun point à 4 minutes.",
          },
        ],
        questions: [
          {
            text: "Pourquoi un axe à catégories également espacées déformerait-il ce graphique ?",
            hint: "Compare les trois intervalles de temps.",
            answer: "Les intervalles sont 1, 3 et 6 min. Les représenter avec trois espacements égaux déformerait la variation par unité de temps.",
          },
          {
            text: "Calcule la variation moyenne par minute de A entre 1 et 4 min, puis entre 4 et 10 min.",
            hint: "Calcule ΔA/Δt sur chaque intervalle.",
            answer: "(0,34 − 0,16)/(4 − 1) = 0,06 min⁻¹. Puis (0,46 − 0,34)/(10 − 4) = 0,02 min⁻¹. La vitesse moyenne d’augmentation du signal diminue sur le second intervalle.",
          },
          {
            text: "Un élève calcule à 4 min la moyenne (0,34 + 0)/2. Comment corriger son graphique et sa légende ?",
            hint: "Une donnée manquante et une absorbance nulle ont des significations différentes.",
            answer: "Ne pas ajouter de point pour B à 4 min. Une seule observation, A = 0,34, est disponible à cet instant. Si on présente une moyenne par temps, il faut préciser que son effectif est de 1 à 4 min et de 2 aux autres temps.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "L’axe des abscisses d’un graphique XY respecte les écarts entre valeurs numériques.",
      "L’unité, l’identifiant et la provenance permettent de vérifier et de réutiliser les données.",
    ],
    vocabulary: [
      { term: "Métadonnée", definition: "Information décrivant une donnée, par exemple la méthode, l’unité ou la date." },
      {
        term: "Identifiant de notice",
        definition: "Référence stable permettant de retrouver un enregistrement dans une base.",
      },
      {
        term: "Valeur manquante",
        definition: "Observation absente ou inexploitable, à distinguer d’un résultat égal à zéro.",
      },
    ],
    exercises: [
      {
        title: "Une formule vérifiable",
        statement: "Une colonne A contient les temps, une colonne B les absorbances. Les lignes 2 et 3 sont deux instants successifs. Écris une formule de tableur pour leur variation moyenne par minute.",
        answer: "=(B3-B2)/(A3-A2), si A contient des nombres exprimés en minutes et si les deux instants sont distincts. La formule renvoie une variation d’absorbance par minute.",
      },
      {
        title: "Quelle notice citer ?",
        statement: "Une figure décrit une protéine végétale mesurée. La fiche X mentionne seulement « 600 » et la fiche Y donne organisme, protéine, longueur de 200 acides aminés, identifiant, version et référence expérimentale. Laquelle permet de documenter cette figure ?",
        answer: "La fiche Y décrit une protéine identifiée, la longueur et son unité, et fournit une référence vérifiable. La fiche X n’indique même pas s’il s’agit de nucléotides ou d’acides aminés. Il faut encore vérifier que l’organisme et la protéine de Y correspondent à la figure.",
      },
    ],
    quiz: [
      {
        question: "Dans une série, une mesure prévue manque. Comment la consigner dans le fichier brut ?",
        choices: ["La remplacer par 0", "La coder explicitement comme manquante", "Supprimer toute la série"],
        answer: 1, studyPart: 1, questionType: 'demarche',
        hints: ["Zéro pourrait correspondre à une véritable observation.", "", "Les autres observations restent utilisables si la lacune est documentée."],
        explanation: "Un zéro est une mesure. Une observation manquante exige un traitement distinct.",
      },
      {
        question: "Quel graphique représente les résultats successifs en conservant la durée réelle entre des relevés irréguliers ?",
        choices: ["Un diagramme circulaire", "Des catégories espacées également", "Un nuage de points XY avec axe numérique"],
        answer: 2, studyPart: 1, questionType: 'demarche',
        hints: ["Un secteur de disque représente une part d’un ensemble.", "Cet espacement donnerait la même largeur à des durées différentes.", ""],
        explanation: "Le nuage de points place chaque observation à son abscisse réelle.",
      },
      {
        question: "Que faut-il indiquer pour retrouver précisément une notice de base de données citée dans un dossier ?",
        choices: ["L’identifiant, la version et le nom de la base", "Le thème de la recherche et la langue choisie", "Le rang du résultat et le moteur de recherche"],
        answer: 0, studyPart: 2, questionType: 'demarche',
        hints: ["", "Une recherche par thème et par langue peut renvoyer de nombreuses notices.", "Le classement du moteur peut changer au fil du temps."],
        explanation: "Ces éléments permettent à un autre lecteur de retrouver la notice utilisée.",
      },
      {
        question: "Un bilan compte 9 réponses justes sur 10 dans un groupe et 9 sur 20 dans l’autre. Quelle est la proportion de réponses justes pour les deux groupes réunis ?",
        choices: ["67,5 %", "60 %", "90 %"],
        answer: 1, studyPart: 3, questionType: 'calculs',
        hints: ["67,5 % donne un poids identique aux deux classes, alors qu’elles ne comptent pas le même nombre de réponses.", "", "90 % correspond uniquement au premier groupe."],
        explanation: "On totalise 18 bonnes réponses sur 30. La moyenne simple des deux taux donnerait 67,5 % en donnant le même poids aux deux classes.",
      },
      {
        question: "Un élève passe de 4/8 à 7/8 puis à 6/8. Quelle valeur décrit sa dernière tentative ?",
        choices: ["6/8", "7/8", "4/8"],
        answer: 0, studyPart: 3, questionType: 'donnees',
        hints: ["", "7/8 est le meilleur score, obtenu à la deuxième tentative.", "4/8 correspond au premier essai."],
        explanation: "La dernière tentative est la plus récente. Le meilleur score et le premier score donnent d’autres repères.",
      },
      {
        question: "Un fichier compte une ligne par tentative. Quel nombre faut-il pour connaître les participants ?",
        choices: ["La somme des scores", "Le nombre de lignes", "Le nombre d’identifiants individuels distincts, si chacun en a un seul"],
        answer: 2, studyPart: 3, questionType: 'demarche',
        hints: ["Une somme de points mélange les personnes et leurs tentatives.", "Une même personne peut apparaître sur plusieurs lignes.", ""],
        explanation: "Plusieurs tentatives peuvent appartenir à la même personne. Un identifiant stable permet ici de la compter une fois.",
      },
      {
        question: "Un tableau remplace les noms par des pseudonymes connus de la classe. Quelle réserve s’impose ?",
        choices: ["Personne ne peut reconnaître un camarade", "Un rapprochement avec les élèves reste possible", "Le tableau ne peut plus servir à compter les tentatives"],
        answer: 1, studyPart: 4, questionType: 'demarche',
        hints: ["Si le groupe connaît les pseudonymes, il peut reconnaître certaines personnes.", "", "Le changement d’étiquette préserve les lignes et permet encore de regrouper les essais par identifiant."],
        explanation: "Un pseudonyme connu peut être relié à une personne. La diffusion du tableau demande donc toujours de la prudence.",
      },
      {
        question: "Quel affichage convient le mieux pour discuter des notions à revoir avec toute la classe ?",
        choices: ["Des résultats groupés par notion pour des groupes suffisamment grands", "Une liste triée des scores et pseudonymes", "Le journal horodaté des réponses individuelles"],
        answer: 0, studyPart: 4, questionType: 'demarche',
        hints: ["", "Les élèves peuvent reconnaître les autres à leur pseudo. Le classement détourne aussi l’attention des notions.", "Le détail des horaires individuels est superflu pour choisir les points à retravailler ensemble."],
        explanation: "La question porte sur les notions. Un bilan collectif bien regroupé permet d’en discuter en limitant l’exposition des élèves.",
      },
    ],
    selfCheck: [
      "Je sais organiser des données brutes avec unités et métadonnées.",
      "Je sais représenter un temps numérique en respectant les intervalles réels.",
      "Je sais interpréter une notice de base de données et conserver sa provenance.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
}, unit);
