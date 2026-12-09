import { workshopIndex } from './workshopIndex';

// Les séries sont construites pour les exercices. La table et la courbe
// utilisent les mêmes valeurs, y compris dans la version accessible.
const documentsAndQuestions = {
  'dilution': {
    situation: 'Pour comparer deux boissons, une élève reprend son carnet. Elle a versé une portion de solution colorée dans une fiole puis ajouté de l’eau jusqu’au volume final. Le colorant est entièrement conservé.',
    document: { title: 'Extrait du carnet de paillasse', columns: ['Donnée', 'Valeur'], rows: [['Concentration de la solution de départ', '0,80 g/L'], ['Volume prélevé', '12,5 mL'], ['Volume final', '50,0 mL']] },
    questions: [
      { prompt: 'Exprime le volume prélevé en litres.', unit: 'L', answer: 0.0125,
        hint: 'Un litre contient 1 000 mL. Le nombre exprimé en litres sera plus petit.',
        explanation: '12,5 mL ÷ 1 000 = 0,0125 L. On peut maintenant utiliser la concentration en g/L.' },
      { prompt: 'Quelle masse de colorant se trouve dans cette portion ? Donne-la en milligrammes.', unit: 'mg', answer: 10,
        hint: 'Calcule la masse en grammes avec m = C × V, en utilisant le volume en litres, puis convertis en mg.',
        explanation: '0,80 × 0,0125 = 0,010 g, soit 10 mg de colorant. L’ajout d’eau conserve cette masse.' },
      { prompt: 'Après la dilution, quelle est la concentration en colorant ?', options: ['3,2 g/L', '0,20 g/L', '0,010 g/L'], answer: 1,
        hint: 'Compare le volume final au volume prélevé. Comment évolue une concentration si le volume est multiplié par quatre ?',
        explanation: 'Les 10 mg sont répartis dans 50,0 mL. Le volume a quadruplé, donc la concentration vaut 0,80 ÷ 4 = 0,20 g/L.' },
    ],
  },
  'glycemie': {
    situation: 'Dans ce modèle pédagogique, le repas débute à la minute 0. On suit ensuite la concentration sanguine en glucose. Les cinq points représentent les mesures disponibles.',
    document: { title: 'Évolution de la glycémie', columns: ['Temps après le début du repas (min)', 'Glycémie (g/L)'], rows: [[0, 0.90], [30, 1.30], [60, 1.15], [90, 1.00], [120, 0.90]], chart: { x: 'Temps (min)', y: 'Glycémie (g/L)', ticks: [0.8, 1.0, 1.2, 1.4] } },
    questions: [
      { prompt: 'À quel instant observe-t-on la plus forte glycémie mesurée ?', unit: 'min', answer: 30,
        hint: 'Cherche le point le plus haut, puis lis sa position sur l’axe horizontal.',
        explanation: 'La valeur la plus élevée parmi les cinq mesures est 1,30 g/L, à 30 minutes.' },
      { prompt: 'De combien la glycémie a-t-elle augmenté entre 0 et 30 minutes ?', unit: 'g/L', answer: 0.4,
        hint: 'Calcule une différence entre deux valeurs de glycémie. Une durée ou un rapport ne donne pas cette variation.',
        explanation: 'La variation est 1,30 − 0,90 = +0,40 g/L.' },
      { prompt: 'Quelle conclusion ces seules données permettent-elles ?', options: ['La concentration en insuline a doublé à 30 minutes.', 'L’absorption intestinale est achevée à 30 minutes.', 'À 120 minutes, la glycémie mesurée a retrouvé sa valeur initiale.'], answer: 2,
        hint: 'Identifie la grandeur mesurée. La courbe donne-t-elle la concentration d’une hormone ou la vitesse d’absorption ?',
        explanation: 'Les deux mesures aux extrémités valent 0,90 g/L. Ce retour est compatible avec une régulation. Pour expliquer le mécanisme, il faudrait des données complémentaires.' },
    ],
  },
  'repetabilite': {
    situation: 'Deux balances pèsent chacune trois fois le même étalon de 10,00 g, dans les mêmes conditions. Compare les moyennes et les étendues de ces séries.',
    document: { title: 'Masses mesurées pour le même étalon', columns: ['Balance', 'Essai 1 (g)', 'Essai 2 (g)', 'Essai 3 (g)'], rows: [['A', '10,18', '10,19', '10,20'], ['B', '9,94', '10,00', '10,06']] },
    questions: [
      { prompt: 'Quelle est la moyenne des trois mesures de la balance A ?', unit: 'g', answer: 10.19,
        hint: 'Additionne les trois mesures de la ligne A, puis divise par le nombre de mesures.',
        explanation: '(10,18 + 10,19 + 10,20) ÷ 3 = 10,19 g. La moyenne dépasse la référence de 0,19 g.' },
      { prompt: 'Quelle est l’étendue des mesures de la balance B ?', unit: 'g', answer: 0.12,
        hint: 'Soustrais la plus petite valeur de la ligne B à la plus grande.',
        explanation: 'L’étendue est 10,06 − 9,94 = 0,12 g. Celle de A est de 0,02 g.' },
      { prompt: 'Quel commentaire rend compte des deux critères sur ces séries ?', options: ['A est moins dispersée, mais la moyenne de B est plus proche de la référence.', 'A est plus juste parce que ses valeurs sont rapprochées.', 'B est plus fidèle parce que sa moyenne vaut 10,00 g.'], answer: 0,
        hint: 'Pour la fidélité, compare les résultats entre eux. Pour discuter la justesse, compare la moyenne à la référence.',
        explanation: 'Les valeurs de A sont plus groupées mais décalées. La série B est plus dispersée et sa moyenne coïncide avec la référence. Trois pesées donnent une première indication.' },
    ],
  },
  'etalonnage': {
    situation: 'Un laboratoire étudie un pigment alimentaire. Dans la gamme étudiée, les étalons suivent une droite. Une boisson diluée d’un facteur 5 a une absorbance de 0,45 dans les mêmes conditions.',
    document: { title: 'Étalons de pigment alimentaire', columns: ['Concentration (mg/L)', 'Absorbance (sans unité)'], rows: [[0, 0], [2, 0.20], [4, 0.40], [6, 0.60], [8, 0.80]], chart: { x: 'Concentration (mg/L)', y: 'Absorbance', ticks: [0, 0.2, 0.4, 0.6, 0.8] } },
    questions: [
      { prompt: 'Quelle concentration correspond à l’absorbance de la boisson diluée ?', unit: 'mg/L', answer: 4.5,
        hint: 'Une variation de 0,10 d’absorbance correspond à 1 mg/L. Place 0,45 entre 0,40 et 0,60.',
        explanation: 'Dans cette gamme, A = 0,10 × C lorsque C est exprimée en mg/L. Donc C = 0,45 ÷ 0,10 = 4,5 mg/L.' },
      { prompt: 'Quelle était la concentration de la boisson avant la dilution ?', unit: 'mg/L', answer: 22.5,
        hint: 'La boisson de départ était cinq fois plus concentrée que celle qui a servi à la mesure.',
        explanation: 'La concentration initiale vaut 5 × 4,5 = 22,5 mg/L.' },
      { prompt: 'Une seconde boisson donne une absorbance de 1,10. Comment obtenir une estimation étayée par la gamme ?', options: ['Conclure directement à 11 mg/L.', 'Diluer la boisson pour ramener le signal dans la gamme, puis tenir compte du facteur de dilution.', 'Retenir la concentration de l’étalon le plus élevé.'], answer: 1,
        hint: 'Vérifie si l’absorbance de la seconde boisson est encadrée par les valeurs des étalons.',
        explanation: '1,10 dépasse le maximum de 0,80. La relation linéaire a été vérifiée uniquement dans la gamme couverte par les étalons.' },
    ],
  },
  'cinetique': {
    situation: 'Une enzyme transforme un substrat en produit. Le tableau donne la concentration du produit au cours du temps dans un modèle simplifié. On approche la vitesse initiale par la pente du premier segment linéaire.',
    document: { title: 'Formation du produit au cours du temps', columns: ['Temps (min)', 'Produit (mmol/L)'], rows: [[0, 0], [1, 0.3], [2, 0.6], [3, 0.78], [4, 0.9], [5, 0.96]], chart: { x: 'Temps (min)', y: 'Produit (mmol/L)', ticks: [0, 0.25, 0.5, 0.75, 1] } },
    questions: [
      { prompt: 'Quel intervalle décrit le mieux la phase initiale linéaire ?', options: ['De 3 à 5 minutes', 'De 0 à 5 minutes', 'De 0 à 2 minutes'], answer: 2,
        hint: 'Au début du suivi, repère jusqu’à quel instant le produit augmente de la même quantité à chaque minute.',
        explanation: 'La concentration augmente de 0,30 mmol/L par minute jusqu’à 2 minutes. Ensuite les augmentations deviennent plus petites.' },
      { prompt: 'Quelle vitesse initiale obtient-on avec cet intervalle ?', unit: 'mmol·L⁻¹·min⁻¹', answer: 0.3,
        hint: 'Calcule la variation de concentration et divise-la par le temps écoulé sur la partie initiale.',
        explanation: 'La pente vaut (0,60 − 0) ÷ (2 − 0) = 0,30 mmol·L⁻¹·min⁻¹.' },
      { prompt: 'Quelle observation appuie l’idée que la réaction ralentit ?', options: ['Entre 4 et 5 min, le gain tombe à 0,06 mmol/L, contre 0,30 entre 0 et 1 min.', 'Le dernier point montre que toute l’enzyme a disparu.', 'La concentration de produit baisse après 2 minutes.'], answer: 0,
        hint: 'Compare deux gains de concentration sur des intervalles de même durée.',
        explanation: '0,96 − 0,90 = 0,06 mmol/L en une minute. Le produit continue de s’accumuler plus lentement. Cette courbe seule ne donne pas la cause du ralentissement.' },
    ],
  },
  'controle-qualite': {
    situation: 'Un atelier de boissons fixe une teneur en sucre comprise entre 48,0 et 52,0 g/L, bornes incluses. Sa règle est la suivante. Il accepte un lot si tout l’intervalle de mesure est dans cette plage, le refuse si tout l’intervalle est en dehors et le met en attente dans les autres cas.',
    document: { title: 'Teneur en sucre de trois lots', columns: ['Lot', 'Mesure (g/L)', 'Incertitude élargie U (g/L)'], rows: [['J', '50,5', '0,5'], ['K', '51,8', '0,5'], ['L', '47,0', '0,4']] },
    questions: [
      { prompt: 'Quelle est la borne supérieure de l’intervalle pour le lot K ?', unit: 'g/L', answer: 52.3,
        hint: 'L’intervalle va de la mesure moins U à la mesure plus U.',
        explanation: 'L’intervalle de K est [51,3 ; 52,3] g/L, car 51,8 + 0,5 = 52,3.' },
      { prompt: 'Quelle décision l’atelier doit-il prendre pour K ?', options: ['L’accepter car 51,8 est dans la plage.', 'Le mettre en attente car son intervalle chevauche la limite supérieure.', 'Le refuser car une partie de l’intervalle dépasse 52,0.'], answer: 1,
        hint: 'Vérifie si l’intervalle entier est dedans, entier dehors, ou à cheval sur la limite.',
        explanation: 'Des valeurs compatibles avec la mesure sont sous la limite et d’autres au-dessus. La règle choisie impose une mise en attente.' },
      { prompt: 'Quelles décisions appliquer aux deux autres lots ?', options: ['Mettre J en attente et accepter L.', 'Accepter J et mettre L en attente.', 'Accepter J et refuser L.'], answer: 2,
        hint: 'Calcule les deux bornes de chaque intervalle et compare-les à 48,0 et 52,0 g/L.',
        explanation: 'J couvre [50,0 ; 51,0] g/L, entièrement dans la plage. L couvre [46,6 ; 47,4] g/L, entièrement sous la limite basse.' },
    ],
  },
  'barre-echelle': {
    situation: 'Sur ce dessin d’observation, la fibre de papier et la barre d’échelle ont le même agrandissement. Les pointillés indiquent les extrémités à comparer. Le tableau donne leurs longueurs dans le repère du dessin.',
    document: {
      title: 'Une fibre de papier et sa barre d’échelle',
      columns: ['Segment', 'Longueur sur le dessin (unités graphiques)'],
      rows: [['Fibre de papier', 210], ['Barre représentant 20 µm', 60]],
      scale: { specimen: 210, reference: 60, referenceLabel: '20 µm' },
    },
    questions: [
      { prompt: 'Combien de longueurs de barre la fibre représente-t-elle ?', unit: 'nombre de barres', answer: 3.5,
        hint: 'Compare deux longueurs exprimées dans la même unité sur le dessin.',
        explanation: '210 ÷ 60 = 3,5. La fibre mesure trois barres et demie sur cette représentation.' },
      { prompt: 'Quelle longueur réelle correspond à la fibre ?', unit: 'µm', answer: 70,
        hint: 'Chaque longueur de barre représente 20 micromètres. Utilise le rapport trouvé.',
        explanation: '3,5 × 20 µm = 70 µm.' },
      { prompt: 'Si toute l’image, barre comprise, est imprimée deux fois plus grande, que devient le résultat ?', options: ['La fibre réelle mesure désormais 140 µm.', 'Le rapport reste de 3,5 et la longueur réelle vaut toujours 70 µm.', 'La barre représente désormais 10 µm.'], answer: 1,
        hint: 'Demande-toi ce qui arrive au numérateur et au dénominateur du rapport.',
        explanation: 'Le dessin de la fibre et celui de la barre doublent simultanément de longueur. Leur rapport reste inchangé.' },
    ],
  },
  'choix-pipette': {
    situation: 'Une classe doit transférer 0,750 mL d’eau colorée en une seule prise. Elle accepte un écart maximal de ±10 µL. Les caractéristiques ci-dessous sont celles des trois instruments de cet exercice.',
    document: {
      title: 'Fiches des instruments disponibles',
      columns: ['Instrument', 'Plage (µL)', 'Écart maximal indiqué'],
      rows: [['Micropipette A', '20 à 200', '±2 µL à 150 µL'], ['Micropipette B', '100 à 1 000', '±8 µL à 750 µL'], ['Seringue graduée C', '100 à 1 000', '±40 µL à 750 µL']],
    },
    questions: [
      { prompt: 'Exprime le volume demandé en microlitres.', unit: 'µL', answer: 750,
        hint: '1 mL contient 1 000 µL. Le nombre exprimé en microlitres sera plus grand.',
        explanation: '0,750 mL × 1 000 = 750 µL.' },
      { prompt: 'Quel instrument remplit les deux critères en une seule prise ?', options: ['Micropipette A', 'Seringue graduée C', 'Micropipette B'], answer: 2,
        hint: 'Vérifie d’abord que 750 µL est dans la plage, puis compare l’écart indiqué à 10 µL.',
        explanation: 'Le volume est dans la plage de B et son écart maximal de 8 µL respecte la limite. A ne couvre pas ce volume. C peut le contenir mais son écart maximal est trop grand.' },
      { prompt: 'En appliquant l’écart maximal indiqué pour B, quelle est la plus petite valeur compatible avec 750 µL ?', unit: 'µL', answer: 742,
        hint: 'Pars du volume demandé et soustrais l’écart maximal de B.',
        explanation: 'L’intervalle calculé avec la fiche s’étend de 750 − 8 = 742 µL à 750 + 8 = 758 µL. C’est une limite annoncée, pas une mesure de ton transfert.' },
    ],
  },
  'construire-graphique': {
    situation: 'Une classe suit le remplissage d’un récipient sous un robinet. Le volume total d’eau recueilli est relevé toutes les deux minutes. Elle veut représenter l’évolution du volume au cours du temps.',
    document: {
      title: 'Volume cumulé d’eau recueillie',
      columns: ['Temps écoulé (min)', 'Volume cumulé (mL)'],
      rows: [[0, 0], [2, 12], [4, 24], [6, 33]],
    },
    questions: [
      { prompt: 'Comment préparer les axes du graphique demandé ?', options: ['Temps (min) en abscisse et volume cumulé (mL) en ordonnée.', 'Volume cumulé (mL) en abscisse et temps (min) en ordonnée.', 'Numéro de ligne en abscisse et volume cumulé en ordonnée.'], answer: 0,
        hint: 'L’axe horizontal porte la grandeur selon laquelle on suit l’évolution. L’axe vertical porte la grandeur relevée.',
        explanation: 'On suit le volume au cours du temps. Le temps écoulé se lit donc sur l’axe horizontal et le volume sur l’axe vertical.' },
      { prompt: 'Place sur le repère le point correspondant au relevé de la quatrième minute.',
        plot: { xLabel: 'Temps (min)', yLabel: 'Volume (mL)', xTicks: [0, 2, 4, 6, 8], yTicks: [0, 6, 12, 18, 24, 30, 36] }, answer: '4|24',
        hint: 'Pars de la ligne 4 min du tableau. Choisis l’abscisse, puis reporte le volume correspondant en ordonnée.',
        explanation: 'Le point a pour coordonnées (4 min, 24 mL). Il se trouve à l’intersection de la verticale qui passe par 4 et de l’horizontale qui passe par 24.' },
      { prompt: 'Quel est le débit moyen entre 4 et 6 minutes ?', unit: 'mL/min', answer: 4.5,
        hint: 'Divise le volume ajouté pendant ces deux minutes par la durée de cet intervalle.',
        explanation: 'Entre 4 et 6 min, le volume passe de 24 à 33 mL. Le débit moyen vaut (33 − 24) ÷ (6 − 4) = 4,5 mL/min.' },
    ],
  },
  'tracabilite': {
    situation: 'Une élève vérifie quatre mesures de température dans un bain d’eau. L’appareil a gardé un enregistrement horodaté. Elle contrôle la copie manuelle dans le tableur avant de calculer la moyenne.',
    document: {
      title: 'Journal de l’appareil et saisie dans le tableur',
      columns: ['Heure', 'Appareil (°C)', 'Tableur (°C)'],
      rows: [['10 h 00', '23,1', '23,1'], ['10 h 05', '23,3', '23,3'], ['10 h 10', '23,2', '32,2'], ['10 h 15', '23,2', '23,2']],
    },
    questions: [
      { prompt: 'Quelle ligne demande une vérification de transcription ?', options: ['10 h 05, car cette valeur est supérieure aux autres.', '10 h 10, car le tableur diffère du journal à la même heure.', '10 h 15, car la mesure apparaît déjà à 10 h 10.'], answer: 1,
        hint: 'Compare les deux colonnes pour un même horaire. Une valeur élevée ou répétée peut être conforme au journal.',
        explanation: 'À 10 h 10, 23,2 °C sur l’appareil est devenu 32,2 °C dans le tableur. Le journal permet d’identifier la transposition des chiffres.' },
      { prompt: 'Après vérification, quelle est la moyenne des quatre températures relevées par l’appareil ?', unit: '°C', answer: 23.2,
        hint: 'Utilise les quatre valeurs du journal et divise leur somme par quatre.',
        explanation: '(23,1 + 23,3 + 23,2 + 23,2) ÷ 4 = 23,2 °C.' },
      { prompt: 'Quelle trace permet à un camarade de refaire le contrôle ?', options: ['Supprimer toute la ligne et recalculer la moyenne des trois autres.', 'Effacer la valeur d’origine et laisser seulement la nouvelle.', 'Consigner l’heure, l’ancienne valeur, la correction et la référence au journal conservé.'], answer: 2,
        hint: 'Un autre élève doit pouvoir retrouver quelle donnée a changé, pourquoi et sur quelle pièce tu t’es appuyé.',
        explanation: 'Noter « 10 h 10, 32,2 corrigé en 23,2 °C après comparaison avec le journal », puis conserver la source, rend la correction vérifiable.' },
    ],
  },
};

export const workshops = workshopIndex.map(item => ({ ...item, ...documentsAndQuestions[item.id] }));

export function isCorrectWorkshopAnswer(question, value) {
  if (typeof value !== 'string') return false;
  if (question.options || question.plot) return value === String(question.answer);
  const numeric = value.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(numeric)) return false;
  return Math.abs(Number(numeric) - question.answer) < 1e-9;
}
