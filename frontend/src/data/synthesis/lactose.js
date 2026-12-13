export default {
  context: 'Une laiterie a traité un lot de lait avec de la lactase. Le responsable de production estime que la forte baisse du lactose suffit pour autoriser le départ du lot.',
  prompt: 'Rédige un court paragraphe argumenté pour la responsable qualité. Explique en quoi les résultats soutiennent l’efficacité de la lactase, puis détermine si elle peut accepter le lot au regard de sa règle de décision. Justifie la suite à donner.',
  verbs: [
    ['Expliquer', 'Relie le rôle de l’enzyme à une comparaison avec le témoin.'],
    ['Déterminer', 'Applique la règle à l’intervalle du résultat final.'],
    ['Justifier', 'Fais découler la décision et la suite proposée des résultats obtenus.'],
  ],
  target: 2,
  choices: [
    ['Calculer la baisse de lactose puis valider le départ si elle dépasse 90 %.', 'Le seuil de 90 % ne figure pas dans le cahier des charges. Une baisse relative et une limite en g/L répondent à deux questions différentes.'],
    ['Décrire le rôle de la lactase et les produits formés.', 'Ce savoir explique le traitement. Il te reste à exploiter le témoin et à rendre ta décision sur le lot.'],
    ['Évaluer l’effet du traitement avec le témoin, puis confronter le résultat et son incertitude au seuil.', 'Tu distingues l’efficacité du traitement de la décision sur ce lot. Chaque question a sa propre preuve.'],
  ],
  documents: [
    {
      n: 1, title: 'Que suit le dosage ?',
      body: 'La lactase catalyse l’hydrolyse du lactose en glucose et en galactose. Le dosage mesure spécifiquement le lactose restant. Dans la gamme de 0 à 5 g/L, l’absorbance A, sans unité, dépend de la concentration C en lactose de la solution lue, en g/L.',
      rule: 'A = 0,200 × C + 0,020',
    },
    {
      n: 2, title: 'Échantillons provenant du même lot',
      body: 'Le lait traité et le témoin sont conservés dans les mêmes conditions pendant la même durée. Le témoin ne reçoit pas de lactase. Chaque échantillon de lait est dilué dix fois avant la mesure.',
      table: [
        ['Échantillon dilué', 'Absorbance A'],
        ['Lait initial', '0,900'], ['Lait traité en fin de suivi', '0,060'], ['Témoin en fin de suivi', '0,880'],
      ],
      foot: 'Pour retrouver la concentration dans le lait, multiplie la concentration de la solution lue par le facteur de dilution.',
    },
    {
      n: 3, title: 'Cahier des charges interne',
      body: 'Le maximum fixé par cette laiterie fictive est de 2,2 g/L. L’incertitude élargie sur la concentration finale du lait traité est de 0,4 g/L. Elle s’applique au résultat dans le lait, après prise en compte de la dilution.',
      table: [
        ['Position de l’intervalle de mesure', 'Décision'],
        ['Tout l’intervalle est à 2,2 g/L ou moins', 'Accepter'],
        ['Tout l’intervalle est au-dessus de 2,2 g/L', 'Refuser'],
        ['Autres situations', 'Suspendre la décision'],
      ],
    },
  ],
  plan: [
    ['Action de la lactase', 'Pourquoi la teneur en lactose doit-elle changer ?', 'La lactase catalyse…'],
    ['Effet observé', 'Qu’apporte la comparaison avec le témoin en fin de suivi ?', 'À durée égale, le lait traité…'],
    ['Décision sur le lot', 'Quelle borne pose difficulté et que proposer à la responsable ?', 'Cependant, selon le cahier des charges…'],
  ],
  additionalDocs: { 0: [1], 2: [1], 4: [1, 2] },
  facts: [
    [2, 'Le témoin sans lactase contient encore 43,0 g/L de lactose à la fin.', 1, 'Le calcul donne (0,880 − 0,020) ÷ 0,200 × 10 = 43,0 g/L. La durée seule s’accompagne d’une faible variation dans le témoin.'],
    [1, 'La lactase transforme le lactose en glucose et en galactose. Le dosage cible le lactose.', 0, 'Ces deux faits relient le mécanisme de l’enzyme à la baisse du signal attendu.'],
    [2, 'Le lait initial contient 44,0 g/L et le lait traité 2,0 g/L en fin de suivi.', 1, 'Dans le lait, C = (A − 0,020) ÷ 0,200 × 10. La baisse relative vaut (44,0 − 2,0) ÷ 44,0 × 100 ≈ 95,5 %.'],
    [1, 'Quand C vaut zéro, l’absorbance vaut 0,020.', -1, 'Le fond est indispensable pour le calcul. Dans la synthèse, le résultat corrigé et son sens sont plus utiles que le détail de l’étalonnage.'],
    [3, 'Avec 2,0 ± 0,4 g/L, l’intervalle de mesure va de 1,6 à 2,4 g/L.', 2, 'La borne basse est admissible, la borne haute dépasse 2,2 g/L. La valeur centrale seule ne permet pas de décider.'],
    [2, 'Le facteur de dilution est identique pour les trois échantillons.', -1, 'Cette donnée sert à retrouver les concentrations. La recopier sans exploiter les valeurs finales apporte peu à l’argumentation.'],
    [3, 'L’acceptation impose que tout l’intervalle soit inférieur ou égal à 2,2 g/L.', 2, 'Le critère porte sur tout l’intervalle. Si une partie seulement le respecte, la décision reste en suspens.'],
  ],
  weak: [
    'Le résultat est bon parce que 2 est plus petit que 2,2, donc on laisse partir le lait.',
    'La valeur de 2,0 g/L est sous le seuil, mais la borne haute atteint 2,4 g/L. L’acceptation reste en suspens.',
    '« Bon » ne précise aucun critère. Nomme les grandeurs, indique leur unité et applique la règle à l’intervalle entier.',
  ],
  model: [
    ['Position', 'Le traitement réduit fortement la teneur en lactose, mais l’acceptation du lot reste incertaine.', [2, 4], 'J’annonce deux conclusions distinctes. Le mot « mais » prévient que la première ne suffit pas pour décider.'],
    ['Mécanisme', 'La lactase hydrolyse le lactose en glucose et en galactose, ce qui diminue la quantité de lactose détectable.', [1], 'Je relie un concept de biochimie à la grandeur effectivement suivie.'],
    ['Preuve', 'La concentration passe de 44,0 à 2,0 g/L dans le lait traité, soit une baisse d’environ 95,5 %.', [2], 'Le pourcentage donne l’ampleur de la variation. Les valeurs en g/L serviront à discuter le seuil.'],
    ['Lien', 'Or le témoin sans lactase contient encore 43,0 g/L en fin de suivi. Cette comparaison soutient l’effet de l’enzyme.', [0, 2], 'J’explique l’utilité du témoin au lieu de laisser le lecteur interpréter seul sa valeur.'],
    ['Nuance', 'Avec l’incertitude, l’intervalle du lait traité va de 1,6 à 2,4 g/L. Il chevauche donc le seuil interne de 2,2 g/L.', [4, 6], 'La borne basse empêche de conclure au refus, la borne haute empêche de valider le lot.'],
    ['Conclusion', 'Je recommande de suspendre la décision et de demander une mesure plus précise pour tenter de trancher.', [4, 6], 'Je propose une action qui répond à la source de l’indécision, sans garantir le prochain résultat.'],
  ],
  checks: ['J’explique l’action de la lactase et le rôle du témoin.', 'Je compare les deux bornes de mesure au seuil en g/L.', 'Je distingue l’efficacité du traitement de l’acceptation du lot.'],
  sources: ['lactose'],
};
