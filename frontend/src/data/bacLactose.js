export const lactoseQuestions = [
  {
    id: 'enzyme', title: 'Expliquer la transformation', points: 2,
    task: 'Identifie le substrat et les deux produits de la réaction. Formule une prévision sur la grandeur mesurée dans le document 2.',
    answer: 'La lactase catalyse l’hydrolyse du lactose en glucose et en galactose. La méthode suit le lactose restant. Si l’enzyme agit, la concentration en lactose et donc l’absorbance doivent diminuer.',
    criteria: ['Je nomme le substrat et les deux produits.', 'Je relie l’action de la lactase à la diminution attendue du signal.'],
  },
  {
    id: 'dosage', title: 'Exploiter l’étalonnage', points: 3,
    task: 'Calcule les concentrations du lait initial et du lait traité. Justifie l’utilisation de la droite et précise à quel moment tu appliques le facteur de dilution.',
    answer: 'Les absorbances 0,900 et 0,060 sont dans le domaine étalonné [0,020 ; 1,020]. Pour le lait initial dilué, (0,900 − 0,020) / 0,200 = 4,40 g/L. Pour le lait traité dilué, (0,060 − 0,020) / 0,200 = 0,20 g/L. On multiplie ensuite par 10. Les laits contiennent respectivement 44,0 et 2,0 g/L de lactose.',
    criteria: ['Je vérifie le domaine étalonné.', 'Je retranche le signal à concentration nulle et calcule les deux valeurs diluées.', 'Je remonte aux deux concentrations du lait et donne leur unité.'],
  },
  {
    id: 'temoin', title: 'Interpréter le témoin', points: 2,
    task: 'Calcule le pourcentage de lactose disparu dans le lait traité. Explique ce que le témoin apporte à l’interprétation.',
    answer: 'La diminution relative vaut (44,0 − 2,0) / 44,0 × 100 ≈ 95,5 %. Le témoin sans lactase contient encore (0,880 − 0,020) / 0,200 × 10 = 43,0 g/L. Le temps écoulé dans les mêmes conditions s’accompagne d’une faible variation dans le témoin. La forte diminution dans le lait traité soutient l’effet de la lactase.',
    criteria: ['Je calcule une diminution par rapport à la valeur de départ.', 'Je compare le lot traité au témoin à la même échéance.'],
  },
  {
    id: 'decision', title: 'Rédiger un avis argumenté', points: 3,
    task: 'En quatre à six lignes, réponds à la responsable qualité. Appuie ton avis sur le résultat du traitement, l’incertitude et la règle interne du document 3.',
    answer: 'Le traitement a fortement réduit la teneur en lactose. Pour le lait traité, la valeur mesurée de 2,0 g/L donne un intervalle de [1,6 ; 2,4] g/L. Cet intervalle chevauche le seuil de 2,2 g/L. Selon la règle interne, le résultat est indécis. Une mesure plus précise aiderait la responsable à statuer sur le lot.',
    criteria: ['Je distingue efficacité du traitement et décision sur le lot.', 'Je donne les deux bornes avec leur unité.', 'J’applique la règle au chevauchement et formule la limite de ma conclusion.'],
  },
];
