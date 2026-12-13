export default {
  context: 'La cantine du lycée envisage de passer du pot P au pot Q. Une affiche annonce déjà « Deux fois moins de plastique et tous les pots au compost du lycée ! »',
  prompt: 'Dans un court paragraphe argumenté destiné au conseil de la vie lycéenne, discute les deux affirmations de l’affiche. Justifie ton avis par une comparaison chiffrée et par les conditions locales de traitement. Propose un message plus rigoureux.',
  verbs: [
    ['Discuter', 'Examine chacune des deux promesses. Distingue ce qui est établi de ce qui demanderait une autre preuve.'],
    ['Justifier', 'Compare des masses pour un même service, puis vérifie où le pot pourra réellement aller.'],
    ['Proposer', 'Rédige une phrase compréhensible par les élèves qui liront l’affiche.'],
  ],
  target: 0,
  choices: [
    ['Comparer masse totale et part d’origine fossile, puis vérifier si le lycée peut réellement composter Q.', 'Tu distingues le matériau, sa provenance et sa fin de vie. Ta réponse pourra corriger les deux parties de l’affiche.'],
    ['Choisir le pot qui contient la plus forte proportion de matière d’origine végétale.', 'Ce seul pourcentage ne donne ni la masse de plastique utilisée ni le devenir du pot dans ce lycée.'],
    ['Démontrer que le nouveau pot est meilleur pour l’environnement dans tous les cas.', 'Le dossier ne décrit pas l’ensemble du cycle de vie. Ramène la conclusion aux deux promesses vérifiables.'],
  ],
  documents: [
    {
      n: 1, title: 'Deux mots pour deux propriétés',
      body: 'Dans ce dossier, « biosourcé » indique qu’une partie de la matière plastique provient de la biomasse, par exemple de l’amidon végétal. La part biosourcée est donnée en pourcentage de la masse du pot. Elle reste de la matière plastique.',
      note: 'La compostabilité décrit le comportement d’un matériau dans des conditions définies. Une aptitude au compostage industriel ne garantit pas la dégradation dans un composteur de proximité.',
      foot: 'Le dossier ne fournit aucun bilan des transports, de la fabrication, de l’énergie ou des émissions sur le cycle de vie.',
    },
    {
      n: 2, title: 'Fiche des deux fabricants',
      body: 'Le service compare 1 000 pots de même contenance pour servir 1 000 desserts. Les couvercles sont identiques et exclus de la comparaison. Les pots sont entièrement en plastique. Toute la part qui ne provient pas de la biomasse est d’origine fossile.',
      table: [
        ['Pot', 'Masse par pot', 'Part biosourcée', 'Contenance'],
        ['P · actuel', '12 g', '0 %', '125 mL'], ['Q · proposé', '15 g', '60 %', '125 mL'],
      ],
      foot: 'Pour passer des grammes aux kilogrammes, divise par 1 000.',
    },
    {
      n: 3, title: 'Document du gestionnaire du lycée',
      body: 'Pour Q, le fabricant dispose d’une attestation de compostabilité uniquement en installation industrielle. Le prestataire du lycée ne collecte aucun emballage pour cette filière.',
      rule: 'Le composteur du lycée accepte les restes de fruits et légumes. Aucun emballage n’y est admis.',
      foot: 'L’intendance précise que la distribution des desserts a lieu à 12 h 15 et qu’une consigne de tri est affichée près des bacs.',
    },
  ],
  plan: [
    ['Quantité et origine', 'Pour 1 000 pots, quelles masses baissent et lesquelles augmentent ?', 'Pour le même nombre de desserts…'],
    ['Fin de vie', 'Quel traitement est attesté et lequel est disponible au lycée ?', 'Par ailleurs, la compostabilité…'],
    ['Nouvelle affiche', 'Quelle promesse précise peut-on maintenir sans aller au-delà des données ?', 'Je proposerais d’annoncer…'],
  ],
  facts: [
    [3, 'Q est attesté compostable uniquement en installation industrielle. Le lycée ne dispose pas de cette filière.', 1, 'Une possibilité technique n’est utile ici que si la filière existe. Au lycée, les emballages ne sont pas admis dans le composteur.'],
    [2, 'Les deux pots ont une contenance de 125 mL.', -1, 'Ce point rend la comparaison équitable. Dans un paragraphe court, « pour 1 000 desserts » suffit à rappeler le service rendu.'],
    [2, 'Pour 1 000 desserts, la masse totale passe de 12 à 15 kg de plastique.', 0, 'Chaque pot Q pèse 15 g. Pour 1 000 pots, cela donne 15 000 g, soit 15 kg. La variation est de +3 kg, donc de +25 % par rapport à P.'],
    [1, 'Aucun bilan complet du cycle de vie n’est fourni.', 2, 'Une baisse de la quantité de matière fossile ne suffit pas à conclure sur l’impact global. Limite la nouvelle affiche aux indicateurs disponibles.'],
    [2, 'Pour 1 000 desserts, la masse de plastique d’origine fossile passe de 12 à 6 kg.', 0, 'Il reste 40 % d’origine fossile dans Q. Pour 1 000 pots, cela donne 15 kg × 0,40 = 6 kg, soit la moitié des 12 kg de P.'],
    [3, 'La distribution a lieu à 12 h 15.', -1, 'L’horaire est exact. Il ne change ni les masses ni les conditions de compostage.'],
    [1, 'La part biosourcée renseigne sur l’origine de la matière. La compostabilité dépend de conditions de traitement.', 1, 'Cette distinction explique pourquoi le pourcentage d’origine végétale ne justifie aucune consigne de compostage.'],
  ],
  weak: [
    'Comme Q est naturel à 60 %, il pollue moins et on peut le composter.',
    'Q contient 60 % de matière biosourcée. Seul le compostage industriel est attesté et cette filière est absente au lycée.',
    'Le lien introduit par « comme » suppose une causalité absente du dossier. Les mots « naturel » et « pollue moins » masquent les propriétés réellement étudiées.',
  ],
  model: [
    ['Position', 'L’affiche confond la quantité de plastique avec l’origine de la matière et promet une filière indisponible au lycée.', [0, 2, 4], 'J’annonce les deux problèmes dans l’ordre où je vais les traiter.'],
    ['Preuve', 'Pour 1 000 desserts, les pots Q représentent 15 kg de plastique, contre 12 kg pour P, soit une hausse de 25 %.', [2], 'J’utilise une même base de comparaison et je précise le sens de la variation.'],
    ['Distinction', 'En revanche, la part d’origine fossile de Q correspond à 40 % de sa masse, soit 6 kg au lieu de 12 kg.', [4], '« En revanche » rend visible le changement de grandeur. La division par deux porte seulement sur la masse d’origine fossile.'],
    ['Application', 'L’origine végétale d’une partie du plastique ne détermine pas sa fin de vie. Seul le compostage industriel est attesté pour Q et le lycée n’a pas accès à cette filière.', [6, 0], 'Je passe de la définition au cas particulier du lycée et j’explique pourquoi la consigne est impossible.'],
    ['Limite', 'Sans bilan du cycle de vie, le bénéfice environnemental global reste à établir.', [3], 'Je marque la frontière entre une quantité mesurée et un jugement global.'],
    ['Conclusion', 'Je propose d’afficher « Avec Q, deux fois moins de plastique d’origine fossile par dessert. Aucun pot dans le composteur du lycée. »', [4, 0], 'La formulation corrige les deux promesses. Elle indique aussi aux élèves ce qu’il faut faire.'],
  ],
  checks: ['Je compare les masses totale et fossile pour le même nombre de pots.', 'Je distingue origine du matériau, compostabilité et filière locale.', 'Mon affiche donne une consigne applicable et évite un bilan environnemental général.'],
  sources: ['pots'],
};
