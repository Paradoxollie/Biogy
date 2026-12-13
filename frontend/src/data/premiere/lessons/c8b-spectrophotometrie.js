// Documents chiffrés fictifs. L’exercice porte sur la lecture de données optiques.
export default {
  version: 2,
  id: 'c8b-spectrophotometrie',
  duration: 'Deux séances de 45 min avec les activités',
  hook: {
    question: 'Deux filtres qui laissent chacun passer la moitié de la lumière font-ils le noir complet ?',
    text: 'Pars du trajet de la lumière pour comprendre ce qu’indique un spectrophotomètre. Tu devras ensuite départager deux conclusions à partir des mêmes mesures.',
  },
  objectives: [
    'Relier la lumière transmise à la valeur de l’absorbance.',
    'Distinguer un spectre d’absorption d’une représentation de l’absorbance en fonction de la concentration.',
    'Reconnaître le domaine de validité d’une relation de proportionnalité.',
    'Justifier une estimation par interpolation et en donner les limites.',
  ],
  prerequisites: ['Lire une fraction et un pourcentage.', 'Lire les coordonnées d’un point sur un graphique.'],
  program: [
    'Module 8 de biotechnologies. Le cours aborde le principe des dosages spectrophotométriques, les grandeurs optiques et l’interprétation d’une gamme. Les données de couleur prolongent le module 6 et les raisonnements sur la mesure du module C.',
  ],
  course: {
    parts: [
      {
        title: 'Quel trajet la lumière a-t-elle parcouru ?',
        blocks: [
          { type: 'p', text: [
            'Sur la scène d’un théâtre, un projecteur éclaire un décor à travers un filtre. Le régisseur conserve la même source et note le signal reçu par un capteur, avec et sans le filtre. Dire « le capteur affiche 40 » n’a de sens que si l’on connaît aussi la valeur de référence.',
            'Dans le modèle suivant, le faisceau est d’une seule longueur d’onde. On néglige la réflexion et la diffusion de la lumière. Une partie de la puissance lumineuse incidente peut être absorbée, le reste est transmis.',
          ] },
          { type: 'formula', title: 'Transmittance', expression: 'T = P / P~0~', legend: [
            { symbol: 'P~0~', meaning: 'Puissance lumineuse de référence' },
            { symbol: 'P', meaning: 'Puissance transmise, exprimée dans la même unité' },
            { symbol: 'T', meaning: 'Fraction transmise, sans unité' },
          ] },
          { type: 'example', title: 'Deux projecteurs, deux références', text: 'Le premier transmet 40 unités sur 80, le second 40 sur 200. Les puissances reçues sont identiques, mais les **transmittances** valent respectivement 0,50 et 0,20. Avec le second filtre, la fraction de lumière transmise est plus petite.' },
          { type: 'p', text: 'La **transmittance** concerne la lumière qui ressort du système. Si le faisceau est aussi réfléchi ou diffusé, toute la lumière manquante n’a pas forcément été absorbée. Il faut donc relire les hypothèses du document avant d’interpréter une mesure.' },
          { type: 'retenir', text: 'Pour comparer deux fractions transmises, commence par identifier la référence de chacune. Une transmittance de 0,40 s’écrit aussi 40 %.' },
        ],
      },
      {
        title: 'Passer de la transmission à l’absorbance',
        blocks: [
          { type: 'p', text: 'La valeur portée en ordonnée d’un spectre est souvent l’**absorbance**. Plus un filtre absorbe la lumière d’une longueur d’onde donnée, moins il en transmet et plus son absorbance est grande. Les deux grandeurs varient donc en sens inverse.' },
          { type: 'formula', title: 'Absorbance décimale', expression: 'A = −log~10~(T)', legend: [
            { symbol: 'A', meaning: 'Absorbance, sans unité' },
            { symbol: 'T', meaning: 'Transmittance sous forme de fraction, strictement positive' },
          ] },
          { type: 'table', caption: 'Quelques repères pour lire une échelle logarithmique', head: ['Lumière transmise', 'T', 'A'], rows: [
            ['100 %', '1', '0'], ['50 %', '0,50', '≈ 0,301'], ['10 %', '0,10', '1'], ['1 %', '0,01', '2'],
          ] },
          { type: 'p', text: 'On peut lire la relation sans avoir encore étudié le logarithme. Chaque fois que la fraction transmise est divisée par dix, l’absorbance augmente d’une unité. Ainsi une absorbance de 2 correspond encore à une lumière transmise mesurable dans ce modèle.' },
          { type: 'explore', model: 'filters', title: 'La lumière à travers des filtres superposés', instruction: 'Chaque filtre idéal transmet la moitié de la lumière qu’il reçoit. Prévois le résultat pour deux filtres, puis fais varier leur nombre.' },
          { type: 'warning', title: 'La moitié de quelle quantité ?', text: 'Le deuxième filtre reçoit seulement la lumière qui a traversé le premier. Il transmet à son tour la moitié de ce reste. Avec deux filtres, on obtient 0,50 × 0,50 = 0,25.' },
          { type: 'retenir', text: 'Les transmittances des filtres indépendants se multiplient. Dans ce modèle, leurs absorbances s’additionnent.' },
        ],
      },
      {
        title: 'Reconnaître le document à ses axes',
        blocks: [
          { type: 'p', text: 'Une matière colorée atténue certaines radiations davantage que d’autres. Le **chromophore** est la partie d’une molécule à laquelle on attribue principalement une bande d’absorption. Une même molécule peut en présenter plusieurs.' },
          { type: 'graph', caption: 'Pigment fictif d’une encre. Quatre valeurs tirées du même spectre.', head: ['Longueur d’onde (nm)', 'Absorbance'], rows: [['430', 0.21], ['480', 0.54], ['530', 0.74], ['630', 0.12]] },
          { type: 'p', text: 'Parmi les quatre valeurs présentées, l’absorbance la plus grande correspond à 530 nm. La radiation de 630 nm est davantage transmise. Quatre points ne suffisent cependant pas à localiser le sommet exact d’une bande. Le maximum peut être situé entre deux valeurs.' },
          { type: 'compare', columns: [
            { title: 'Spectre d’absorption', subtitle: 'Pour une même composition', items: ['En abscisse, la longueur d’onde.', 'En ordonnée, l’absorbance.', 'Le document compare des radiations.'] },
            { title: 'Courbe d’étalonnage', subtitle: 'Pour une même longueur d’onde', items: ['En abscisse, une concentration connue.', 'En ordonnée, l’absorbance.', 'Le document relie des signaux à des concentrations.'] },
          ] },
          { type: 'p', text: 'Un pigment qui absorbe peu dans le rouge peut en transmettre beaucoup. La couleur perçue dépend des différentes radiations qui atteignent l’œil et de la lumière qui éclairait le filtre. On ne peut pas la déduire d’une seule valeur d’absorbance.' },
          { type: 'retenir', text: 'Deux graphiques peuvent avoir la même ordonnée et répondre à des questions différentes. Identifie d’abord ce qui change en abscisse.' },
        ],
      },
      {
        title: 'Lire une relation entre signal et concentration',
        blocks: [
          { type: 'p', text: 'Sur un modèle de verre teinté homogène, plus la lumière traverse de matière absorbante, plus son atténuation est importante. L’épaisseur du verre et la concentration en colorant interviennent toutes les deux.' },
          { type: 'formula', title: 'Loi de Beer-Lambert', expression: 'A = ε × ℓ × c', legend: [
            { symbol: 'ε', meaning: 'Coefficient d’absorption molaire à la longueur d’onde considérée, en L·mol^−1^·cm^−1^' },
            { symbol: 'ℓ', meaning: 'Longueur du trajet dans le milieu, en cm' },
            { symbol: 'c', meaning: 'Concentration en quantité de matière, en mol·L^−1^' },
          ] },
          { type: 'p', text: [
            'Ce modèle suppose notamment un faisceau monochromatique, un milieu homogène et une absorption qui ne change pas de nature lorsque la concentration varie. La relation est exploitée dans un domaine établi par les données.',
            'Pour une même espèce, à longueur d’onde et trajet fixés, le produit ε × ℓ est constant. L’absorbance est alors proportionnelle à c. Pour une représentation en concentration en masse, la relation reste proportionnelle pour cette espèce, avec un coefficient et une unité adaptés.',
          ] },
          { type: 'table', caption: 'Document fictif. Concentration en colorant dans des verres de même épaisseur.', head: ['Concentration en masse (mg/L)', 'Absorbance'], rows: [['0', '0,00'], ['2', '0,14'], ['4', '0,28'], ['6', '0,42'], ['8', '0,56']] },
          { type: 'example', title: 'Se placer entre deux références', text: 'Un verre du même modèle a une absorbance de 0,35. Cette valeur est à mi-chemin entre 0,28 et 0,42. Avec la relation fournie, sa concentration est donc à mi-chemin entre 4 et 6 mg/L, soit **5 mg/L**. C’est une **interpolation**.' },
          { type: 'p', text: 'Une **gamme d’étalonnage** permet de vérifier la forme de la relation dans un intervalle. Si une seule valeur de référence est disponible, un calcul par proportionnalité suppose que cette propriété et son domaine ont déjà été établis. Un point isolé ne les démontre pas.' },
          { type: 'warning', title: 'Une droite peut être décalée', text: 'Une relation expérimentale A = a × c + b avec b différent de zéro est affine. Une contribution constante du support peut par exemple décaler toutes les valeurs. Si l’on double c, l’absorbance totale ne double plus exactement.' },
          { type: 'retenir', text: 'Dans une proportionnalité, le rapport A / c est constant pour les concentrations non nulles. La droite passe par l’origine. En dehors de l’intervalle documenté, la lecture devient une extrapolation.' },
        ],
      },
      {
        title: 'Défendre une conclusion à partir des données',
        blocks: [
          { type: 'p', text: [
            'Un document peut représenter directement l’absorption de l’espèce étudiée. Dans d’autres cas, une transformation chimique produit un composé qui absorbe la lumière. On parle de **chromogène** pour désigner une substance susceptible de former un composé coloré.',
            'La désignation « dosage enzymatique » donne une information sur la transformation mise en jeu. Le mot « spectrophotométrique » indique la nature du signal lu. Les deux indications sont compatibles. Le graphique seul ne dit pas si une enzyme est intervenue.',
            'Une mesure en **point final** s’appuie sur la valeur du signal au terme défini par le document. Une étude cinétique s’intéresse à son évolution au cours du temps. Sur un même tracé, la hauteur du plateau et la pente au début de la courbe apportent des informations différentes.',
          ] },
          { type: 'example', title: 'Deux teintes, un même nombre', text: 'À 480 nm, deux encres peuvent avoir la même absorbance et des spectres très différents ailleurs. Les deux valeurs sont compatibles avec une transmission identique à 480 nm. Elles ne suffisent pas à identifier les pigments.' },
          { type: 'critique',
            title: 'Quand la droite continue au-delà des points',
            context: 'Pour une série de verres, la relation A = 0,070 × c est documentée de 0 à 8 mg/L, avec c exprimée en mg/L. Un autre verre a une absorbance de 0,84.',
            claim: 'Le calcul donne exactement 12 mg/L. La concentration est donc prouvée.',
            prompt: 'Quelle partie du raisonnement faut-il nuancer pour que la conclusion corresponde aux données ?',
            analysis: [
              'La division 0,84 / 0,070 donne bien 12. Or la valeur d’absorbance la plus élevée couverte par le document vaut 0,070 × 8 = 0,56.',
              'Le résultat de 12 mg/L suppose que la même droite reste valable au-delà de 8 mg/L. Aucune valeur du tableau ne permet de vérifier cette hypothèse.',
            ],
            rewrite: 'L’absorbance de 0,84 dépasse le domaine documenté. La prolongation du modèle donnerait 12 mg/L, mais cette extrapolation ne permet pas de confirmer la concentration.',
          },
          { type: 'retenir', text: 'Une conclusion rigoureuse distingue le signal lu, l’hypothèse qui permet le calcul et la grandeur estimée avec son unité.' },
        ],
      },
    ],
  },
  guided: {
    intro: 'Pour chaque document, précise ce que représente chaque nombre avant de t’en servir. Les valeurs sont fictives.',
    activities: [
      {
        title: 'Quel filtre laisse passer la plus grande fraction de lumière ?',
        context: 'La régie compare trois filtres de scène à une même longueur d’onde. Les trois sources ont des puissances différentes.',
        duration: '10 min',
        documents: [{
          title: 'Relevés du capteur', label: 'Document 1', source: 'Données fictives, même unité pour les deux colonnes de puissance',
          blocks: [{ type: 'table', head: ['Filtre', 'Référence', 'Lumière transmise'], rows: [['F', '60', '30'], ['G', '100', '30'], ['H', '80', '24']] }],
        }],
        questions: [
          { text: 'Quel piège y a-t-il à comparer seulement les nombres 30, 30 et 24 ?', hint: 'Compare les puissances reçues avant le passage dans chacun des filtres.', answer: 'La puissance incidente varie d’une ligne à l’autre. Un même nombre en sortie peut correspondre à deux fractions différentes de la puissance d’entrée.' },
          { text: 'Calcule les transmittances en pourcentage.', hint: 'Le numérateur correspond à la lumière qui ressort du filtre. Multiplie le rapport obtenu par 100.', answer: 'F transmet 30/60, soit 50 %. G transmet 30/100, soit 30 %. H transmet 24/80, soit aussi 30 %.' },
          { text: 'Classe les absorbances de la plus petite à la plus grande, sans calculatrice.', hint: 'Une grande fraction transmise va-t-elle avec une absorbance forte ou faible ?', answer: 'A(F) < A(G) = A(H). F transmet la plus grande fraction, G et H en transmettent la même.' },
          { text: 'Peut-on affirmer que les filtres G et H paraissent de la même couleur sous lumière blanche ?', hint: 'Combien de longueurs d’onde ont été comparées ?', answer: 'Une seule longueur d’onde est documentée. G et H peuvent transmettre différemment les autres radiations et donc avoir une apparence différente.' },
        ],
      },
      {
        title: 'À quel modèle rattacher les deux séries ?',
        context: 'Deux comptes rendus présentent des données sur un pigment dans deux supports transparents. Pour chaque série, l’épaisseur et la longueur d’onde sont constantes.',
        duration: '15 min',
        documents: [{
          title: 'Signaux fournis dans les comptes rendus', source: 'Données fictives sans dispersion', label: 'Document 2',
          blocks: [{ type: 'table', head: ['c (mg/L)', 'Série X · A', 'Série Y · A'], rows: [
            ['0', '0,00', '0,12'], ['2', '0,20', '0,32'], ['4', '0,40', '0,52'], ['6', '0,60', '0,72'],
          ] }],
        }],
        questions: [
          { text: 'Compare la variation de A entre deux concentrations successives dans les deux séries.', hint: 'Pour chaque colonne, soustrais la première valeur de la seconde puis compare avec les deux écarts suivants.', answer: 'Les concentrations augmentent de 2 mg/L à chaque fois. Dans chaque colonne, l’absorbance augmente de 0,20. Les deux droites ont donc la même pente.' },
          { text: 'Une seule série suit une relation de proportionnalité dans cet intervalle. Identifie-la et donne deux arguments numériques.', hint: 'Regarde la ligne c = 0 puis compare ce qui se passe entre 2 et 4 mg/L.', answer: 'La série X passe par l’origine. Quand c double de 2 à 4 mg/L, A double de 0,20 à 0,40. Plus généralement, le rapport vaut 0,10 L/mg à chaque concentration non nulle de X.' },
          { text: 'Une valeur de 0,42 est lue pour Y. Entre quels points se situe-t-elle et quelle concentration suggère-t-elle ?', hint: 'Utilise bien la colonne Y. Cherche les deux absorbances qui encadrent 0,42 à la même distance.', answer: '0,42 est à mi-chemin entre 0,32 et 0,52. L’interpolation entre 2 et 4 mg/L donne 3 mg/L.' },
          { text: 'Une élève propose de lire la concentration correspondant à 0,42 sur X. Quel serait l’écart avec l’estimation précédente ?', hint: 'Pour X, le rapport entre A et la valeur de c en mg/L vaut 0,10.', answer: 'Sur X, 0,42 correspondrait à 4,2 mg/L. On surestimerait la concentration de 1,2 mg/L en négligeant le décalage entre les deux séries.' },
        ],
      },
      {
        title: 'Distinguer le niveau atteint et la vitesse de variation',
        context: 'Deux affiches anciennes se colorent sous la lumière. Une médiatrice compare une reproduction P et une reproduction R à partir de mesures optiques déjà publiées.',
        duration: '15 min',
        documents: [{
          title: 'Absorbances au cours du temps', label: 'Document 3', source: 'Situation et mesures fictives',
          blocks: [{ type: 'table', head: ['Temps (min)', 'P', 'R'], rows: [
            ['0', '0,05', '0,05'], ['2', '0,25', '0,15'], ['4', '0,35', '0,25'], ['6', '0,35', '0,35'], ['8', '0,35', '0,35'],
          ] }],
        }],
        questions: [
          { text: 'Au point final choisi à 8 min, les deux signaux sont-ils distinguables avec les valeurs fournies ?', hint: 'Sélectionne uniquement la ligne correspondant au point final.', answer: 'Les deux valeurs indiquées à 8 min sont identiques et valent 0,35. Cette seule lecture ne permet pas de distinguer les deux reproductions.' },
          { text: 'Compare les variations moyennes d’absorbance par minute entre 0 et 2 min.', hint: 'Une variation se calcule en retranchant la valeur initiale. La durée de l’intervalle est de deux minutes.', answer: 'P donne (0,25 − 0,05)/2 = 0,10 min^−1^. R donne (0,15 − 0,05)/2 = 0,05 min^−1^. Le signal de P augmente deux fois plus vite en moyenne sur cet intervalle.' },
          { text: 'À partir de quel relevé le signal reste-t-il identique dans chaque série jusqu’à la fin du tableau ?', hint: 'Pars du dernier relevé et remonte jusqu’à la première valeur égale au niveau final.', answer: 'Le niveau de 0,35 est observé dès 4 min pour P et dès 6 min pour R. Le document ne permet pas de dater plus précisément le début du plateau.' },
          { text: 'La médiatrice écrit que les deux reproductions évoluent de manière identique. Propose une phrase plus précise.', hint: 'Garde la similitude qui existe à 8 min, puis cite une différence avec sa date.', answer: 'Les deux reproductions ont la même absorbance finale de 0,35, mais à 2 min celle de P atteint 0,25 contre 0,15 pour R. Les évolutions diffèrent donc au début de la période étudiée.' },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      'La transmittance est une fraction de la lumière incidente. Quand elle diminue, l’absorbance augmente.',
      'Un spectre fait varier la longueur d’onde. Une courbe d’étalonnage associe des concentrations connues à des signaux.',
      'Pour un milieu compatible avec la loi de Beer-Lambert, à épaisseur et longueur d’onde fixées, A est proportionnelle à la concentration de l’espèce absorbante.',
      'Une interpolation utilise des références qui encadrent la valeur cherchée. Une extrapolation suppose que le modèle reste valable plus loin.',
      'Le point final et la variation par unité de temps décrivent deux propriétés différentes d’un tracé.',
    ],
    method: {
      title: 'Justifier une lecture sur une courbe',
      steps: [
        'Nomme les deux grandeurs, leurs unités éventuelles et ce qui reste constant.',
        'Repère les limites de l’intervalle couvert par les références.',
        'Identifie une relation compatible avec les valeurs. Une droite décalée ne traduit pas une proportionnalité.',
        'Encadre la valeur lue, effectue le calcul si le modèle le permet et vérifie l’ordre de grandeur.',
        'Rédige une phrase donnant l’estimation, son unité et les limites de la comparaison.',
      ],
    },
    vocabulary: [
      { term: 'Transmittance', definition: 'Rapport entre la puissance lumineuse transmise et la puissance incidente à la longueur d’onde étudiée.' },
      { term: 'Absorbance', definition: 'Grandeur sans unité égale à l’opposé du logarithme décimal de la transmittance dans le modèle d’absorption.' },
      { term: 'Chromophore', definition: 'Partie d’une molécule principalement responsable d’une bande d’absorption.' },
      { term: 'Chromogène', definition: 'Substance pouvant donner naissance à un composé coloré.' },
      { term: 'Spectre d’absorption', definition: 'Représentation de l’absorption en fonction de la longueur d’onde ou de la fréquence.' },
      { term: 'Gamme d’étalonnage', definition: 'Ensemble de références de valeurs connues permettant d’étudier la relation entre une grandeur et le signal mesuré.' },
      { term: 'Interpolation', definition: 'Estimation d’une valeur à l’intérieur de l’intervalle couvert par les données.' },
      { term: 'Extrapolation', definition: 'Prolongation d’une relation au-delà du domaine couvert par les données.' },
      { term: 'Point final', definition: 'Moment défini pour lire le signal final d’une transformation.' },
      { term: 'Loi de Beer-Lambert', definition: 'Relation reliant l’absorbance à la concentration et au trajet de la lumière dans un milieu qui vérifie les hypothèses du modèle.' },
    ],
    mistakes: [
      { wrong: 'Une absorbance de 0,80 signifie que 80 % de la lumière est absorbée.', right: 'L’absorbance est logarithmique. Seule la transmittance exprimée en pourcentage indique directement une fraction de la lumière de départ.' },
      { wrong: 'Les points sont alignés. Il suffit de faire un produit en croix.', right: 'Vérifie aussi le passage par l’origine. Un décalage constant doit être pris en compte.' },
      { wrong: 'Même signal final, donc même évolution.', right: 'Une même valeur finale peut être atteinte selon des évolutions très différentes. Compare aussi les valeurs intermédiaires.' },
    ],
    quiz: [
      {
        question: 'Un filtre reçoit 80 unités de puissance lumineuse et en transmet 20. Quelle est sa transmittance ?',
        choices: ['0,20', '0,25', '0,60', '0,75'], answer: 1, studyPart: 1, questionType: 'calculs',
        explanation: 'La fraction transmise vaut 20/80 = 0,25, soit 25 %.',
        hints: ['Le nombre 20 est un signal. La référence de départ est 80 et non 100.', '', 'La différence entre les puissances donne 60 unités. Il faut ici comparer deux puissances par un rapport.', 'Cette fraction correspond à la lumière qui n’est pas transmise. La question porte sur la lumière qui ressort du filtre.'],
      },
      {
        question: 'La fraction de lumière transmise passe de 10 % à 1 %. Comment évolue l’absorbance décimale ?',
        choices: ['Elle diminue de 1.', 'Elle est divisée par dix.', 'Elle augmente de 1.', 'Elle reste constante.'], answer: 2, studyPart: 2, questionType: 'mecanismes',
        explanation: 'A vaut 1 pour T = 0,10 et 2 pour T = 0,01. Diviser la transmittance par dix ajoute une unité d’absorbance.',
        hints: ['Une fraction transmise plus faible correspond à une absorbance plus grande.', 'C’est la transmittance qui est divisée par dix. L’échelle de l’absorbance est logarithmique.', '', 'Les deux valeurs indiquent des fractions différentes de la lumière incidente. Le même signal de référence ne les rend pas égales.'],
      },
      {
        question: 'Deux films indépendants transmettent respectivement 40 % et 50 % de la lumière reçue. Quelle fraction traverse l’ensemble ?',
        choices: ['20 %', '45 %', '90 %', '10 %'], answer: 0, studyPart: 2, questionType: 'calculs',
        explanation: 'Le second film laisse passer la moitié des 40 % qui ont traversé le premier. La transmittance totale vaut 0,40 × 0,50 = 0,20.',
        hints: ['', 'Une moyenne comparerait deux mesures distinctes. Ici le même faisceau traverse les deux films à la suite.', 'La somme des pourcentages dépasse la transmission du premier film. Le second ne peut pas ajouter de lumière dans ce modèle.', 'L’écart entre 50 et 40 est de dix points. Il ne donne pas la fraction qui franchit les deux films.'],
      },
      {
        question: 'Le document porte « longueur d’onde en nm » en abscisse et « absorbance » en ordonnée. Que peut-on lire directement ?',
        choices: ['Une concentration inconnue', 'La durée d’une transformation', 'L’épaisseur du milieu', 'La position d’une bande d’absorption'], answer: 3, studyPart: 3, questionType: 'donnees',
        explanation: 'Sur ce spectre, on repère les longueurs d’onde pour lesquelles l’absorption est importante.',
        hints: ['Une valeur d’absorbance ne donne pas à elle seule une concentration. Il manque la relation qui les relie.', 'La grandeur portée en abscisse s’exprime en nanomètres, pas en unités de temps.', 'L’épaisseur peut influencer le signal, mais elle ne figure sur aucun des deux axes.', ''],
      },
      {
        question: 'Quel terme désigne la partie d’une molécule à laquelle on attribue principalement une bande d’absorption ?',
        choices: ['Un étalon', 'Un chromophore', 'Un spectre', 'Un point final'], answer: 1, studyPart: 3, questionType: 'notions',
        explanation: 'Un chromophore est la partie de la structure moléculaire associée à l’absorption considérée.',
        hints: ['Un étalon a une valeur de référence connue. Le terme recherché désigne une partie de la structure moléculaire.', '', 'Le spectre est le graphique qui rend visibles les bandes d’absorption.', 'Le point final est un repère de lecture au cours du temps. Il ne décrit pas une structure.'],
      },
      {
        question: 'Dans le modèle de Beer-Lambert, le trajet lumineux double et la concentration est divisée par deux. Le coefficient ε reste le même. Que devient A ?',
        choices: ['Elle double.', 'Elle est divisée par deux.', 'Elle est inchangée.', 'Elle est multipliée par quatre.'], answer: 2, studyPart: 4, questionType: 'mecanismes',
        explanation: 'Le produit ℓ × c reste constant puisque 2 × 0,5 = 1. Avec le même coefficient ε, l’absorbance est conservée.',
        hints: ['Tu as bien pris en compte l’épaisseur. Il faut encore appliquer le changement de concentration.', 'La baisse de concentration intervient en même temps que l’allongement du trajet.', '', 'Seul le trajet double. Le deuxième facteur est multiplié par 0,5 et non par 2.'],
      },
      {
        question: 'Pour c = 0, 2 et 4 mg/L, on lit A = 0,10, 0,30 et 0,50. Quel modèle décrit ces valeurs, c étant exprimée en mg/L ?',
        choices: ['A = 0,10 × c + 0,10', 'A = 0,10 × c', 'A = 0,20 × c + 0,10', 'A = 0,30 × c'], answer: 0, studyPart: 4, questionType: 'donnees',
        explanation: 'La variation est de 0,20 pour 2 mg/L, soit une pente de 0,10 L/mg. À c = 0, l’ordonnée vaut 0,10.',
        hints: ['', 'La pente convient, mais à c = 0 ce modèle donnerait une absorbance nulle.', 'L’écart de 0,20 est associé à un intervalle de 2 mg/L. Divise la variation du signal par cet intervalle.', '0,30 est la valeur du signal pour 2 mg/L. La pente se calcule à partir de deux variations.'],
      },
      {
        question: 'Sur un segment de droite, 3 mg/L correspondent à A = 0,24 et 7 mg/L à A = 0,56. Quelle concentration correspond à A = 0,32 ?',
        choices: ['5 mg/L', '6 mg/L', '3,5 mg/L', '4 mg/L'], answer: 3, studyPart: 4, questionType: 'calculs',
        explanation: 'L’absorbance augmente de 0,08 sur un écart total de 0,32. Un quart de l’intervalle entre 3 et 7 mg/L conduit à 4 mg/L.',
        hints: ['La valeur au milieu du segment serait A = 0,40. Le signal 0,32 est plus proche du premier repère.', 'À 6 mg/L on serait déjà aux trois quarts de l’intervalle. Compare 0,32 à la valeur de départ, 0,24.', 'L’écart de 0,08 entre le premier repère et la mesure représente un quart de l’intervalle d’absorbance. Reporte cette fraction sur les concentrations.', ''],
      },
      {
        question: 'Une unique référence de 5 mg/L donne une absorbance de 0,40. Que permet ce seul couple de valeurs ?',
        choices: ['Prouver une proportionnalité', 'Fixer un point de la relation', 'Établir la limite haute du domaine', 'Exclure tout décalage à l’origine'], answer: 1, studyPart: 4, questionType: 'demarche',
        explanation: 'Plusieurs droites et courbes passent par un même point. Il faut d’autres informations pour choisir un modèle et délimiter son domaine.',
        hints: ['Une proportionnalité impose aussi un passage par l’origine et un rapport constant. Un point ne vérifie pas ces deux propriétés.', '', 'La référence la plus élevée disponible ne renseigne pas sur ce qui se passerait à des concentrations supérieures.', 'Aucune valeur n’est donnée pour la concentration nulle. Le signal du support reste inconnu.'],
      },
      {
        question: 'Deux tracés atteignent tous deux A = 0,70 à 10 min. Quelle comparaison supplémentaire permet de discuter la rapidité au début de l’évolution ?',
        choices: ['La valeur finale écrite avec plus de décimales', 'La couleur du trait sur chaque courbe', 'Les variations de A pendant les deux premières minutes', 'La taille des graphiques imprimés'], answer: 2, studyPart: 5, questionType: 'demarche',
        explanation: 'La variation de A sur le même intervalle initial permet de comparer deux variations moyennes par unité de temps.',
        hints: ['Une précision supplémentaire à 10 min n’apporte pas de donnée sur les premières minutes.', 'La légende colorée aide à repérer les deux séries. Elle ne contient pas leur vitesse de variation.', '', 'Un changement de format peut modifier l’allure visuelle des pentes. Il faut revenir aux variations lues sur les axes.'],
      },
    ],
    exercises: [
      { title: 'Changer de référence', statement: 'Deux filtres reçoivent respectivement 150 et 240 unités de lumière et transmettent 45 et 72 unités. Compare leurs absorbances à la longueur d’onde étudiée.', answer: '45/150 et 72/240 valent tous deux 0,30. Les absorbances sont donc égales à cette longueur d’onde.' },
      { title: 'Prendre en compte un décalage', statement: 'Dans le domaine de 0 à 5 mg/L, un modèle donne A = 0,08 × c + 0,05 avec c en mg/L. Pour A = 0,37, trouve la concentration et vérifie le domaine.', answer: 'On obtient c = (0,37 − 0,05) / 0,08 = 4 mg/L. Cette valeur est comprise entre 0 et 5 mg/L.' },
      { title: 'Deux formes de graphique', statement: 'Un même pigment donne un pic sur le graphique P et une droite sur le graphique R. P porte des nm en abscisse et R des mg/L. Explique pourquoi il n’y a pas contradiction.', answer: 'P compare les absorbances à différentes longueurs d’onde. R les compare à différentes concentrations pour une même longueur d’onde. Les deux graphiques décrivent des variations différentes.' },
    ],
    selfCheck: [
      'Je sais exprimer une transmittance en fraction et en pourcentage.',
      'Je sais dire comment A varie quand T diminue.',
      'Je sais identifier un spectre et une courbe d’étalonnage à partir de leurs axes.',
      'Je sais reconnaître une proportionnalité et tenir compte d’un décalage.',
      'Je sais expliquer pourquoi une extrapolation demande une réserve.',
    ],
    sources: [
      { title: 'Biotechnologies de Première STL · Module 8, p. 18 · Éduscol', url: 'https://eduscol.education.gouv.fr/sites/default/files/document/spe645annexe222-11063862pdf-82692.pdf' },
      { title: 'Absorbance et loi de Beer-Lambert · IUPAC Gold Book', url: 'https://goldbook.iupac.org/terms/view/B00626' },
      { title: 'Transmittance · IUPAC Gold Book', url: 'https://goldbook.iupac.org/terms/view/T06484' },
      { title: 'Chromophore · IUPAC Gold Book', url: 'https://goldbook.iupac.org/terms/view/C01076' },
    ],
  },
};
