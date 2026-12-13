import { blueContext, bluePrompt, blueDocuments } from './blueExam';

export default {
  context: blueContext,
  prompt: bluePrompt,
  // Les documents utiles gardent les mêmes numéros que dans le bac blanc complet.
  documents: blueDocuments.filter(({ n }) => n >= 5).map(doc => ({
    ...doc,
    // Version à distribuer sur une feuille recto verso. Les tableaux et
    // règles sont identiques au sujet long.
    short: {
      5: {
        body: 'Quatre flacons par groupe, un seul lot. T et O sont dans la même vitrine éclairée, D reste dans le noir. Les autres conditions sont identiques.',
        foot: 'Absorbances nettes moyennes à 620 nm. Même dilution, fond déjà soustrait. Cet indicateur suit la couleur.',
      },
      6: {
        body: 'Le pourcentage de signal conservé à J14 est donné avec une incertitude élargie de 3 points pour chaque groupe.',
        note: '', foot: 'Seule la couleur est étudiée, sans test de préférence auprès des clients.',
      },
      7: {
        body: 'La commande peut être répartie par milliers. Les conditions de vente sur 14 jours sont celles du document 5.',
        foot: 'Par rapport au transparent, l’opaque coûte 18 € de plus par millier. Autres coûts inchangés.',
      },
    }[doc.n],
  })),
  verbs: [
    ['Discuter', 'Examine l’intérêt du flacon opaque et vérifie si le remplacement général est justifié.'],
    ['Recommander', 'Prends une décision pour les vitrines et une pour les casiers.'],
    ['S’appuyer sur les résultats', 'Mobilise le critère à J14, le budget et la portée de l’étude.'],
  ],
  target: 1,
  choices: [
    ['Classer les trois moyennes à J14 et choisir la valeur la plus élevée pour tous les magasins.', 'La meilleure moyenne vient d’une condition de vente particulière. On doit aussi pouvoir répondre aux besoins des vitrines.'],
    ['Confronter chaque circuit au critère de couleur, chiffrer les options et recommander une solution faisable.', 'Le directeur attend un arbitrage pour deux usages. Garde aussi une limite sur la portée de l’essai.'],
    ['Recalculer la teneur en protéine à J14 afin de vendre le plus de pigment possible.', 'Le suivi à J14 porte sur la couleur. La question concerne les emballages, le coût et les conditions de vente.'],
  ],
  plan: [
    ['Vitrines', 'Quelle option respecte le critère de couleur sous éclairage ?', 'En vitrine, à J14…'],
    ['Casiers et limite', 'Une protection supplémentaire est-elle justifiée dans le noir ? Jusqu’où généraliser ?', 'Dans les casiers fermés…'],
    ['Budget et choix', 'Combien coûtent les deux options et laquelle répond à la commande ?', 'Pour 20 000 flacons…'],
  ],
  additionalDocs: { 1: [6], 3: [5], 5: [5], 6: [5] },
  facts: [
    [7, 'L’opaque pour tous coûterait 360 € de plus, pour un budget de 120 €.', 2, 'Vingt milliers à 18 € donnent 360 €. La généralisation est hors budget, même si la protection est utile en vitrine.'],
    [5, 'En vitrine, le signal conservé à J14 vaut 72 % avec T et 94 % avec O.', 0, 'On compare l’emballage à éclairage identique. Pour O, 0,470 ÷ 0,500 × 100 = 94 %. Le gain atteint 22 points de pourcentage.'],
    [5, 'L’absorbance nette moyenne de T vaut 0,435 à J7.', -1, 'La valeur renseigne sur l’évolution. La commande porte sur 14 jours, donc privilégie la comparaison à J14.'],
    [6, 'Pour D, de 93 à 99 % du signal est conservé selon l’intervalle à J14. La borne basse dépasse 90 %.', 1, 'Avec le document 5, on obtient 0,480 ÷ 0,500 × 100 = 96 %. Retirer et ajouter 3 points donne l’intervalle. Le transparent convient dans les casiers fermés.'],
    [7, 'Réserver l’opaque aux 5 000 flacons de vitrine coûte 90 € de plus.', 2, 'Cinq milliers à 18 € donnent 90 €. Cela laisse 30 € de marge sur le budget supplémentaire.'],
    [6, 'À J14, la borne haute de T vaut 75 % et la borne basse de O vaut 91 % pour un seuil de 90 %.', 0, 'En combinant les documents 5 et 6, T échoue même dans le cas le plus favorable de l’intervalle, tandis que O atteint le critère sur tout le sien.'],
    [6, 'Les résultats portent sur un seul lot et sur le signal coloré.', 1, 'La recommandation vaut dans ces conditions. Il manque, par exemple, des résultats sur d’autres lots ou une appréciation visuelle par les clients.'],
    [5, 'Le pH et la température sont identiques dans les trois groupes.', -1, 'C’est un argument de comparabilité utile pour la partie I. Dans la synthèse, la priorité est d’étayer le choix pour chacun des deux circuits.'],
  ],
  weak: [
    'L’opaque est meilleur donc il en faut partout, même si c’est cher.',
    'L’opaque préserve 94 % du signal en vitrine contre 72 % avec le transparent. Le réserver aux vitrines limite le surcoût à 90 €, sous le plafond de 120 €.',
    '« Meilleur » doit préciser le critère et le circuit. Chiffre le surcoût et confronte-le au budget avant de recommander l’option.',
  ],
  model: [
    ['Position', 'Je réserverais les flacons opaques aux vitrines et garderais les transparents dans les casiers fermés.', [1, 3, 4], 'J’énonce un choix pour chacun des circuits. Il faudra prouver qu’il est à la fois efficace et finançable.'],
    ['Preuve', 'En vitrine, le signal coloré conservé à J14 atteint 94 % avec l’opaque contre 72 % avec le transparent.', [1], 'Je compare les deux flacons dans le même environnement en précisant l’indicateur et la durée.'],
    ['Interprétation', 'Même avec l’incertitude, seul l’opaque y satisfait le critère de 90 %, avec une borne basse de 91 %.', [5], '« Y » renvoie à la vitrine. La borne basse permet de décider pour O, la borne haute de T est de 75 %.'],
    ['Autre circuit', 'À l’obscurité, le transparent suffit puisque son intervalle s’étend de 93 à 99 %.', [3], 'Le second circuit possède déjà une solution acceptable. Je ne prétends pas connaître le résultat d’un flacon opaque dans le noir.'],
    ['Arbitrage', 'Équiper les 20 000 flacons coûterait 360 € de plus. Limiter le changement aux 5 000 flacons de vitrine ramène ce surcoût à 90 €, sous le plafond de 120 €.', [0, 4], 'Je teste la proposition du directeur puis je chiffre l’alternative sur la même commande.'],
    ['Portée', 'Cette stratégie respecte donc les deux contraintes, sous réserve de confirmer le résultat sur d’autres lots.', [6, 4], 'Je réunis couleur et coût dans la décision. Une seule série de résultats ne permet pas de généraliser.'],
  ],
  checks: ['Je justifie une décision par circuit avec le critère de couleur.', 'Je compare les deux surcoûts au plafond de 120 €.', 'Je recommande une stratégie faisable en précisant une limite de l’étude.'],
  sources: ['pigment', 'absorbance'],
};
