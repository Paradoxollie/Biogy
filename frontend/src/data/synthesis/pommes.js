export default {
  context: 'Une coopérative teste une enveloppe de protection. Elle envisage d’imprimer « Des pommes plus fraîches et plus fermes » sur ses cagettes.',
  prompt: 'Dans un court paragraphe argumenté, discute les deux promesses de la coopérative. Compare les résultats après 14 jours, précise une limite de l’essai et propose une formulation que les données autorisent.',
  verbs: [
    ['Discuter', 'Défends ce que les mesures permettent d’affirmer et explique ce qui reste incertain.'],
    ['Comparer', 'Donne les deux valeurs, le même indicateur et le moment de la mesure.'],
    ['Proposer', 'Termine par une phrase que la coopérative pourrait effectivement afficher.'],
  ],
  target: 1,
  choices: [
    ['Énumérer les masses et les forces des quatre cagettes.', 'Une liste décrit le tableau. La coopérative attend aussi une décision sur les mots qu’elle peut employer.'],
    ['Déterminer les qualités que B préserve mieux que A et limiter la promesse aux résultats établis.', 'Tu as repéré les deux indicateurs et la décision à prendre à partir des résultats.'],
    ['Prouver que B conserve mieux les pommes grâce à une seule mesure.', 'Tu annonces la conclusion avant de comparer. Une pesée ne permet pas de trancher sur la fermeté.'],
  ],
  documents: [
    {
      n: 1, title: 'Quatre cagettes d’une récolte',
      body: 'On répartit au hasard 24 pommes de même variété et de maturité comparable dans quatre cagettes de six. A1 et A2 utilisent le conditionnement habituel. B1 et B2 ont une enveloppe de protection. Les quatre cagettes restent 14 jours dans le même local, à la même température.',
      foot: 'Une perte d’eau peut faire baisser la masse et rider la peau. La fermeté décrit la résistance de la chair à la pénétration. La fraîcheur peut inclure plusieurs de ces propriétés.',
    },
    {
      n: 2, title: 'Masse des fruits sans emballage',
      body: 'Les six mêmes pommes sont pesées ensemble dans chaque cagette aux deux dates.',
      table: [
        ['Cagette', 'J0 (g)', 'J14 (g)'],
        ['A1', '1 000', '960'], ['A2', '1 100', '1 056'], ['B1', '1 000', '980'], ['B2', '1 100', '1 078'],
      ],
      rule: 'Perte en % = (masse initiale − masse finale) ÷ masse initiale × 100',
    },
    {
      n: 3, title: 'Aspect et fermeté à J14',
      body: 'Trois fruits sur douze ont la peau légèrement ridée dans A, contre un sur douze dans B. Une plus grande force correspond à une chair plus ferme. Le tableau donne la moyenne des six fruits de chaque cagette. La fermeté a été mesurée uniquement à J14.',
      table: [
        ['Groupe', 'Cagette 1 (N)', 'Cagette 2 (N)'],
        ['A', '71', '69'], ['B', '68', '66'],
      ],
      note: 'L’incertitude élargie sur la moyenne de chaque groupe est de 2 N. Dans cet exercice, la classe retient une différence de fermeté si les deux intervalles sont disjoints.',
    },
  ],
  plan: [
    ['Masse et aspect', 'Qu’est-ce qui a changé dans B par rapport à A ?', 'Après 14 jours, les pommes de B…'],
    ['Fermeté', 'Quel écart observes-tu et que permet la règle de comparaison ?', 'En revanche, la mesure de fermeté…'],
    ['Portée et promesse', 'D’où vient la limite de l’essai et quels mots garder sur l’étiquette ?', 'Dans les conditions de cet essai…'],
  ],
  // Document, donnée lue ou calculée, place possible dans le plan (−1 = secondaire), justification.
  facts: [
    [2, 'Les deux cagettes B perdent 2 % de leur masse, les deux A en perdent 4 %.', 0, 'Pour A1, (1 000 − 960) ÷ 1 000 × 100 = 4 %. Le calcul donne 4 % pour A2 et 2 % pour B1 et B2. Les pourcentages rendent la comparaison possible malgré les masses de départ.'],
    [2, 'A2 contient 1 056 g de fruits à J14.', -1, 'Ce chiffre isolé dépend de la masse de départ. Pour comparer A et B, rapporte chaque perte à sa masse initiale.'],
    [3, 'À J14, les intervalles de fermeté sont de 68 à 72 N pour A et de 65 à 69 N pour B.', 1, 'Les moyennes valent (71 + 69) ÷ 2 = 70 N et (68 + 66) ÷ 2 = 67 N. Avec ± 2 N, les intervalles se recouvrent de 68 à 69 N. Une supériorité reste à établir.'],
    [1, 'Une seule récolte et deux cagettes par condition ont été étudiées pendant 14 jours.', 2, 'Cette échelle limite la généralisation. La mention « dans cet essai de 14 jours » préserve cette nuance.'],
    [3, 'Une pomme sur douze est ridée dans B, contre trois sur douze dans A.', 0, 'Ce constat visuel va dans le sens des pesées. Les petits effectifs incitent à le présenter comme un indice.'],
    [1, 'Les quatre cagettes sont restées dans le même local.', -1, 'Ce choix facilite la comparaison. Dans une réponse courte sur la promesse commerciale, donne la priorité aux écarts mesurés et à leurs limites.'],
    [3, 'La fermeté initiale est inconnue.', 1, 'Même si les valeurs finales étaient bien séparées, une mesure à J14 seule ne donnerait pas la variation de fermeté de chaque groupe.'],
  ],
  weak: [
    'Les pommes de B sont deux fois plus fraîches et aussi fermes.',
    'Dans cet essai, la perte relative de masse a été divisée par deux avec B. La fermeté finale reste difficile à départager.',
    'Le facteur deux porte sur la perte de masse. La fraîcheur est plus large et le recouvrement des intervalles ne prouve pas une égalité.',
  ],
  model: [
    ['Position', 'L’enveloppe B limite la perte de masse, mais la promesse de la coopérative va trop loin.', [0, 2], 'J’annonce à la fois le bénéfice et la réserve. Le lecteur connaît déjà ma réponse.'],
    ['Preuve', 'En 14 jours, les pommes perdent 2 % de leur masse initiale avec B, contre 4 % avec A dans chaque répétition.', [0], '« Contre » rapproche deux valeurs pour le même indicateur. « En 14 jours » fixe la durée.'],
    ['Lien', 'La peau est aussi moins souvent ridée avec B, ce qui concorde avec une moindre perte d’eau.', [4], '« Concorde avec » propose une explication prudente. Aucune mesure directe de l’eau n’est fournie.'],
    ['Nuance', 'En revanche, les intervalles de fermeté de A (68 à 72 N) et de B (65 à 69 N) se recouvrent. On ne peut donc pas départager les deux groupes selon la règle retenue.', [2], 'Je cite les bornes, puis j’applique la règle de décision. Je n’affirme pas que les textures sont identiques.'],
    ['Limite', 'De plus, la fermeté initiale est inconnue et l’essai porte sur une seule récolte.', [6, 3], 'La première limite concerne une évolution, la seconde une généralisation.'],
    ['Conclusion', 'La coopérative peut donc annoncer une perte relative de masse réduite de moitié avec B lors de cet essai de 14 jours.', [0, 3], 'Je remplace les deux promesses par une affirmation mesurable, limitée à l’essai.'],
  ],
  checks: ['Je distingue perte de masse, aspect de la peau et fermeté.', 'J’explique le recouvrement des intervalles sans affirmer une égalité.', 'Je propose une mention vérifiable et limitée à cet essai.'],
  sources: ['apples'],
};
