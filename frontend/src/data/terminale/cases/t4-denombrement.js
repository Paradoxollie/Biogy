export default {
  figure: {
    part: 5, model: 'park',
    title: "La bordure représente-t-elle tout le parc ?",
    instruction: "Le plan indique tous les nichoirs d’un parc. Compare la moyenne par case sur la bordure, à l’intérieur et sur l’ensemble de la carte.",
  },
  inquiry: {
    part: 5,
    paragraphs: [
      'Une moyenne calculée sur la partie observée d’un territoire peut mal représenter le territoire entier. Imaginons deux habitats occupés par des nombres différents d’oiseaux au kilomètre carré. Si les deux habitats sont également représentés dans l’étude, leur moyenne simple donne la même importance à chacun.',
      'Pour passer à l’ensemble, on peut décrire séparément des sous-ensembles appelés **strates**. On pondère ensuite la densité de chaque strate par la part de la surface qu’elle occupe. Le poids correspond alors à la place réelle de la strate dans le territoire. Cette correction reste tributaire de la qualité des observations dans chaque milieu.',
    ],
    example: ['Un total et une densité', 'Si un territoire de 4 km² porte en moyenne 6 nids par km², son effectif estimé est de 24 nids. Les km² se simplifient dans le produit. Une densité peut être décimale, même quand les éléments dénombrés sont entiers.'],
    references: [
      { title: 'Échantillonnage stratifié · Statistique Canada', url: 'https://www150.statcan.gc.ca/n1/pub/12-001-x/2019002/article/00006/02-fra.htm' },
    ],
    title: 'Combien de nids dans la réserve ?',
    context: 'Une carte distingue les prairies et les roselières. L’observatoire a consacré le même nombre de relevés à chaque habitat. Il publie ses estimations de densité pour chacun, avec l’hypothèse qu’elles représentent bien les secteurs concernés.',
    caption: 'Estimation des nids au printemps',
    head: ['Habitat', 'Surface dans la réserve', 'Densité estimée'],
    rows: [
      ['Prairie', '8 km²', '3 nids/km²'],
      ['Roselière', '2 km²', '18 nids/km²'],
    ],
    questions: [
      ['Calcule l’effectif estimé dans chaque habitat puis pour la réserve.', 'Le produit surface × densité donne un nombre de nids.', 'On estime 8 × 3 = 24 nids dans la prairie et 2 × 18 = 36 dans la roselière, soit 60 au total.'],
      ['Retrouve la densité de la réserve. Pourquoi 10,5 nids/km² serait-il trompeur ?', 'Rapporte les 60 nids à la surface totale.', '60/10 = 6 nids/km². La moyenne simple (3 + 18)/2 = 10,5 donnerait un poids de 50 % à la roselière, qui n’occupe que 20 % de la réserve.'],
      ['La carte indique ensuite que seule la bordure de la roselière était visible. Quelle hypothèse faut-il réexaminer ?', 'Un calcul pondéré compense-t-il toutes les différences d’observation ?', 'Il faut réexaminer la représentativité de la densité de 18 nids/km² pour toute la roselière. Le calcul tient compte des surfaces mais suppose que la bordure représente aussi le centre.'],
    ],
  },
  critique: {
    part: 4,
    title: 'Quelle partie du parc le relevé représente-t-il ?',
    context: 'Une ville publie la proportion d’arbres portant une plaque dans son parc. Le dossier contient deux relevés complets. Dans l’allée centrale, 18 arbres sur 20 portent une plaque. Dans les autres allées, 18 arbres sur 180 en portent une.',
    claim: 'La moyenne de 90 % et de 10 % donne 50 %. La moitié des arbres du parc portent une plaque.',
    prompt: 'Sur quelle population porte chacun de ces trois pourcentages ?',
    analysis: [
      'Les taux de 90 % et de 10 % sont exacts pour leurs zones respectives. Leur moyenne simple donne la même importance à l’allée de 20 arbres et à la zone de 180 arbres. Elle décrit une moyenne de deux taux de zone.',
      'Pour obtenir la part des **arbres** portant une plaque, chaque arbre doit compter une fois. Les deux zones disjointes couvrent le parc entier. Elles réunissent 36 arbres avec plaque sur 200 arbres au total. On obtient 36/200 = 0,18.',
    ],
    rewrite: 'Dans ce parc, 18 % des arbres portent une plaque. L’allée centrale, qui concentre la moitié des plaques sur un dixième des arbres, donne à elle seule une image trompeuse du parc.',
  },
  skill: 'Juger si un effectif observé permet une estimation à l’échelle d’un ensemble.',
  parts: [
    ['Compter sur une surface de référence',
      'Une mairie recense les arbres dans des parcs de tailles différentes. Le parc qui contient le plus d’arbres peut aussi offrir le plus de place à chacun. Pour décrire l’occupation de l’espace, on rapporte le nombre d’arbres à la surface étudiée. Le résultat est une densité, exprimée par exemple en arbres par hectare.',
      { type: 'table', head: ['Parc', 'Arbres', 'Superficie', 'Densité'], rows: [['Est', '72', '3 ha', '24 arbres/ha'], ['Ouest', '50', '1 ha', '50 arbres/ha']] },
      'Pour réunir les deux parcs, on additionne les effectifs et les surfaces. On trouve 122 arbres sur 4 ha, soit 30,5 arbres/ha. La moyenne simple des deux densités donnerait 37 arbres/ha. Elle attribuerait le même poids au petit parc et au grand.',
      { type: 'note', title: 'Une précision de langage', text: '30,5 arbres par hectare est une densité moyenne. Personne n’a compté un demi-arbre.' }],
    ['Discuter la représentativité',
      'Une photographie du bord d’un parc peut être parfaitement nette et pourtant peu représentative de l’ensemble. Si les arbres sont alignés le long des allées, un reportage qui suit les allées montre surtout les zones denses. C’est un **biais de sélection**.',
      'La **dispersion** entre secteurs fournit aussi une information. Deux parcs peuvent avoir la même densité moyenne. Dans l’un, les arbres sont répartis de façon régulière. Dans l’autre, une prairie jouxte un bosquet. La moyenne masque cette différence.',
      'Pour évaluer une affirmation, distingue la zone effectivement décrite de celle à laquelle on veut étendre le résultat. Puis cherche ce qui, dans les documents, justifie cette extension ou appelle une réserve.'],
  ],
  activity: {
    title: 'Les arbres de la cour du lycée',
    context: 'La cour est divisée en quatre secteurs de même superficie qui couvrent tout l’espace. Le journal du lycée a illustré son article avec deux images prises à l’entrée et près de la grille.',
    caption: 'Inventaire complet des arbres par secteur', graph: true,
    head: ['Secteur', 'Nombre d’arbres'], rows: [['Entrée', 14], ['Grille', 12], ['Préau', 3], ['Terrain', 1]],
    questions: [
      ['Quel est le nombre moyen d’arbres par secteur pour la cour entière ?', 'Réunis les quatre effectifs.', 'Le total vaut 14 + 12 + 3 + 1 = 30 arbres. La moyenne est 30/4 = 7,5 arbres par secteur.'],
      ['Que donnerait une estimation du total fondée uniquement sur les deux secteurs photographiés ?', 'Calcule leur moyenne puis rapporte-la aux quatre secteurs.', 'La moyenne des deux premiers secteurs est 13. Étendue à quatre secteurs, elle conduirait à 52 arbres, soit 22 de plus que l’inventaire réel.'],
      ['Une seconde photo des mêmes deux secteurs corrigerait-elle l’écart ?', 'Distingue la qualité du comptage et le choix des lieux.', 'Elle pourrait lever un doute de lecture dans ces secteurs. Le choix des deux zones les plus arborées resterait biaisé pour décrire toute la cour.'],
    ],
  },
  vocabulary: [
    ['Densité surfacique', 'Nombre d’éléments rapporté à une unité de surface.'],
    ['Biais de sélection', 'Écart systématique lié à la manière dont les éléments observés ont été choisis.'],
    ['Dispersion', 'Degré d’éloignement des valeurs les unes des autres.'],
  ],
  mistake: ['La moyenne de deux densités donne toujours la densité de l’ensemble.', 'Pour réunir deux zones, divise la somme des effectifs par la somme des surfaces.'],
  takeaway: 'Précise l’unité et la zone décrite. Une estimation sur un sous-ensemble dépend de sa représentativité.',
  exercise: ['Deux jardins', 'Un jardin de 2 ha compte 60 arbres, un autre de 6 ha en compte 90. Quelle densité obtiens-tu pour l’ensemble ?', 'Les 150 arbres occupent 8 ha. La densité moyenne vaut 18,75 arbres/ha. Le second jardin pèse trois fois plus que le premier dans ce calcul.'],
};
