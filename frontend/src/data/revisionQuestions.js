// Les observations et les séries numériques sont des données d'exercice.
export const revisionQuestions = {
  premiere: [
    {
      id: 'echelle', questionType: 'calculs', skill: 'Lire une échelle', course: 'bbd-information-communication/bbd-4-utiliser-echelle',
      context: 'Sur la même micrographie, une barre de 8 mm représente 20 µm. Une cellule mesure 12 mm sur l’image.',
      question: 'Quelle est la longueur réelle de la cellule ?',
      unit: 'µm', expected: 30,
      errors: {
        1.5: 'Tu as trouvé le nombre de barres dans la cellule. Combien représente chacune de ces barres en micromètres ?',
        12: '12 mm est la longueur sur l’image. Utilise la barre pour passer à la longueur réelle.',
        20: '20 µm correspondent à la barre entière. La cellule dépasse cette barre de moitié.',
        240: 'Le produit 12 × 20 doit encore être divisé par la longueur de la barre sur cette même image.',
      },
      explanation: 'La cellule est 1,5 fois plus longue que la barre (12 ÷ 8). Elle mesure donc 1,5 × 20 = 30 µm.',
    },
    {
      id: 'repetabilite', questionType: 'donnees', skill: 'Comparer des mesures', course: 'module-c-mesures',
      context: 'Deux groupes mesurent la même masse de référence, 10,00 g, dans les mêmes conditions au sein de chaque groupe.',
      table: { headers: ['Groupe', 'Mesure 1 (g)', 'Mesure 2 (g)', 'Mesure 3 (g)'], rows: [['A', '9,51', '9,50', '9,49'], ['B', '9,90', '10,00', '10,10']] },
      question: 'Quelle conclusion est justifiée par ces deux séries ?',
      choices: ['Le groupe A est à la fois plus répétable et plus proche de la référence.', 'Le groupe A a des valeurs plus resserrées, le groupe B une moyenne plus proche de la référence.', 'Les deux groupes ont la même dispersion.'],
      correct: 1,
      hints: ['Des mesures très proches entre elles peuvent toutes être décalées de la référence.', '', 'Compare les étendues en soustrayant la plus petite valeur de la plus grande.'],
      explanation: 'L’étendue vaut 0,02 g pour A et 0,20 g pour B. Les moyennes valent respectivement 9,50 g et 10,00 g. Répétabilité et proximité de la référence renseignent sur deux propriétés différentes.',
    },
    {
      id: 'absorption', questionType: 'mecanismes', skill: 'Interpréter une différence', course: 'bb1-nutrition/bb1-3-absorption-devenir',
      context: 'Après la digestion d’un repas, on relève 0,90 g/L de glucose dans le sang qui entre dans un segment intestinal et 1,20 g/L dans le sang qui en sort. Les débits sanguins sont comparables.',
      question: 'Quel phénomène explique le mieux cette différence ?',
      choices: ['Le glucose quitte le sang pour la lumière intestinale.', 'Le sang dilue le glucose pendant son passage dans l’intestin.', 'Du glucose traverse la paroi intestinale et rejoint le sang.'],
      correct: 2,
      hints: ['Observe de quel côté la concentration est la plus élevée.', 'Une dilution ferait diminuer la concentration.', ''],
      explanation: 'Le sang quittant le segment est enrichi de 0,30 g/L de glucose. Ce résultat est cohérent avec l’absorption de glucose depuis la lumière intestinale.',
    },
    {
      id: 'concentration', questionType: 'calculs', skill: 'Exprimer une concentration', course: 'module-5-solutions',
      context: 'Une boisson contient 1,8 g de sucre pour un volume total de 150 mL.',
      question: 'Quelle est la concentration en masse de sucre dans la boisson ?',
      unit: 'g/L', expected: 12,
      errors: {
        0.012: '1,8 ÷ 150 donne une masse en grammes par millilitre. Un litre contient mille millilitres.',
        0.27: 'Tu obtiens cette valeur en multipliant la masse par le volume en litres. Quelle opération donne des grammes par litre ?',
        1.8: 'Tu as donné la masse dans 150 mL. À proportion égale, un litre de cette boisson contient davantage de sucre.',
        120: 'Pour vérifier ta valeur, multiplie-la par 0,150 L. Tu obtiendrais 18 g au lieu de 1,8 g.',
      },
      explanation: '150 mL correspondent à 0,150 L. La concentration en masse est le quotient de la masse par le volume, soit 1,8 ÷ 0,150 = 12 g/L.',
    },
    {
      id: 'temoin', questionType: 'donnees', skill: 'Contrôler un résultat', course: 'module-6-biomolecules',
      context: 'Un test de reconnaissance de l’amidon donne une coloration bleu-noir avec la solution d’amidon de référence, avec l’échantillon de biscuit, mais aussi avec l’eau qui sert de témoin négatif.',
      question: 'Que permet de conclure cette série ?',
      choices: ['Le résultat du biscuit est ininterprétable dans cette série.', 'Le biscuit contient forcément de l’amidon.', 'Le biscuit ne contient pas d’amidon.'],
      correct: 0,
      hints: ['', 'Le même signal apparaît avec de l’eau, censée être dépourvue d’amidon.', 'Un témoin non conforme empêche aussi de conclure à une absence.'],
      explanation: 'Le signal du témoin négatif était censé être absent. Sa présence empêche d’attribuer avec confiance la couleur du biscuit à la présence d’amidon.',
    },
    {
      id: 'genetique', questionType: 'mecanismes', skill: 'Déduire un génotype', course: 'bb2-reproduction-genetique/bb2-5-transmission-caracteres',
      context: 'Dans un modèle mendélien simple, seuls les individus aa expriment un caractère autosomique récessif. Un enfant aa a deux parents qui n’expriment pas ce caractère.',
      question: 'Quel génotype faut-il attribuer à chacun des deux parents dans ce modèle ?',
      choices: ['AA pour les deux parents', 'Aa pour les deux parents', 'aa pour l’un, AA pour l’autre'],
      correct: 1,
      hints: ['Un parent AA ne transmet que l’allèle A.', '', 'Dans ce croisement, chaque enfant recevrait A d’un parent et a de l’autre.'],
      explanation: 'L’enfant a reçu un allèle a de chaque parent. Comme aucun des parents n’exprime le caractère, chacun porte aussi A. Les deux parents sont donc hétérozygotes Aa.',
    },
  ],
  terminale: [
    {
      id: 'vitesse', questionType: 'calculs', skill: 'Calculer une vitesse moyenne', course: 's1-enzymes-voies',
      context: 'Dans un modèle de transformation enzymatique, la concentration du produit passe de 0,12 à 0,30 mmol/L entre 2 et 5 minutes.',
      question: 'Quelle est la vitesse moyenne de formation du produit sur cet intervalle ?',
      unit: 'mmol/L/min', expected: 0.06,
      errors: {
        0.18: 'Tu as trouvé la variation totale. Sur combien de minutes s’est-elle produite ?',
        0.036: 'La mesure finale a lieu à 5 min. Retire le temps déjà écoulé à la première mesure pour trouver la durée de l’intervalle.',
        0.1: 'La concentration valait déjà 0,12 mmol/L au début de l’intervalle. Compte uniquement le produit formé depuis.',
        0.6: 'Avec cette vitesse, le gain en trois minutes serait de 1,8 mmol/L. Vérifie la place de la virgule.',
      },
      explanation: 'La concentration augmente de 0,18 mmol/L en 3 minutes. La vitesse moyenne est donc (0,30 − 0,12) ÷ (5 − 2) = 0,06 mmol/L/min.',
    },
    {
      id: 'immunite', questionType: 'donnees', skill: 'Comparer deux réponses immunitaires', course: 's2-immunite',
      context: 'Voici des concentrations d’anticorps dirigés contre le même antigène, mesurées après deux contacts chez un même individu. Les jours sont comptés depuis chaque contact.',
      table: { headers: ['Contact', 'Jour 0 (u.a.)', 'Jour 4 (u.a.)', 'Jour 10 (u.a.)'], rows: [['Premier', '0', '1', '14'], ['Deuxième', '2', '24', '76']] },
      question: 'Quelle observation appuie l’existence d’une mémoire immunitaire ?',
      choices: ['La réponse est identique après les deux contacts.', 'Le premier contact déclenche un taux plus élevé à J10.', 'Le taux augmente davantage dès J4 après le deuxième contact.'],
      correct: 2,
      hints: ['Les variations entre J0 et J4 diffèrent nettement.', 'À J10, compare 14 u.a. après le premier contact à 76 u.a. après le second.', ''],
      explanation: 'À J4, le gain atteint 22 u.a. au deuxième contact contre 1 u.a. au premier. Le taux à J10 est aussi plus élevé. Ces observations sont cohérentes avec une réponse secondaire plus rapide et plus intense.',
    },
    {
      id: 'incertitude', questionType: 'donnees', skill: 'Lire une incertitude', course: 'l3-mesures',
      context: 'Un résultat est exprimé sous la forme (8,4 ± 0,3) mg/L. Pour cet exercice, la règle de décision consiste à vérifier si la valeur de référence de 8,6 mg/L appartient à l’intervalle annoncé.',
      question: 'Quelle conclusion respecte cette règle ?',
      choices: ['La valeur de référence est compatible avec le résultat.', 'La valeur de référence est trop élevée pour être compatible.', 'L’écart prouve que la mesure est fausse.'],
      correct: 0,
      hints: ['', 'Calcule la limite supérieure avec 8,4 + 0,3.', 'Un écart au centre de l’intervalle ne suffit pas à écarter la référence.'],
      explanation: 'L’intervalle va de 8,1 à 8,7 mg/L. Il contient 8,6 mg/L. Le résultat est compatible avec cette référence selon le critère annoncé.',
    },
    {
      id: 'rendement', questionType: 'calculs', skill: 'Calculer un rendement de récupération', course: 't7-extraire-separer-purifier',
      context: 'Un extrait végétal contient au départ 24 mg du pigment recherché. La fraction récupérée contient 18 mg de ce pigment.',
      question: 'Quel pourcentage de la masse initiale du pigment a été récupéré ?',
      unit: '%', expected: 75,
      errors: {
        6: '6 mg représentent la masse manquante. On demande la part récupérée, exprimée en pourcentage.',
        18: '18 est la masse récupérée en milligrammes. Quelle part représente-t-elle par rapport aux 24 mg de départ ?',
        25: 'Ce pourcentage correspond à la part manquante. La part récupérée complète le total de 100 %.',
        0.75: 'Le rapport des deux masses est juste. Il reste à l’exprimer en pourcentage.',
      },
      explanation: 'La fraction récupérée contient 18 des 24 mg initiaux, soit (18 ÷ 24) × 100 = 75 %. Ce rendement indique la quantité récupérée. Pour évaluer la pureté, il faudrait aussi connaître la masse des autres constituants.',
    },
    {
      id: 'projet', questionType: 'donnees', skill: 'Identifier un facteur de confusion', course: 'l1-projet',
      context: 'Pour étudier l’effet de la lumière sur la coloration d’une boisson, un groupe compare un flacon transparent à 25 °C éclairé et un flacon identique à 5 °C dans le noir. Après deux jours, le premier est plus pâle.',
      question: 'Quelle conclusion peut-on défendre devant le jury ?',
      choices: ['L’éclairage est la seule cause possible de la différence.', 'Les deux conditions donnent des couleurs différentes, mais l’effet propre de la lumière reste à isoler.', 'La température est la seule cause possible de la différence.'],
      correct: 1,
      hints: ['Vérifie si une seule condition a changé entre les flacons.', '', 'L’éclairage varie aussi entre les deux flacons.'],
      explanation: 'La température et l’éclairage ont varié simultanément. Pour distinguer l’effet de la lumière, on pourrait comparer deux flacons placés à la même température, l’un éclairé et l’autre dans le noir.',
    },
    {
      id: 'etam', questionType: 'calculs', skill: 'Exploiter une droite d’étalonnage', course: 't8-concentration',
      context: 'Pour un pigment alimentaire, la droite d’étalonnage a pour équation A = 0,020 × C + 0,010, avec C en mg/L. La gamme couvre 0 à 20 mg/L. L’échantillon donne une absorbance A = 0,250.',
      question: 'Quelle concentration déduit-on pour cet échantillon ?',
      unit: 'mg/L', expected: 12,
      errors: {
        0.24: 'Tu as retiré le décalage initial. À ce stade, tu connais le produit de la pente par la concentration.',
        12.5: 'Le rapport entre absorbance et pente donnerait la bonne valeur si la droite passait par l’origine.',
        13: 'Pour annuler le terme + 0,010, il faut effectuer la soustraction dans les deux membres de l’égalité.',
        120: 'Cette valeur déborde de la gamme annoncée. Vérifie le nombre de zéros dans le coefficient 0,020.',
      },
      explanation: 'On isole C dans l’équation en soustrayant l’ordonnée à l’origine, puis en divisant par la pente. C = (0,250 − 0,010) ÷ 0,020 = 12 mg/L. La valeur appartient à la gamme étalonnée.',
    },
  ],
};

export function readDecimal(value) {
  const text = value.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}
