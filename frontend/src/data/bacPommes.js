export const appleQuestions = [
  {
    id: 'groupes', title: 'Construire la comparaison', points: 2,
    task: 'Identifie le groupe témoin. Explique pourquoi on a réparti au hasard les fruits d’une même récolte et placé les quatre cagettes dans le même local.',
    answer: 'Les cagettes A1 et A2, dans le conditionnement habituel, servent de témoin. La répartition aléatoire réduit le risque d’attribuer au conditionnement une différence de maturité initiale. La durée et le local communs rendent les conditions de stockage comparables.',
    criteria: ['J’identifie A comme le témoin et je justifie ce choix.', 'J’explique l’intérêt de contrôler la récolte, la maturité de départ ou les conditions du local.'],
  },
  {
    id: 'masse', title: 'Rapporter chaque perte à la masse initiale', points: 2,
    task: 'Calcule la perte de masse en pourcentage pour les quatre cagettes. Compare A et B en points de pourcentage.',
    answer: 'A1 perd 40/1 000 × 100 = 4,0 % et A2 perd 44/1 100 × 100 = 4,0 %. B1 perd 20/1 000 × 100 = 2,0 % et B2 perd 22/1 100 × 100 = 2,0 %. Dans ces deux répétitions, B perd 2 points de pourcentage de moins que A, soit une perte relative divisée par deux.',
    criteria: ['Je rapporte la perte de chaque cagette à sa propre masse initiale.', 'Je trouve 4 % pour A et 2 % pour B et j’exprime l’écart en points.'],
  },
  {
    id: 'texture', title: 'Interpréter la fermeté', points: 2,
    task: 'Calcule la force moyenne de chaque condition au jour 14. Quel groupe est le plus ferme d’après les valeurs centrales ? Compare ce résultat à celui des pesées.',
    answer: 'Chaque cagette compte le même nombre de fruits. Pour A, (71 + 69)/2 = 70 N ; pour B, (68 + 66)/2 = 67 N. La valeur centrale de A est plus élevée de 3 N. B a mieux conservé la masse des pommes, mais sa fermeté mesurée est légèrement plus faible.',
    criteria: ['Je trouve 70 N et 67 N et je relie une force plus élevée à une chair plus ferme.', 'Je distingue la conservation de la masse et la fermeté de la chair.'],
  },
  {
    id: 'incertitude', title: 'Examiner la solidité de l’écart', points: 2,
    task: 'Donne les intervalles associés aux deux forces moyennes. Selon la règle du document 3, que peut-on affirmer sur l’écart de fermeté ?',
    answer: 'A : 70 ± 2 N, soit [68 ; 72] N. B : 67 ± 2 N, soit [65 ; 69] N. Les intervalles se recouvrent de 68 à 69 N. Selon la règle de comparaison adoptée par la classe, la supériorité de A en fermeté reste à confirmer. Ce résultat ne démontre pas non plus une fermeté identique.',
    criteria: ['Je donne les deux intervalles avec leur unité.', 'J’identifie leur recouvrement et formule la limite de la comparaison.'],
  },
  {
    id: 'recommandation', title: 'Conseiller la coopérative', points: 2,
    task: 'La coopérative veut écrire « B garde les pommes plus fraîches ». En quatre lignes, propose une formulation que les résultats justifient et indique une prochaine vérification.',
    answer: '« Dans notre essai de 14 jours, les pommes du conditionnement B ont perdu 2 % de leur masse initiale, contre 4 % pour A. » On relève aussi moins de fruits ridés dans B. La fermeté finale reste difficile à départager et sa valeur initiale est inconnue. On pourrait répéter la comparaison sur davantage de cagettes et mesurer la fermeté de fruits comparables dès le premier jour.',
    criteria: ['Je propose une conclusion limitée à l’indicateur, à la durée et aux lots effectivement suivis.', 'Je propose une vérification qui répond à une limite de l’essai.'],
  },
];
