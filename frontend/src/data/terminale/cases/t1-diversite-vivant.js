import { plateFigure } from '../../microscopy';

export default {
  inquiry: {
    part: 5,
    paragraphs: [
      'Une planche de fluorescence présente souvent plusieurs images d’un même champ. Chaque **canal** montre la répartition d’un signal. L’ordinateur peut traduire son intensité en niveaux de gris ou lui attribuer une couleur. Une légende complète donne le code des couleurs et le sens des signaux.',
      'Quand on additionne un canal affiché en rouge et un canal affiché en vert, deux signaux forts et égaux au même endroit donnent du jaune. Ce jaune appartient au rendu. Pour interpréter une zone jaune, reviens aux deux images d’origine, vérifie qu’elles représentent le même plan et repère la taille du plus petit détail résolu.',
    ],
    example: ['Deux points confondus', 'Deux objets plus proches que la limite de résolution peuvent apparaître dans la même tache. Une superposition de couleurs est un argument pour une proximité à l’échelle de l’image. À elle seule, elle ne démontre ni contact physique ni liaison moléculaire.'],
    references: [
      { title: 'Le spectre visible · NASA Science (en anglais)', url: 'https://science.nasa.gov/ems/09_visiblelight/' },
      { title: 'Imagerie multicanal · MicroscopyU (en anglais)', url: 'https://www.microscopyu.com/techniques/confocal/three-color-confical-imaging' },
    ],
    title: 'Pourquoi la légende mentionne-t-elle deux couleurs alors que j’en vois trois ?',
    context: 'Dans une image de cellule, le canal R est affiché en rouge et le canal V en vert. La valeur 0 est noire et la valeur 200 correspond ici à un signal fort. Les deux canaux sont alignés et affichés à la même échelle sans saturation.',
    caption: 'Trois pixels de la même image',
    head: ['Pixel', 'Canal R', 'Canal V'],
    rows: [
      ['P', '200', '0'],
      ['Q', '0', '200'],
      ['S', '200', '200'],
    ],
    questions: [
      ['Prévois la couleur de chaque pixel après addition des canaux.', 'Pour S, raisonne sur un mélange de lumières.', 'Les couleurs des pixels P, Q et S sont respectivement le rouge, le vert et le jaune. En S, les deux canaux contribuent avec la même intensité à l’image affichée.'],
      ['Un camarade compte trois marqueurs. Quelle lecture du tableau réfute ce raisonnement ?', 'Combien de signaux indépendants le fichier contient-il pour S ?', 'Le fichier ne donne que deux intensités par pixel. La troisième couleur résulte de leur addition. Aucune mesure indépendante d’un troisième marqueur ne figure dans les données.'],
      ['La légende proposée affirme que les deux molécules sont liées en S. Rédige une phrase défendable.', 'Quelle information spatiale est perdue lorsque deux objets sont trop proches pour être séparés ?', 'En S, les deux signaux se superposent à l’échelle de l’image. Deux structures distinctes proches pourraient aussi produire ce résultat. Une liaison directe reste à démontrer.'],
    ],
  },
  sources: [{ title: 'Grossissement utile et résolution · MicroscopyU (en anglais)', url: 'https://www.microscopyu.com/microscopy-basics/useful-magnification-range' }],
  critique: {
    part: 2,
    title: 'La photo agrandie a-t-elle gagné des détails ?',
    context: 'Sur une photo d’épiderme végétal de 900 pixels de large, la limite entre deux cellules apparaît comme un trait flou. On imprime le même fichier sur une largeur de 9 cm, puis de 27 cm. Le trait est plus large sur le second tirage.',
    claim: 'En triplant la largeur de la photo, on a triplé la résolution du microscope. On pourra séparer des détails trois fois plus fins.',
    prompt: 'Quelle grandeur a effectivement été multipliée par trois ?',
    analysis: [
      'La largeur **sur le papier** a été multipliée par 27/9 = 3. Un segment de 30 pixels mesure 3 mm sur le premier tirage et 9 mm sur le second. Le fichier contient toujours les mêmes 900 pixels sur sa largeur.',
      'Le pouvoir de résolution du microscope décrit sa capacité à distinguer deux points voisins. Un agrandissement du tirage peut aider l’œil à lire des détails déjà enregistrés. Il ne restitue pas une séparation absente de l’image initiale.',
    ],
    rewrite: 'Le tirage est trois fois plus grand. La limite est plus facile à repérer, mais l’image agrandie apporte les mêmes informations sur sa structure fine.',
  },
  skill: 'Interpréter une image en tenant compte du plan de coupe, de la légende et de l’échelle.',
  parts: [
    ['Retrouver un objet en trois dimensions',
      'Deux profils circulaires de diamètres différents peuvent appartenir à deux objets de même taille. Imagine une orange coupée par son milieu, puis près du sommet. Le premier disque est plus large. La taille d’une section dépend donc de la position de la coupe.',
      'Un cylindre creux vu en **coupe transversale** ressemble à un anneau. Une coupe oblique donne un contour ovale. En coupe longitudinale par l’axe, le même cylindre présente deux bords presque parallèles. Avant de proposer un nom, demande-toi quelles formes en volume pourraient produire le profil observé.',
      plateFigure(2, 'Coupe transversale de tige. Les ouvertures correspondent à la lumière des vaisseaux du xylème. Que verrais-tu en coupe longitudinale ?'),
      { type: 'example', title: 'Une légende prudente', text: '« Plusieurs profils arrondis entourés d’une paroi sont visibles. Leur forme est compatible avec des conduits coupés en travers. » La première phrase décrit le cliché. La seconde propose un modèle.' }],
    ['Lire la couleur, le contraste et la taille',
      'Une couleur peut avoir été attribuée à un signal lors de l’affichage. La légende précise alors à quelle structure il correspond. Le chevauchement apparent de deux couleurs dans une **projection** peut aussi venir de structures situées à des profondeurs différentes.',
      'La résolution détermine quels détails restent séparables. Le **contraste** indique si un détail se distingue de son fond. Un trait trop peu contrasté peut échapper à la lecture alors que sa taille permettrait de le distinguer.',
      'Si le cliché et sa barre sont redimensionnés ensemble, le **rapport de leurs longueurs** reste utilisable. On peut mesurer deux longueurs en pixels ou deux longueurs en millimètres sur papier. Le quotient est sans unité. La valeur portée sur la barre fournit l’unité de la taille réelle.',
      { type: 'scale' }],
  ],
  activity: {
    title: 'Deux écrans, trois images, quelle taille ?',
    context: 'A et B montrent le même profil sur deux écrans. C montre un autre profil. Toutes les mesures en pixels ont été relevées sur la copie affichée. Les barres ont été redimensionnées avec les clichés.',
    caption: 'Longueurs à l’écran et références des barres',
    head: ['Image', 'Profil (px)', 'Barre (px)', 'Valeur de la barre'], rows: [['A', '90', '30', '10 µm'], ['B', '180', '60', '10 µm'], ['C', '120', '80', '20 µm']],
    questions: [
      ['Calcule la longueur réelle sur A, puis sur B.', 'Combien de barres tiennent dans chaque profil ?', 'A donne 90/30 × 10 = 30 µm. B donne 180/60 × 10 = 30 µm. Le changement d’écran n’a pas modifié le rapport.'],
      ['Le profil C est-il plus grand que le profil A ?', 'La valeur portée sur la barre a changé.', 'C donne 120/80 × 20 = 30 µm. Les longueurs mesurées sont identiques à cette précision.'],
      ['Les résultats suffisent-ils pour conclure à deux objets de même volume ?', 'Imagine deux coupes d’objets de formes différentes.', 'Une longueur identique sur des coupes ne renseigne ni sur toute la forme, ni sur la profondeur. Il manque des informations pour comparer les volumes.'],
    ],
  },
  vocabulary: [
    ['Coupe transversale', 'Section réalisée perpendiculairement à l’axe principal d’une structure.'],
    ['Contraste', 'Différence d’aspect ou d’intensité entre des régions d’une image.'],
    ['Lumière visible', 'Partie du rayonnement électromagnétique perceptible par l’œil humain. La longueur d’onde dans le vide s’exprime couramment en nanomètres.'],
    ['Projection', 'Représentation sur un plan qui peut superposer des éléments de profondeurs différentes.'],
  ],
  mistake: ['Un disque observé sur une coupe correspond toujours à une sphère.', 'Un tube sectionné en travers peut aussi donner un profil circulaire.'],
  takeaway: 'La légende donne un sens aux couleurs et à l’échelle. Le plan de coupe aide à interpréter la forme.',
  exercise: ['Vérifier une annotation', 'Une barre de 4 µm mesure 16 mm sur la feuille. Une structure qui y mesure 12 mm porte la légende « 6 µm ». Corrige-la.', 'La structure est plus courte que la barre, donc 6 µm est impossible. Le calcul 12/16 × 4 donne 3 µm.'],
};
