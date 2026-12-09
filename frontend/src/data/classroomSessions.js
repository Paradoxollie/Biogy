// Les documents sont des jeux de données pédagogiques simulées.
export const classroomSessions = [
  {
    id: 'echelle', level: 'Première', title: 'Combien mesure cette fibre ?',
    goal: 'Passer d’une longueur mesurée sur une image à la taille réelle, puis expliquer ce qui change avec le zoom.',
    document: 'Sur une micrographie, une fibre végétale mesure 72 pixels. La barre d’échelle de 50 µm occupe 24 pixels. Une seconde version de la même image est agrandie deux fois.',
    steps: [
      { minutes: 8, group: 'Individuellement', title: 'Repérer les deux longueurs', task: 'Dessine un segment pour la fibre et un autre pour la barre. Annote chacun en distinguant pixels et micromètres.', trace: 'Deux segments annotés et la grandeur recherchée avec son unité.' },
      { minutes: 17, group: 'En binôme', title: 'Établir la proportion', task: 'Écris le rapport entre les deux longueurs en pixels. Utilise-le pour calculer la longueur réelle de la fibre. Explique à ton binôme ce que représente chaque nombre.', trace: 'Une ligne de calcul avec les unités et une phrase de réponse.' },
      { minutes: 15, group: 'En classe entière', title: 'Mettre le résultat à l’épreuve', task: 'Refais le calcul sur l’image agrandie. Un élève annonce une fibre deux fois plus longue. Prépare une objection fondée sur tes deux calculs.', trace: 'Les deux calculs et une règle pour lire une barre d’échelle après un zoom.' },
    ],
    feedback: 'La fibre occupe trois fois la longueur de la barre. Sa taille réelle vaut 72 ÷ 24 × 50 = 150 µm. Après le zoom, le rapport vaut 144 ÷ 48 = 3. La fibre mesure toujours 150 µm. Vérifier que les deux longueurs en pixels proviennent de la même version de l’image.',
    resources: [['Revoir les échelles', '/apprendre/premiere/bbd-information-communication/bbd-4-utiliser-echelle'], ['Mesurer sur une image', '/laboratoire/entrainement/barre-echelle']],
  },
  {
    id: 'mesures', level: 'Première', title: 'Peut-on se fier à la moyenne ?',
    goal: 'Distinguer la dispersion d’une série de mesures et l’écart de sa moyenne à une référence.',
    document: 'Une masse de référence vaut 10,00 g. L’équipe A relève 9,79 g, 9,80 g et 9,81 g. L’équipe B relève 9,90 g, 10,00 g et 10,10 g.',
    steps: [
      { minutes: 8, group: 'Individuellement', title: 'Comparer à première vue', task: 'Quelle équipe obtient les valeurs les plus proches entre elles ? Quelle série semble la mieux centrée sur la référence ? Justifie tes deux choix.', trace: 'Deux prévisions à vérifier.' },
      { minutes: 20, group: 'En binôme', title: 'Calculer les deux indicateurs', task: 'Pour chaque série, calcule la moyenne, puis l’étendue (maximum moins minimum). Compare chaque moyenne à la référence.', trace: 'Un tableau avec la moyenne, l’étendue et l’écart absolu à la référence, en grammes.' },
      { minutes: 12, group: 'En classe entière', title: 'Conseiller une autre équipe', task: 'Une équipe veut utiliser uniquement la moyenne pour présenter son travail. Rédige une réponse de trois phrases en citant au moins deux valeurs.', trace: 'Une conclusion argumentée et une limite liée au petit nombre de pesées.' },
    ],
    feedback: 'A donne une moyenne de 9,80 g et une étendue de 0,02 g. B donne 10,00 g et 0,20 g. Les écarts absolus des moyennes à la référence valent 0,20 g et 0,00 g. A est ici moins dispersée ; la moyenne de B est ici plus proche de la référence. Trois pesées seules ne caractérisent pas durablement un instrument.',
    resources: [['Revoir la métrologie', '/apprendre/premiere/module-c-mesures'], ['Comparer deux séries', '/laboratoire/entrainement/repetabilite'], ['Préparer le TP de métrologie des pipettes', '/laboratoire/at5-metrologie-pipettes']],
  },
  {
    id: 'etalonnage', level: 'Terminale', title: 'Quelle concentration annoncer ?',
    goal: 'Exploiter une gamme étalon, revenir à la boisson initiale et repérer la limite d’une interpolation.',
    document: 'Pour des solutions étalons à 0, 1, 2, 3 et 4 mg/L de colorant, les absorbances valent respectivement 0,00, 0,15, 0,30, 0,45 et 0,60. Une boisson diluée d’un facteur 4 donne une absorbance de 0,45.',
    steps: [
      { minutes: 12, group: 'En binôme', title: 'Construire la référence', task: 'Place les cinq points sur papier. Nomme les axes, indique les unités et décris la relation entre absorbance et concentration.', trace: 'Un graphique légendé et le domaine de concentration couvert par les étalons.' },
      { minutes: 18, group: 'Individuellement', title: 'Remonter à la boisson', task: 'Lis la concentration de la boisson diluée. Retrouve celle de la boisson initiale et explique dans quel sens intervient le facteur 4.', trace: 'Deux concentrations explicitement attribuées à leur échantillon.' },
      { minutes: 15, group: 'En classe entière', title: 'Décider pour une seconde mesure', task: 'Une autre boisson donne une absorbance de 0,75. La droite semble se prolonger. Peut-on annoncer une concentration avec cette gamme ? Propose une façon de vérifier.', trace: 'Une décision et le critère chiffré qui la justifie.' },
    ],
    feedback: 'Pour la première boisson, 0,45 correspond à 3 mg/L après dilution. La concentration initiale vaut 4 × 3 = 12 mg/L. Pour la seconde, 0,75 dépasse l’absorbance maximale des étalons (0,60). Une mesure sur une dilution adaptée, dans le domaine étalonné, permettrait de conclure en tenant compte du facteur de dilution.',
    resources: [['Revoir les concentrations', '/apprendre/terminale/t8-concentration'], ['Lire un étalonnage', '/laboratoire/entrainement/etalonnage']],
  },
  {
    id: 'argumenter', level: 'Terminale', title: 'Peut-on valider ce lot ?',
    goal: 'Défendre une décision en reliant un résultat, son incertitude et une règle de décision explicite.',
    document: 'Un cahier des charges pédagogique fixe une teneur maximale de 5,0 g/L. La mesure donne (4,8 ± 0,3) g/L. Règle de cet exercice : accepter si tout l’intervalle est au plus à 5,0 g/L ; refuser si tout l’intervalle dépasse 5,0 g/L ; dans les autres cas, la décision est indéterminée.',
    steps: [
      { minutes: 10, group: 'Individuellement', title: 'Représenter le résultat', task: 'Trace un axe gradué en g/L. Place la mesure, les deux bornes de son intervalle et le seuil du cahier des charges.', trace: 'Un axe où les trois valeurs de mesure et le seuil sont identifiés.' },
      { minutes: 20, group: 'En binôme', title: 'Confronter deux avis', task: '« Le lot passe, car 4,8 est inférieur à 5,0. » « Il faut le refuser puisque la borne haute dépasse 5,0. » Examine ces deux avis, puis applique la règle du document.', trace: 'Deux objections et une décision justifiée par les deux bornes.' },
      { minutes: 15, group: 'À l’oral', title: 'Présenter une décision révisée', task: 'Présente ta décision en une minute. Applique ensuite la même règle à une seconde mesure indépendante de (4,7 ± 0,2) g/L. Indique précisément ce qui fait changer la décision.', trace: 'Une conclusion pour chaque résultat et une phrase de comparaison.' },
    ],
    feedback: 'Le premier intervalle va de 4,5 à 5,1 g/L et chevauche le seuil de 5,0 g/L. Selon la règle donnée, la décision est indéterminée. Le second s’étend de 4,5 à 4,9 g/L. Il est entièrement sous le seuil et permet d’accepter selon cette même règle.',
    resources: [['S’entraîner au contrôle qualité', '/laboratoire/entrainement/controle-qualite'], ['Poursuivre avec le dossier bac', '/bac']],
  },
];
