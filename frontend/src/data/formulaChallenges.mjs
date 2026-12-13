// Une aide ciblée pour le premier exercice et une question de transfert.
// Les données du second calcul sont indépendantes de la réponse précédente.
function challenge(hint, task, result, unit, nextHint, correction) {
  return { hint, transfer: { task, result, unit, hint: nextHint, correction } };
}

export const challenges = {
  'concentration-masse': challenge(
    'Le résultat est demandé par litre. Quel volume en litres représentent 500 mL ?',
    'Un jus contient 70 g de sucre par litre. Quelle masse de sucre y a-t-il dans un verre de 150 mL ?', 10.5, 'g',
    'On cherche une masse. Écris le volume du verre en litres, puis utilise m = ρ × V.',
    '150 mL = 0,150 L. Le verre contient 70 × 0,150 = 10,5 g de sucre.'),
  'concentration-molaire': challenge(
    'Avant de diviser, exprime le volume en litres. 250 mL représentent un quart de litre.',
    'Une eau contient 0,0040 mol de calcium par litre. Quelle quantité de calcium y a-t-il dans 750 mL, en mmol ?', 3, 'mmol',
    'Calcule n = C × V en mol. Une mole contient 1 000 mmol.',
    '750 mL = 0,750 L. La quantité est 0,0040 × 0,750 = 0,0030 mol, soit 3,0 mmol.'),
  'quantite-matiere': challenge(
    'Une mole de cette espèce aurait une masse de 180 g. La réponse doit donc être inférieure à une mole.',
    'Quelle est la masse de 25 mmol de glucose si sa masse molaire est de 180 g/mol ?', 4.5, 'g',
    'Convertis les millimoles en moles, puis multiplie la quantité de matière par la masse molaire.',
    '25 mmol = 0,025 mol. La masse vaut 0,025 × 180 = 4,5 g.'),
  'masse-molaire': challenge(
    'Multiplie les mol/L par les g/mol. Les moles se simplifient.',
    'Une boisson contient 27 g/L de glucose, de masse molaire 180 g/mol. Exprime cette concentration en mol/L.', 0.15, 'mol/L',
    'Ici on connaît ρ. Divise les g/L par les g/mol pour obtenir les mol/L.',
    'C = ρ ÷ M = 27 ÷ 180 = 0,15 mol/L. On peut vérifier en multipliant à nouveau par 180.'),
  'facteur-dilution': challenge(
    'Divise la valeur de départ par celle d’arrivée. Une dilution donne un facteur supérieur à 1.',
    'Sur deux étiquettes, la teneur passe de 0,24 g/L à 30 mg/L. Par quel facteur a-t-elle été divisée ?', 8, '',
    'Le rapport demande la même unité des deux côtés. Transforme les grammes en milligrammes.',
    '0,24 g/L = 240 mg/L. Le rapport 240 ÷ 30 vaut 8. Les unités se simplifient.'),
  'concentration-initiale': challenge(
    'La boisson de départ était plus concentrée. Le facteur permet de remonter à cette valeur.',
    'Le jus dilué est à 350 mg/L. La fiche indique un facteur 20. Que valait la concentration de départ en g/L ?', 7, 'g/L',
    'Retrouve d’abord la valeur de départ en mg/L, puis change d’unité.',
    '20 × 350 = 7 000 mg/L. Comme 1 000 mg = 1 g, on retrouve 7 g/L.'),
  equivalence: challenge(
    'Isole la concentration de A. Les deux volumes sont déjà dans la même unité.',
    'Réaction 1 pour 1. Les données sont CA = 0,060 mol/L, VA = 20 mL et CB = 0,10 mol/L. Quelle est la valeur de VE ?', 12, 'mL',
    'En divisant les deux membres par CB, que reste-t-il du côté de VE ?',
    'VE = CA × VA ÷ CB = 0,060 × 20 ÷ 0,10 = 12 mL. Les deux concentrations sont dans la même unité.'),
  transmittance: challenge(
    'La puissance qui traverse le filtre est la fraction de la puissance reçue que tu cherches. Donne un nombre entre 0 et 1.',
    'Une vitre transmet 35 % de la lumière incidente. Elle reçoit 40 mW. Quelle puissance ressort de la vitre ?', 14, 'mW',
    'Exprime 35 % sous forme décimale, puis multiplie la puissance incidente par cette fraction.',
    'T = 0,35. On a donc P = 0,35 × 40 = 14 mW, ce qui est bien inférieur à 40 mW.'),
  absorbance: challenge(
    'Le logarithme porte sur la fraction décimale. Un pour cent s’écrit 0,01.',
    'Un filtre a une absorbance de 3. Quel pourcentage de lumière transmet-il ?', 0.1, '%',
    'La relation inverse est T = 10 élevé à la puissance −A. Convertis ensuite la fraction en pourcentage.',
    'T = 10⁻³ = 0,001. Le filtre transmet 0,001 × 100 = 0,1 % de la lumière.'),
  'beer-lambert': challenge(
    'Les unités sont déjà compatibles. L’absorbance est le produit des trois valeurs.',
    'Dans le domaine de validité de la loi, A = 0,36 pour ε = 180 L·mol⁻¹·cm⁻¹ et ℓ = 2 cm. Exprime c en mmol/L.', 1, 'mmol/L',
    'Calcule c en mol/L en divisant A par le produit ε × ℓ. Pense ensuite au préfixe milli.',
    'c = 0,36 ÷ (180 × 2) = 0,001 mol/L, soit 1 mmol/L.'),
  etalonnage: challenge(
    'Commence par soustraire l’ordonnée à l’origine. Divise ensuite par la pente.',
    'Pour c entre 0 et 10 mg/L, A = 0,050 × c + 0,020. Quelle absorbance prévoit-on pour 6 mg/L ?', 0.32, '',
    'Cette fois, c est donnée. Remplace-la dans la droite et garde le terme constant.',
    '6 mg/L appartient à la gamme. On trouve A = 0,050 × 6 + 0,020 = 0,320.'),
  'rapport-frontal': challenge(
    'Les deux distances partent de la ligne de dépôt. La tache n’a parcouru qu’une fraction du trajet du front.',
    'Une tache a un rapport frontal de 0,65. Le front est à 8,0 cm de la ligne de dépôt. À combien de millimètres de cette ligne est son centre ?', 52, 'mm',
    'Le rapport multiplié par la distance du front donne celle de la tache. Vérifie l’unité demandée.',
    'Le front est à 80 mm. La tache est donc à 0,65 × 80 = 52 mm de la ligne de dépôt.'),
  agrandissement: challenge(
    'Une longueur est en millimètres et l’autre en micromètres. Exprime-les dans la même unité avant le rapport.',
    'Une fibre de 75 µm est représentée avec un agrandissement de 400. Combien de centimètres mesure-t-elle sur l’image ?', 3, 'cm',
    'Multiplie la longueur réelle par l’agrandissement. Un centimètre représente 10 000 µm.',
    'L’image mesure 75 × 400 = 30 000 µm, soit 30 mm ou 3 cm.'),
  'taille-reelle': challenge(
    'La longueur réelle est plus petite que celle de l’image. Convertis les millimètres en micromètres.',
    'Sur un tirage, une fibre mesure 25 mm à un agrandissement de 500. Un nouveau tirage est deux fois plus grand. Quelle est la taille réelle de la fibre ?', 50, 'µm',
    'Choisis un seul tirage pour ton calcul. Quand on agrandit la photo, la taille réelle reste la même.',
    'Sur le premier tirage, 25 mm ÷ 500 = 0,050 mm = 50 µm. Sur le second, 50 mm ÷ 1 000 donne la même valeur.'),
  'barre-echelle': challenge(
    'Combien de fois la barre de 4 mm tient-elle dans les 10 mm de l’objet ?',
    'La barre représente 5 µm et mesure 1,5 cm sur le document. Une fibre y mesure 36 mm. Quelle longueur réelle représente-t-elle ?', 12, 'µm',
    'Exprime les deux mesures sur le document en mm. Garde la valeur réelle de la barre en µm.',
    'La barre mesure 15 mm. La fibre mesure 36 ÷ 15 = 2,4 fois la barre, donc 2,4 × 5 = 12 µm.'),
  longueur: challenge(
    'Le micromètre est plus petit que le millimètre. Il faut donc davantage de micromètres pour la même longueur.',
    'Un grain mesure 650 µm. Exprime sa taille en millimètres.', 0.65, 'mm',
    'La taille est inférieure à 1 000 µm. Le résultat doit donc être inférieur à 1 mm.',
    '650 ÷ 1 000 = 0,65 mm. La longueur ne change pas quand on change d’unité.'),
  moyenne: challenge(
    'Compte bien les trois valeurs, même si deux d’entre elles sont égales.',
    'Trois mesures ont une moyenne de 12 g. Les deux premières valent 11 g et 14 g. Que vaut la troisième ?', 11, 'g',
    'Commence par retrouver la somme des trois mesures à partir de leur moyenne.',
    'La somme doit être 3 × 12 = 36 g. La troisième mesure vaut 36 − 11 − 14 = 11 g.'),
  incertitude: challenge(
    'Pour la borne supérieure, pars de la valeur centrale et ajoute l’incertitude.',
    'Un intervalle symétrique va de 18,2 à 19,0 g. Quelle est la valeur de l’incertitude U ?', 0.4, 'g',
    'La largeur complète de l’intervalle représente deux fois U.',
    'La largeur est de 19,0 − 18,2 = 0,8 g. U vaut 0,8 ÷ 2 = 0,4 g. Le résultat s’écrit (18,6 ± 0,4) g.'),
  'ecart-relatif': challenge(
    'Place la référence au dénominateur. La mesure est ici plus grande que la référence.',
    'On mesure 190 mL pour une référence de 0,200 L. Quel est l’écart relatif signé en pourcentage ?', -5, '%',
    'Convertis la référence en mL. La mesure est inférieure à cette référence, donc l’écart est négatif.',
    'La référence vaut 200 mL. L’écart vaut (190 − 200) ÷ 200 × 100 = −5 %.'),
  'masse-nette': challenge(
    'Le flacon plein comprend le contenu et le verre. Retire seulement la masse du verre.',
    'Un paquet plein pèse 0,528 kg. Il contient 500 g de produit. Quelle est la masse de l’emballage vide ?', 28, 'g',
    'Exprime le paquet plein en grammes avant de retirer la masse du contenu.',
    '0,528 kg = 528 g. L’emballage seul pèse 528 − 500 = 28 g.'),
  proportion: challenge(
    'Le groupe de référence est l’ensemble des 24 réponses. Pense à passer de la fraction au pourcentage.',
    'Dans une enquête, 35 % des 80 personnes ont choisi la réponse B. Combien de personnes cela représente-t-il ?', 28, 'personnes',
    'Applique la fraction 35 sur 100 au nombre total de personnes.',
    '0,35 × 80 = 28 personnes. Pour vérifier, 28 ÷ 80 × 100 redonne 35 %.'),
  evolution: challenge(
    'Calcule la différence finale moins initiale, puis rapporte-la à la valeur de départ. Le signe traduit le sens de la variation.',
    'Après une baisse de 20 %, une masse est de 160 g. Combien valait-elle avant la baisse ?', 200, 'g',
    'Il reste 80 % de la masse initiale. À quelle valeur initiale correspondent ces 80 % ?',
    'La masse finale vaut 0,80 fois la masse initiale. Celle-ci valait 160 ÷ 0,80 = 200 g.'),
  variation: challenge(
    'Pars de la valeur finale et retire la valeur initiale. La différence garde ici l’unité °C.',
    'Un liquide refroidit de 7,5 °C à −2,0 °C. Quelle est sa variation signée de température ?', -9.5, '°C',
    'La température traverse zéro. Garde le signe de la valeur finale avant la soustraction.',
    'La variation est −2,0 − 7,5 = −9,5 °C. Le signe moins exprime le refroidissement.'),
  pente: challenge(
    'Repère les deux ordonnées puis les deux abscisses. Garde le même ordre de soustraction dans les deux cas.',
    'À 2 min, l’eau est à 65 °C. À 7 min, elle est à 50 °C. Quelle est la pente du segment qui relie ces points ?', -3, '°C/min',
    'L’eau refroidit. La pente est donc négative. Le temps écoulé correspond à la différence des deux dates.',
    'La température varie de 50 − 65 = −15 °C en 7 − 2 = 5 min. La pente est de −3 °C/min.'),
  vitesse: challenge(
    'La durée commence à 1 min. Soustrais les temps, puis les concentrations dans le même ordre.',
    'La concentration augmente de 3 mmol/L en 90 s. Quelle est sa vitesse moyenne d’augmentation par minute ?', 2, 'mmol·L⁻¹·min⁻¹',
    'La durée est donnée en secondes. Convertis-la en minutes avant de diviser.',
    '90 s = 1,5 min. La vitesse moyenne est 3 ÷ 1,5 = 2 mmol·L⁻¹·min⁻¹.'),
  portion: challenge(
    '125 g représentent plus de 100 g. Le résultat doit dépasser les 6 g indiqués sur l’étiquette.',
    'Une portion de 40 g contient 2,8 g de protéines. Combien de grammes de protéines l’étiquette indique-t-elle pour 100 g ?', 7, 'g',
    'Trouve le coefficient qui fait passer la portion de 40 g à 100 g.',
    '100 ÷ 40 = 2,5. Pour 100 g, la masse de protéines vaut 2,8 × 2,5 = 7 g.'),
  energie: challenge(
    'Distingue les lipides des deux autres macronutriments. Un gramme de lipides apporte ici 9 kcal.',
    'Pour 100 g, un aliment apporte 16 g de glucides assimilables hors polyols, 8 g de lipides et 4 g de protéines. Estime l’énergie de ces trois apports pour 50 g.', 76, 'kcal',
    'Calcule l’énergie pour 100 g en séparant les trois apports. La portion demandée est deux fois plus petite.',
    'Pour 100 g, 4 × 16 + 9 × 8 + 4 × 4 = 152 kcal. Pour 50 g, cela donne 76 kcal.'),
  frequence: challenge(
    'Divise le nombre de graines présentant le caractère par le total. La fréquence demandée doit rester entre 0 et 1.',
    'Dans une étude de 125 feuilles, la fréquence des feuilles tachetées est de 0,24. Combien de feuilles sont tachetées ?', 30, 'feuilles',
    'La fréquence est déjà en écriture décimale. Multiplie-la par l’effectif total.',
    '0,24 × 125 = 30 feuilles. Le rapport 30 ÷ 125 vaut bien 0,24.'),
};
