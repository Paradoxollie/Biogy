// Sujet original. Les séries chiffrées, les coûts et les décisions sont fictifs.
// Les mêmes documents alimentent l'épreuve, l'atelier court et les impressions.
export const blueContext = 'Une entreprise commercialise une boisson bleue à la phycocyanine. Plusieurs points de vente signalent que le bleu pâlit en vitrine. Le service qualité doit contrôler la teneur initiale en pigment puis choisir un emballage adapté à la distribution.';
export const bluePrompt = 'Le directeur souhaite remplacer tous les flacons transparents par des flacons opaques. Dans un court paragraphe argumenté, discute sa proposition et recommande une stratégie pour les deux circuits de vente. Appuie-toi sur les résultats, le budget et au moins une limite de l’étude.';

export const blueDocuments = [
  {
    n: 1, title: 'Une couleur portée par une protéine',
    body: 'La C-phycocyanine est un pigment bleu présent notamment dans la spiruline. Ses chaînes d’acides aminés portent des groupes colorés appelés chromophores. Les liaisons entre acides aminés au sein d’une chaîne sont des liaisons peptidiques. Le repliement des chaînes détermine en partie l’environnement des chromophores.',
    note: 'Une modification du repliement ou du chromophore peut changer l’absorption de la lumière. Une diminution du signal bleu peut donc survenir sans disparition de toutes les chaînes protéiques. La lumière, la température et le pH peuvent modifier la stabilité de la couleur.',
    figure: 'protein', foot: 'Schéma simplifié. Le nombre de chaînes et la disposition des chromophores sont illustratifs.',
  },
  {
    n: 2, title: 'Réponse optique de deux constituants',
    body: 'La boisson contient aussi un extrait aromatique. On dispose des absorbances A de deux solutions de référence indépendantes lues dans les mêmes conditions. Une grande absorbance correspond à une faible transmission de la lumière à la longueur d’onde considérée.',
    table: [
      ['Longueur d’onde (nm)', 'Pigment seul', 'Arôme seul'],
      ['420', '0,080', '0,290'], ['500', '0,140', '0,160'], ['580', '0,380', '0,060'],
      ['620', '0,600', '0,010'], ['660', '0,220', '0,010'], ['700', '0,040', '0,010'],
    ],
    figure: 'spectrum', foot: 'Les absorbances sont sans unité. Seules les six longueurs d’onde présentées sont disponibles pour le suivi.',
  },
  {
    n: 3, title: 'Étalonnage du dosage à 620 nm',
    body: 'Pour des boissons fraîches de même composition, le service a établi une relation entre l’absorbance mesurée A et la concentration massique C en pigment intact dans la solution lue. La matrice sans pigment apporte un signal de fond constant. Il est déjà pris en compte dans le modèle.',
    table: [
      ['C (mg/L)', 'A mesurée'],
      ['0', '0,020'], ['10', '0,120'], ['20', '0,220'], ['40', '0,420'], ['60', '0,620'], ['80', '0,820'],
    ],
    rule: 'A = 0,0100 × C + 0,020',
    foot: 'Modèle validé de 0 à 80 mg/L dans la solution lue. Toutes les mesures de ce dossier sont réalisées avec le même trajet optique. Le modèle de concentration ne s’applique qu’au pigment intact à la mise en flacon.',
  },
  {
    n: 4, title: 'Contrôle d’un lot à la mise en flacon',
    body: 'À J0, le laboratoire transmet trois lectures d’un même échantillon de ce lot. La solution lue est cinq fois moins concentrée que la boisson. Le laboratoire retient la moyenne des trois lectures.',
    table: [
      ['Lecture', 'A mesurée à 620 nm'],
      ['1', '0,514'], ['2', '0,520'], ['3', '0,526'],
    ],
    note: 'Après prise en compte de toutes les sources d’incertitude, le laboratoire fournit une incertitude élargie U de 8 mg/L pour la concentration dans la boisson initiale.',
    rule: 'Spécification à J0 · de 240 à 260 mg/L, bornes incluses',
    foot: 'L’entreprise valide la teneur initiale si tout l’intervalle de mesure est dans la plage demandée. Elle la refuse si les deux intervalles sont disjoints. Dans les autres cas, elle suspend sa décision.',
  },
  {
    n: 5, title: 'Évolution de la couleur d’un même lot',
    body: 'Des flacons de ce lot sont répartis au hasard dans trois groupes de quatre. La température, le pH, le volume, la fermeture et la durée sont identiques. Les emballages diffèrent seulement par leur transmission de la lumière. T et O sont placés dans la même vitrine éclairée. D reste à l’obscurité.',
    table: [
      ['Groupe', 'J0', 'J7', 'J14'],
      ['T · transparent éclairé', '0,500', '0,435', '0,360'],
      ['O · opaque éclairé', '0,500', '0,490', '0,470'],
      ['D · transparent à l’obscurité', '0,500', '0,495', '0,480'],
    ],
    figure: 'fading',
    foot: 'Moyennes des absorbances nettes à 620 nm. Le fond de 0,020 a déjà été soustrait. La dilution est identique pour toutes les lectures. Le suivi porte sur le signal coloré, y compris si la structure du pigment a changé.',
  },
  {
    n: 6, title: 'Une règle de décision sur la couleur',
    body: 'Pour comparer les groupes, le service rapporte le signal net à J14 à celui de J0. Il fournit pour chacun des trois résultats une incertitude élargie de 3 points de pourcentage sur la part de signal conservée. Les incertitudes n’ont donc pas à être recalculées.',
    rule: 'R = (A nette à J14 ÷ A nette à J0) × 100',
    table: [
      ['Position de l’intervalle de R', 'Décision interne à J14'],
      ['Borne basse ≥ 90 %', 'Critère atteint'],
      ['Borne haute < 90 %', 'Critère non atteint'],
      ['Autres situations', 'Décision suspendue'],
    ],
    note: 'L’équipe ne retient un écart entre deux groupes que si leurs intervalles sont disjoints. Cette convention sert uniquement pour l’exercice.',
    foot: 'La couleur est le seul critère étudié à J14. Le service ne dispose ni d’un test de préférence auprès de consommateurs ni de résultats sur d’autres lots.',
  },
  {
    n: 7, title: 'Deux circuits de vente, un seul budget',
    body: 'La commande porte sur 20 000 flacons. Les conditions de vente pendant 14 jours correspondent à celles du document 5. Les magasins peuvent recevoir des emballages différents et commander par milliers.',
    table: [
      ['Circuit', 'Nombre de flacons', 'Exposition'],
      ['Vitrines', '5 000', 'Éclairées'],
      ['Casiers fermés', '15 000', 'Obscurité'],
    ],
    rule: 'Budget supplémentaire maximal · 120 € pour la commande',
    foot: 'L’emballage habituel est transparent. Passer à l’opaque coûte 18 € de plus par millier de flacons. Les frais de distribution restent inchangés.',
  },
];

export const blueSections = [
  {
    title: 'Identifier le signal à suivre', docs: [1, 2], minutes: 30,
    questions: [
      {
        skill: 'C1',
        text: 'Justifier l’appartenance de la C-phycocyanine à la famille des protéines et identifier la partie de l’édifice qui porte la couleur.',
        answer: 'La C-phycocyanine comporte des chaînes d’acides aminés unis par des liaisons peptidiques, ce qui caractérise une protéine. Les chromophores liés à ces chaînes absorbent une partie de la lumière visible et donnent sa couleur au pigment.',
        check: 'Relier la structure à la famille moléculaire, puis distinguer la chaîne de son chromophore.',
      },
      {
        skill: 'C3',
        text: 'Un commercial affirme que la perte de couleur démontre la disparition des protéines. Discuter cette affirmation à l’échelle moléculaire.',
        answer: 'Si le repliement change, l’environnement du chromophore peut changer aussi et modifier son absorption. Le chromophore lui-même peut être altéré. Dans les deux cas, des chaînes protéiques peuvent subsister malgré la perte de couleur.',
        check: 'Proposer au moins un mécanisme compatible avec la persistance des chaînes.',
      },
      {
        skill: 'C1',
        text: 'Pour le pigment seul, repérer le maximum parmi les longueurs d’onde proposées. Comparer qualitativement la transmission à cette longueur d’onde et à 700 nm.',
        answer: 'L’absorbance la plus élevée est 0,600 à 620 nm, contre 0,040 à 700 nm. Le pigment transmet donc moins de lumière à 620 nm qu’à 700 nm dans ces conditions.',
        check: 'Distinguer la grandeur sans unité de la longueur d’onde en nm et inverser le sens pour la transmission.',
      },
      {
        skill: 'C4',
        text: 'On hésite entre 500, 620 et 660 nm. Justifier le choix du service en tenant compte à la fois du pigment et de l’arôme.',
        answer: 'À 620 nm, le signal du pigment est maximal (0,600) et celui de l’arôme très faible (0,010). À 500 nm, l’arôme absorbe même davantage que le pigment (0,160 contre 0,140). À 660 nm, l’arôme reste peu gênant mais le pigment n’atteint que 0,220. Je retiens 620 nm.',
        check: 'Écarter les deux autres options en comparant la sensibilité et le risque d’interférence.',
      },
    ],
  },
  {
    title: 'Contrôler la teneur initiale', docs: [3, 4], minutes: 45,
    questions: [
      {
        skill: 'C2',
        text: 'Retrouver par le calcul la pente du modèle à partir des étalons à 10 et 60 mg/L. Préciser son unité et donner le sens de l’ordonnée à l’origine.',
        answer: 'La pente vaut (0,620 − 0,120) ÷ (60 − 10) = 0,0100 L/mg. À C = 0 mg/L, A vaut encore 0,020. Cette ordonnée à l’origine correspond au fond de la matrice sans pigment.',
        check: 'Utiliser un rapport de différences et associer le fond à la matrice.',
      },
      {
        skill: 'C2',
        text: 'Calculer l’absorbance moyenne à J0. Vérifier la possibilité d’une interpolation et déterminer la concentration dans la solution lue, puis dans la boisson.',
        answer: 'A moyenne = (0,514 + 0,520 + 0,526) ÷ 3 = 0,520. Cette valeur est encadrée par 0,420 et 0,620. C lue = (0,520 − 0,020) ÷ 0,0100 = 50,0 mg/L. La boisson contient 5 × 50,0 = 250 mg/L.',
        check: 'Vérifier le domaine sur la solution lue, soustraire le fond une seule fois et rétablir le facteur 5.',
      },
      {
        skill: 'C2',
        text: 'Un flacon contient 330 mL de boisson. Calculer la masse de pigment qu’il contient à J0 et la masse totale pour 1 000 flacons identiques, en grammes.',
        answer: '330 mL = 0,330 L. La masse vaut 250 mg/L × 0,330 L = 82,5 mg par flacon. Pour 1 000 flacons, cela représente 82 500 mg, soit 82,5 g.',
        check: 'Convertir le volume, puis la masse totale, sans réutiliser la dilution.',
      },
      {
        skill: 'C3',
        text: 'Exprimer le résultat de concentration avec son incertitude, construire l’intervalle et statuer sur la teneur du lot à J0. Discuter le cas d’un second lot à (257 ± 8) mg/L.',
        answer: 'Pour le premier lot, (250 ± 8) mg/L donne de 242 à 258 mg/L. L’intervalle entier tient entre 240 et 260 mg/L. La teneur est validée. Pour le second, de 249 à 265 mg/L, seule une partie respecte la spécification. La décision est suspendue.',
        check: 'Appliquer la règle aux deux bornes dans les deux cas. Un dépassement partiel ne suffit pas pour refuser.',
      },
    ],
  },
  {
    title: 'Interpréter les écarts de couleur', docs: [5, 6], minutes: 45,
    questions: [
      {
        skill: 'C4',
        text: 'Désigner les deux groupes à comparer pour évaluer l’effet de la lumière sur un flacon transparent, puis ceux qui renseignent sur l’effet de l’emballage en vitrine. Justifier ces deux choix.',
        answer: 'T et D sont transparents et diffèrent par leur exposition. T et O sont tous deux éclairés et diffèrent par l’opacité du flacon. La comparaison directe de O et D changerait les deux facteurs à la fois.',
        check: 'Pour chaque comparaison, nommer le facteur étudié et celui que l’on garde identique.',
      },
      {
        skill: 'C2',
        text: 'Calculer la part du signal conservée à J14 dans les trois groupes. Exprimer l’avantage de O par rapport à T en points de pourcentage.',
        answer: 'R(T) = 0,360 ÷ 0,500 × 100 = 72 %. De même, R(O) = 94 % et R(D) = 96 %. En vitrine, le gain avec O est de 94 − 72 = 22 points de pourcentage.',
        check: 'Conserver le dénominateur de J0, exploiter des signaux déjà corrigés et distinguer points et pourcentage.',
      },
      {
        skill: 'C3',
        text: 'Construire les trois intervalles de R à J14. En déduire le statut de chaque groupe au regard du critère de couleur du service qualité.',
        answer: 'Pour T, de 69 à 75 %, même la borne haute reste sous 90 %. Le critère échoue. Pour O, de 91 à 97 %, et D, de 93 à 99 %, la borne basse dépasse 90 %. Les deux groupes satisfont le critère.',
        check: 'Ajouter et retirer trois points à chaque pourcentage, puis comparer la bonne borne à 90 %.',
      },
      {
        skill: 'C3',
        text: 'Un collègue classe D devant O car sa moyenne est supérieure. Évaluer son raisonnement. Comparer ensuite O et T selon la même convention.',
        answer: 'Les intervalles de D et O se recouvrent de 93 à 97 %. La convention ne permet pas de retenir une supériorité de D. Elle ne démontre pas non plus une égalité. Les intervalles de O et T sont disjoints, avec un avantage pour O en vitrine.',
        check: 'Distinguer un classement de moyennes d’une différence établie selon la règle donnée.',
      },
    ],
  },
  {
    title: 'Évaluer la portée du résultat', docs: [1, 3, 4, 5, 6], minutes: 30,
    questions: [
      {
        skill: 'C1',
        text: 'Distinguer ce que représentent les trois lectures du document 4 et les quatre flacons par groupe du document 5. Préciser le nombre de lots indépendants dans le suivi de couleur.',
        answer: 'Les trois lectures concernent le même échantillon et renseignent sur la répétition de la lecture. Les quatre flacons correspondent à des unités distinctes soumises à une même condition. Tous viennent d’un seul lot.',
        check: 'Nommer séparément la lecture, le flacon et le lot.',
      },
      {
        skill: 'C4',
        text: 'Un élève utilise le modèle d’étalonnage à J14 pour annoncer une masse de protéine disparue. Expliquer pourquoi ce calcul ne répond pas à la question posée.',
        answer: 'Le modèle lie l’absorbance à la concentration en pigment intact à J0. Une modification du chromophore ou du repliement peut changer cette relation. Le signal net à J14 quantifie ici la couleur résiduelle. Il ne suffit pas à mesurer une perte de masse de protéine.',
        check: 'Revenir au domaine du modèle et faire le lien avec la structure moléculaire.',
      },
      {
        skill: 'C3',
        text: 'À J7, calculer la part du signal encore présente pour T. Peut-on donner avec certitude le jour exact où T franchit le seuil de 90 % ? Justifier.',
        answer: 'À J7, 0,435 ÷ 0,500 × 100 = 87 %. Le signal moyen est déjà inférieur à 90 % à J7, alors qu’il était de 100 % à J0. Les deux dates encadrent une baisse, mais aucune mesure intermédiaire ne donne le jour précis du franchissement. L’incertitude de J14 ne s’applique pas à J7.',
        check: 'Séparer la lecture à une date d’une interpolation qui supposerait un modèle temporel.',
      },
      {
        skill: 'C5',
        text: 'Rédiger trois ou quatre phrases pour le service qualité. Relier la conformité initiale, la comparaison en vitrine et la portée de l’étude. Indiquer un résultat complémentaire qui conforterait la conclusion.',
        answer: 'Le lot présente à J0 une teneur conforme de 242 à 258 mg/L compte tenu de l’incertitude. En vitrine, seul l’opaque atteint le critère de couleur à J14 avec au moins 91 % de signal conservé selon la règle retenue. L’essai porte sur un seul lot. Des résultats concordants sur d’autres lots renforceraient la recommandation.',
        check: 'Changer de grandeur entre J0 et J14, puis relier une limite à une information qui manque.',
      },
    ],
  },
];

export const blueQuestions = blueSections.flatMap(section => section.questions);
export const skills = {
  C1: 'Extraire les informations', C2: 'Calculer', C3: 'Interpréter',
  C4: 'Argumenter', C5: 'Synthétiser', C6: 'Communiquer à l’écrit',
};
