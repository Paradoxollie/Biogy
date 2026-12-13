import { img } from '../media';
import photoRegle from '../../../assets/courses/premiere/bbd-4-utiliser-echelle/photo-regle.webp';
import photoRegle720 from '../../../assets/courses/premiere/bbd-4-utiliser-echelle/photo-regle-720.webp';
import cellules from '../../../assets/courses/premiere/bbd-4-utiliser-echelle/cellules-a-mesurer.svg';
import organite from '../../../assets/courses/premiere/bbd-4-utiliser-echelle/organite-a-mesurer.svg';

const IMG = {
  photoRegle: img(photoRegle, 'Illustration de mise en situation : une élève mesure une image imprimée avec une règle.', 'photo', 1536, 1024, photoRegle720),
  cellules: img(cellules, 'Schéma à l’échelle. Une hématie à gauche et un polynucléaire à droite sont représentés par leur contour externe ; une barre représente 10 µm. Les longueurs chiffrées figurent dans le tableau associé.', 'schema', 1540, 590),
  organite: img(organite, 'Schéma à l’échelle. Un organite ovale entouré de deux membranes possède des replis internes. Un point fléché représente un ribosome voisin. Barre : 0,5 µm. Les longueurs figurent dans le tableau associé.', 'schema', 1540, 780),
};

const lesson = {
  version: 2,
  id: 'bbd-4-utiliser-echelle',
  duration: 'Environ 2 séances, puis réinvesti dans les modules thématiques',
  hook: {
    image: IMG.photoRegle,
    question: 'Sur deux documents imprimés, une mitochondrie mesure 11,5 cm et une hématie à peine plus de 1 cm. Peux-tu déjà dire laquelle est la plus grande en réalité ?',
    text: 'Il manque l’échelle de chaque document. Avec les barres d’échelle des deux schémas de cette leçon, tu trouveras une longueur de 2,5 µm pour la mitochondrie et un diamètre de 7 µm pour l’hématie. Comment passer des centimètres de la feuille aux micromètres de la cellule ?',
  },
  objectives: [
    'Convertir les unités de longueur, du mètre au nanomètre, et utiliser les puissances de 10.',
    'Situer les objets biologiques sur l’échelle des tailles, de l’organe à la molécule, et donner un ordre de grandeur.',
    'Distinguer le grossissement d’un microscope et l’agrandissement (ou grandissement) d’une image.',
    'Calculer une taille réelle à partir d’une barre d’échelle ou d’un agrandissement, et calculer l’agrandissement d’une image.',
    'Associer un type de microscope à la taille de la structure observée.',
    'Ajouter une barre d’échelle à un dessin ou à un schéma.',
  ],
  prerequisites: [
    'Calculer une proportion (produit en croix) et utiliser une calculatrice.',
    'Leçon de biotechnologies « Observer la diversité du vivant à l’échelle microscopique » : microscope, grossissement, taille d’une cellule.',
  ],
  program: [
    'Estimer l’ordre de grandeur des objets d’étude à l’échelle microscopique : ordre de grandeur, échelle, agrandissement/grossissement (module B, item 1).',
    'Associer un type de microscope à la taille de la structure observée : microscopie optique, microscopie électronique (module B, item 1).',
    'Comparer différentes échelles de photographies microscopiques pour déterminer la nature du microscope utilisé ; déterminer la taille réelle d’une cellule et d’un organite (activités du module B).',
    'Estimer la taille d’un élément microscopique : grandissement/grossissement, échelle (programme de biotechnologies, module 1).',
    'Compléter un dessin ou un schéma par une échelle (programme de biotechnologies, module 1).',
  ],

  course: {
    parts: [
      {
        title: 'Unités de longueur et ordres de grandeur du vivant',
        intro: 'Du rein (une dizaine de centimètres) à la molécule d’ADN (2 nm de large), le vivant s’étend sur huit puissances de 10 : il faut savoir changer d’unité sans se tromper.',
        blocks: [
          { type: 'p', text: 'En biotechnologies, tu as appris à mesurer une bactérie ou une levure au microscope optique (leçon « Observer la diversité du vivant à l’échelle microscopique »). Le programme de biochimie-biologie élargit ce savoir-faire à **toutes les échelles** du corps humain, de l’organe à l’organite, et aux **clichés de microscopie électronique**.' },
          {
            type: 'table',
            caption: 'Les unités de longueur en biologie',
            head: ['Unité', 'Symbole', 'Valeur en mètre', 'Conversion utile'],
            rows: [
              ['Mètre', 'm', '1 m', '1 m = 100 cm = 1 000 mm'],
              ['Millimètre', 'mm', '10^-3^ m', '1 mm = 1 000 µm'],
              ['Micromètre', 'µm', '10^-6^ m', '1 µm = 1 000 nm = 0,001 mm'],
              ['Nanomètre', 'nm', '10^-9^ m', '1 nm = 0,001 µm'],
            ],
          },
          {
            type: 'example',
            title: 'conversions',
            text: [
              '0,5 µm = 0,5 × 1 000 = **500 nm**.',
              '25 nm = 25 ÷ 1 000 = **0,025 µm**.',
              '3 cm = 30 mm = 30 × 1 000 = **30 000 µm**.',
              '7 µm = 7 × 10^-6^ m, et aussi 0,007 mm.',
            ],
          },
          { type: 'definition', term: 'Ordre de grandeur', text: 'estimation par une puissance de 10. Dans les exercices de cette leçon, on utilise la convention scolaire suivante pour une valeur a × 10^n^, avec 1 ≤ a < 10 : en dessous de 5, on retient 10^n^ ; à partir de 5, on retient la puissance suivante. Ainsi, pour une hématie de 7 µm, soit 7 × 10^-6^ m, on retient 10^-5^ m.' },
          {
            type: 'table',
            caption: 'L’échelle des tailles dans l’organisme humain',
            head: ['Objet', 'Taille approximative', 'Ordre de grandeur', 'Observable avec'],
            rows: [
              ['Rein (longueur)', '12 cm', '10^-1^ m', 'Œil nu'],
              ['Villosité intestinale (hauteur)', '0,5 à 1 mm', '10^-3^ m', 'Loupe, microscope optique'],
              ['Ovocyte (diamètre)', 'Environ 120 µm', '10^-4^ m', 'Microscope optique'],
              ['Cellule de l’épithélium intestinal (hauteur)', 'Environ 20 µm', '10^-5^ m', 'Microscope optique'],
              ['Hématie (diamètre)', '7 à 8 µm', '10^-5^ m', 'Microscope optique'],
              ['Bactérie (exemple)', '2 µm de long', '10^-6^ m', 'Microscope optique'],
              ['Mitochondrie (largeur)', 'Environ 1 µm', '10^-6^ m', 'Microscope électronique pour son ultrastructure'],
              ['Microvillosité (diamètre)', 'Environ 0,1 µm', '10^-7^ m', 'Microscope électronique'],
              ['Virus', '20 à 300 nm', '10^-8^ à 10^-7^ m', 'Microscope électronique'],
              ['Ribosome', 'Environ 25 nm', '10^-8^ m', 'Microscope électronique'],
              ['Membrane plasmique (épaisseur)', '7 à 8 nm', '10^-8^ m', 'Microscope électronique'],
              ['Molécule d’ADN (largeur)', '2 nm', '10^-9^ m', 'Microscope électronique, techniques spécialisées'],
            ],
          },
          { type: 'definition', term: 'Limite de résolution', text: 'plus petite distance entre deux points que l’on peut encore distinguer séparément. Elle est d’environ **0,1 mm** pour l’œil dans de bonnes conditions, **0,2 µm** en microscopie optique classique et de l’ordre du **nanomètre** pour des observations biologiques en microscopie électronique. Ces valeurs dépendent de l’instrument et des conditions d’observation.' },
          { type: 'note', title: 'Pourquoi le microscope optique classique a-t-il une limite ?', text: 'La longueur d’onde de la lumière et l’ouverture de l’objectif limitent la résolution. Un grossissement supérieur peut agrandir deux points confondus sans les séparer. Les électrons ont une longueur d’onde bien plus courte, ce qui donne accès à des détails plus fins.' },
          {
            type: 'retenir',
            items: [
              '1 mm = 1 000 µm ; 1 µm = 1 000 nm ; 1 µm = 10^-6^ m ; 1 nm = 10^-9^ m.',
              'Cellules : de quelques µm à une centaine de µm ; organites : de quelques dizaines de nm à quelques µm ; molécules : quelques nm.',
              'Repères de résolution dans de bonnes conditions : œil, 0,1 mm ; microscope optique classique, 0,2 µm ; microscope électronique, de l’ordre du nanomètre.',
            ],
          },
        ],
      },

      {
        title: 'Grossissement, agrandissement et barre d’échelle',
        intro: 'Trois notions proches, souvent confondues : la première caractérise l’instrument, les deux autres l’image.',
        blocks: [
          { type: 'definition', term: 'Grossissement', text: 'caractéristique du **microscope** : nombre de fois que l’objet paraît plus grand quand on regarde dans l’oculaire. Il vaut G~oculaire~ × G~objectif~ (par exemple 10 × 40 = ×400).' },
          { type: 'definition', term: 'Agrandissement (ou grandissement)', text: 'caractéristique d’une **image** (photographie, dessin, schéma) : rapport entre la taille de l’objet sur l’image et sa taille réelle, exprimées **dans la même unité**.' },
          {
            type: 'formula',
            title: 'Agrandissement d’une image',
            expression: 'A = taille sur l’image ÷ taille réelle',
            legend: [
              { symbol: 'A', meaning: 'agrandissement, sans unité (noté par exemple ×2 000)' },
              { symbol: 'tailles', meaning: 'exprimées dans la même unité avant de diviser' },
            ],
          },
          { type: 'warning', title: 'Un même cliché peut être imprimé en plusieurs tailles', text: 'Le grossissement de l’objectif et de l’oculaire caractérise l’observation. L’agrandissement final sur une feuille ou un écran dépend aussi de la taille d’affichage. La barre d’échelle permet de retrouver la taille réelle sur chaque support.' },
          { type: 'definition', term: 'Barre d’échelle', text: 'segment tracé sur l’image, accompagné de la longueur réelle qu’il représente (par exemple « 10 µm »).' },
          {
            type: 'compare',
            title: 'Barre d’échelle ou agrandissement indiqué ?',
            columns: [
              { title: 'Barre d’échelle', subtitle: 'la solution des scientifiques', items: ['Elle est agrandie ou réduite **en même temps** que l’image.', 'Elle reste juste sur un écran, une photocopie ou une affiche.', 'Elle permet de mesurer n’importe quel élément par comparaison.'] },
              { title: 'Agrandissement indiqué (×G)', subtitle: 'valable pour un format précis', items: ['Il n’est juste que pour la taille d’impression d’origine.', 'Il devient faux dès que l’image est redimensionnée.', 'Il reste pratique pour un dessin dans un cahier.'] },
            ],
          },
          {
            type: 'retenir',
            items: [
              'Le grossissement caractérise le microscope ; l’agrandissement caractérise l’image.',
              'Agrandissement = taille sur l’image ÷ taille réelle, dans la même unité.',
              'La barre d’échelle reste valable quelle que soit la taille d’affichage de l’image.',
            ],
          },
        ],
      },

      {
        title: 'Calculer une taille réelle',
        intro: 'Deux méthodes, selon ce que fournit le document : une barre d’échelle ou un agrandissement.',
        blocks: [
          { type: 'p', text: '**Méthode 1 : avec une barre d’échelle.** La longueur sur l’image et la longueur réelle sont **proportionnelles** : on peut utiliser un tableau de proportionnalité (produit en croix).' },
          { type: 'figure', image: IMG.cellules, caption: 'Schéma de mesure à l’échelle. Mesure le diamètre extérieur de l’hématie, puis la longueur de la barre de 10 µm.', size: 'wide' },
          {
            type: 'table',
            caption: 'Dimensions du schéma des cellules pour une impression de 15,4 cm de large, hors marges',
            head: ['Longueur', 'Barre d’échelle', 'Hématie'],
            rows: [
              ['Longueur sur l’image', '1,80 cm', '1,26 cm'],
              ['Longueur représentée', '10 µm', '1,26 × 10 ÷ 1,80 = 7 µm'],
            ],
          },
          {
            type: 'formula',
            title: 'Avec une barre d’échelle',
            expression: 'taille réelle = (taille de l’objet sur l’image ÷ taille de la barre sur l’image) × valeur de la barre',
            legend: [
              { symbol: 'mesures', meaning: 'faites à la règle, dans la même unité (mm ou cm)' },
              { symbol: 'valeur de la barre', meaning: 'longueur réelle écrite sur la barre (ex. 10 µm)' },
            ],
          },
          { type: 'p', text: '**Méthode 2 : avec l’agrandissement.** On divise la taille mesurée sur l’image par l’agrandissement, après avoir converti la mesure dans l’unité voulue pour le résultat.' },
          {
            type: 'formula',
            title: 'Avec l’agrandissement',
            expression: 'taille réelle = taille sur l’image ÷ A',
            legend: [
              { symbol: 'A', meaning: 'agrandissement de l’image' },
              { symbol: 'conversion', meaning: '1 cm = 10 000 µm = 10^7^ nm' },
            ],
          },
          { type: 'example', title: 'mesurer la mitochondrie du schéma', text: 'Sur le schéma imprimé à ×46 000, le grand axe mesure 11,5 cm, soit 115 000 µm. Longueur représentée = 115 000 ÷ 46 000 = **2,5 µm**.' },
          { type: 'example', title: 'calculer l’agrandissement de ce schéma', text: 'Sur la même impression, la barre de 0,5 µm mesure 2,3 cm, soit 23 000 µm. Agrandissement A = 23 000 ÷ 0,5 = **×46 000**.' },
          {
            type: 'steps',
            title: 'Méthode complète',
            items: [
              { title: 'Mesurer', text: 'À la règle, au millimètre près, l’objet (dans sa plus grande dimension, ou celle demandée) et la barre d’échelle.' },
              { title: 'Convertir', text: 'Mettre toutes les longueurs dans la même unité avant tout calcul.' },
              { title: 'Calculer', text: 'Par proportionnalité (barre d’échelle) ou par division (agrandissement).' },
              { title: 'Exprimer le résultat', text: 'Dans une unité adaptée (µm pour une cellule, nm pour un ribosome), avec deux ou trois chiffres significatifs.' },
              { title: 'Contrôler', text: 'Comparer à l’ordre de grandeur attendu : une hématie de 70 µm ou une mitochondrie de 25 µm signalent une erreur de conversion.' },
            ],
          },
          { type: 'warning', title: 'Erreurs classiques', text: ['Diviser des centimètres par des micromètres sans convertir.', 'Utiliser le grossissement du microscope (×1 000) comme agrandissement de la photo imprimée.', 'Donner un résultat avec six décimales : une mesure à la règle n’est précise qu’au millimètre près.'] },
          { type: 'scale' },
          {
            type: 'critique',
            title: 'Un affichage qui change, une taille réelle qui reste',
            context: 'Une barre de 15 mm sur un document représente 25 µm. Un détail mesure 45 mm sur ce même document. Une photocopie réduit toutes les longueurs de moitié.',
            claim: 'Le détail réel mesurait 75 µm. Sur la copie il ne mesure plus que 37,5 µm en réalité.',
            prompt: 'Comment la réduction affecte-t-elle le rapport des deux longueurs mesurées ?',
            analysis: [
              'Sur l’original, la longueur du détail représente 45 / 15 = 3 fois la barre. Sur la copie, les deux mesures deviennent 22,5 et 7,5 mm. Leur quotient vaut encore 3.',
              'La barre et le détail doivent être mesurés sur le même support. L’inscription 25 µm donne la longueur réelle représentée par la barre.',
            ],
            rewrite: 'Le détail observé mesure environ 3 × 25 = 75 µm. On retrouve cette taille réelle sur les deux versions. La réduction modifie seulement la taille de l’image imprimée.',
          },
          {
            type: 'retenir',
            items: [
              'Avec une barre d’échelle : proportionnalité entre longueur sur l’image et longueur réelle.',
              'Avec un agrandissement : taille réelle = taille sur l’image ÷ A, après conversion.',
              'On convertit avant de calculer et on contrôle toujours la cohérence avec l’ordre de grandeur.',
            ],
          },
        ],
      },

      {
        title: 'Associer le microscope à la taille de la structure observée',
        intro: 'Observe le détail le plus fin et lis la légende de la préparation. Plusieurs techniques peuvent montrer le même objet à une échelle voisine.',
        blocks: [
          { type: 'figure', image: IMG.organite, caption: 'Modèle à l’échelle d’une mitochondrie en coupe et d’un ribosome voisin. Les contours externes et la barre servent aux mesures ; les replis indiquent la structure de l’organite.', size: 'wide' },
          {
            type: 'table',
            caption: 'Trois types de microscopes',
            head: ['Critère', 'Microscope optique', 'Microscope électronique à transmission (MET)', 'Microscope électronique à balayage (MEB)'],
            rows: [
              ['Rayonnement', 'Lumière visible', 'Électrons qui traversent une coupe très fine', 'Électrons qui balaient la surface de l’échantillon'],
              ['Limite de résolution', 'Environ 0,2 µm', 'De l’ordre du nanomètre', 'Quelques nanomètres'],
              ['Aspect possible', 'Gris ou couleurs ; cellules entières ou coupes', 'Contrastes de densité dans une coupe fine', 'Détails de surface donnant une impression de relief'],
              ['Barre d’échelle typique', '10 à 100 µm', '0,1 à quelques µm, ou en nm', 'De quelques nm à quelques dizaines de µm'],
              ['Exemples', 'Coupe d’intestin, frottis sanguin, levures', 'Mitochondries, réticulum, ribosomes, membranes', 'Microvillosités, surface de bactéries ou d’hématies'],
            ],
          },
          {
            type: 'steps',
            title: 'Reconnaître le microscope utilisé à partir d’un cliché',
            items: [
              { title: 'Lire la légende', text: 'Une coupe ultrafine traversée par les électrons oriente vers le MET ; le balayage d’une surface par un faisceau d’électrons oriente vers le MEB.' },
              { title: 'Repérer les détails', text: 'Une image optique peut être en niveaux de gris. Une image électronique peut être colorisée. La couleur seule ne permet donc pas d’identifier la technique.' },
              { title: 'Mesurer un détail', text: 'Utilise la barre pour estimer la taille d’une structure fine. La longueur indiquée par la barre est choisie par l’auteur de l’image.' },
              { title: 'Comparer à la résolution', text: 'Résoudre les deux bords d’une membrane de 7 à 8 nm dépasse les possibilités d’un microscope optique classique. Une coupe au MET permet d’étudier ces détails.' },
            ],
          },
          { type: 'example', title: 'choisir un instrument pour une question', text: 'Pour comparer le diamètre de deux cellules sanguines, un **microscope optique** convient. Pour distinguer des détails de quelques dizaines de nanomètres à l’intérieur d’une cellule, on peut examiner une coupe ultrafine au **microscope électronique à transmission**. C’est le détail recherché qui justifie le choix.' },
          {
            type: 'retenir',
            items: [
              'En microscopie optique classique, deux points espacés d’environ 0,2 µm peuvent être distingués dans de bonnes conditions.',
              'Le MET permet d’étudier des coupes fines. Le MEB renseigne notamment sur la surface.',
              'Le type de préparation et les détails résolus renseignent mieux que la couleur ou la valeur de la barre à elles seules.',
            ],
          },
        ],
      },

      {
        title: 'Mettre une échelle sur son dessin ou son schéma',
        intro: 'Un dessin d’observation sans échelle est incomplet : voici comment calculer et tracer la barre.',
        blocks: [
          {
            type: 'steps',
            title: 'Tracer une barre d’échelle sur un dessin',
            items: [
              { title: 'Connaître une taille réelle', text: 'Mesurée au microscope (oculaire micrométrique) ou calculée sur un cliché : par exemple une hématie de 7 µm.' },
              { title: 'Mesurer cet élément sur ton dessin', text: 'Par exemple 3,0 cm, soit 30 000 µm.' },
              { title: 'Calculer l’agrandissement du dessin', text: 'A = 30 000 ÷ 7 ≈ 4 300.' },
              { title: 'Choisir une longueur réelle ronde', text: 'Par exemple 10 µm, du même ordre que l’objet dessiné.' },
              { title: 'Calculer la longueur de la barre', text: '10 µm × 4 300 = 43 000 µm = **4,3 cm**. Trace un segment de 4,3 cm à la règle et écris « 10 µm » dessous.' },
            ],
          },
          { type: 'p', text: 'Pour un **schéma** très simplifié (schéma fonctionnel, schéma de synthèse), les proportions ne sont pas respectées : on n’indique pas d’échelle, ou seulement un ordre de grandeur (« cellule d’environ 20 µm »). Les règles complètes du dessin d’observation et du schéma sont détaillées dans la leçon D.5.' },
          {
            type: 'retenir',
            items: [
              'Barre d’échelle d’un dessin : longueur sur le dessin = longueur réelle choisie × agrandissement du dessin.',
              'On choisit une valeur ronde (1, 5, 10, 50 µm…) du même ordre de grandeur que l’objet.',
              'Un schéma fonctionnel n’est pas à l’échelle.',
            ],
          },
        ],
      },
    ],
  },

  guided: {
    intro: 'Utilise les deux schémas à l’échelle et une calculatrice. Les tableaux donnent leurs dimensions pour une impression de 15,4 cm de large, sans les marges. Sur une autre impression ou à l’écran, mesure l’objet et la barre sur le même support. Le rapport reste identique. Pour les petits détails, tu peux utiliser les valeurs du tableau.',
    activities: [
      {
        title: 'Mesurer des cellules sanguines',
        duration: '25 min',
        skills: ['Mesurer', 'Calculer', 'Contrôler'],
        context: 'Sur un modèle, compare la taille d’une hématie à celle d’un polynucléaire neutrophile. Les deux cellules sont dessinées à la même échelle.',
        documents: [
          { label: 'Document 1', title: 'Deux cellules sanguines à la même échelle', image: IMG.cellules, caption: 'Modèle géométrique de mesure. Pour chaque cellule, mesure le diamètre entre les bords externes du contour.' },
          {
            label: 'Document 2',
            title: 'Dimensions pour une impression du modèle de 15,4 cm de large',
            blocks: [
              { type: 'table', head: ['Élément mesuré', 'Longueur sur l’image'], rows: [['Barre d’échelle de 10 µm', '1,80 cm'], ['Diamètre extérieur de l’hématie', '1,26 cm'], ['Diamètre extérieur du polynucléaire', '2,70 cm']] },
            ],
          },
        ],
        questions: [
          { text: 'Calcule le diamètre de l’hématie représentée.', hint: 'Compare le diamètre à la longueur de la barre sur le même document.', answer: 'Diamètre représenté = (1,26 ÷ 1,80) × 10 = 7 µm.' },
          { text: 'Écris ce diamètre en mètre, puis donne son ordre de grandeur.', hint: 'Remplace le préfixe par une puissance de dix et écris le résultat avec un nombre compris entre 1 et 10 comme coefficient.', answer: '7 µm = 7 × 10^-6^ m. Avec la convention de cette leçon, l’ordre de grandeur est 10^-5^ m.' },
          { text: 'Calcule le diamètre du polynucléaire et compare-le à celui de l’hématie.', hint: 'Les deux cellules sont sur la même image. Peut-on comparer leurs diamètres sans refaire deux calculs d’agrandissement ?', answer: 'Diamètre = (2,70 ÷ 1,80) × 10 = 15 µm. Son diamètre vaut environ 2,1 fois celui de l’hématie (15 ÷ 7 ≈ 2,14).' },
          { text: 'Calcule l’agrandissement de l’image imprimée.', hint: 'Convertis 1,8 cm en µm.', answer: '1,8 cm = 18 000 µm. A = 18 000 ÷ 10 = ×1 800.' },
          { text: 'Que devient l’agrandissement si on imprime le même modèle deux fois plus large ? Que représente alors la barre ?', hint: 'La barre et le reste du dessin sont agrandis ensemble. La longueur réelle représentée a-t-elle changé ?', answer: 'Les longueurs imprimées doublent. L’agrandissement passe de ×1 800 à ×3 600 et la barre mesure 3,60 cm. Elle représente toujours 10 µm car elle a été agrandie dans la même proportion que les cellules.' },
        ],
      },
      {
        title: 'Mesurer un organite sur une coupe schématique',
        duration: '25 min',
        skills: ['Identifier', 'Calculer', 'Convertir'],
        context: 'Le modèle représente une coupe à travers un organite et un ribosome voisin. Estime la taille des structures et choisis une technique qui permettrait d’en étudier les détails sur une préparation réelle.',
        documents: [
          { label: 'Document 3', title: 'Organite en coupe et ribosome du cytoplasme', image: IMG.organite, caption: 'Modèle de mesure. Repère les deux axes extérieurs de l’organite et le point circulaire désigné à droite. La barre vaut 0,5 µm.' },
          {
            label: 'Document 4',
            title: 'Dimensions pour une impression du modèle de 15,4 cm de large',
            blocks: [
              { type: 'table', head: ['Élément mesuré', 'Longueur sur l’image'], rows: [['Barre d’échelle « 0,5 µm »', '2,3 cm'], ['Longueur de l’organite central', '11,5 cm'], ['Largeur de l’organite central', '4,4 cm'], ['Diamètre d’un petit grain sombre (ribosome)', 'environ 1 mm']] },
            ],
          },
        ],
        questions: [
          { text: 'Quelle technique choisirais-tu pour distinguer les détails internes et un ribosome d’environ 22 nm dans une coupe ? Justifie avec les unités.', hint: 'Convertis la résolution des instruments en nanomètres et vérifie lequel donne une vue de l’intérieur de la coupe.', answer: 'Un microscope électronique à transmission convient pour examiner une coupe fine. 22 nm = 0,022 µm, soit environ neuf fois moins que 0,2 µm, la limite de résolution usuelle du microscope optique classique. La barre de 0,5 µm sert seulement de référence pour mesurer.' },
          { text: 'Identifie l’organite central à l’aide de sa structure.', hint: 'Regarde le nombre de membranes qui l’entourent et la géométrie des replis internes.', answer: 'C’est une mitochondrie : organite allongé, entouré d’une double membrane, dont la membrane interne forme des replis transversaux, les crêtes.' },
          { text: 'Calcule la longueur et la largeur réelles de cet organite.', hint: 'Compare séparément le grand et le petit axe de l’organite à la même barre de référence.', answer: 'Longueur = (11,5 ÷ 2,3) × 0,5 = 2,5 µm. Largeur = (4,4 ÷ 2,3) × 0,5 ≈ 0,96 µm, soit environ 1 µm. Ces valeurs correspondent bien à une mitochondrie (environ 1 µm de large, de 1 à 10 µm de long).' },
          { text: 'Estime le diamètre d’un ribosome, en µm puis en nm.', hint: '1 mm = 0,1 cm ; 1 µm = 1 000 nm.', answer: 'Diamètre = (0,1 ÷ 2,3) × 0,5 ≈ 0,022 µm = 22 nm. C’est cohérent avec la taille d’un ribosome (20 à 30 nm), une estimation car la mesure d’un grain de 1 mm est imprécise.' },
          { text: 'Calcule l’agrandissement du schéma imprimé et compare-le à celui du premier document (×1 800).', hint: 'Divise une longueur imprimée par la longueur réelle correspondante après conversion dans la même unité.', answer: '2,3 cm = 23 000 µm ; A = 23 000 ÷ 0,5 = ×46 000. Sur des impressions de même largeur, ce document est environ 26 fois plus agrandi que le premier (46 000 ÷ 1 800 ≈ 25,6).' },
        ],
      },
      {
        title: 'Associer microscope et taille des structures',
        duration: '20 min',
        skills: ['Classer', 'Justifier'],
        context: 'Pour un exposé sur l’intestin grêle, quatre descriptions de clichés sont proposées. Chaque barre occupe un dixième de la largeur de son cliché. Appuie-toi sur les préparations et les détails observés pour retrouver une technique compatible.',
        documents: [
          {
            label: 'Document 5',
            title: 'Description de quatre clichés',
            blocks: [
              {
                type: 'table',
                head: ['Cliché', 'Description', 'Barre d’échelle'],
                rows: [
                  ['A', 'Coupe de tissu colorée et observée par transmission de lumière ; villosités visibles', '200 µm'],
                  ['B', 'Balayage de la surface par un faisceau d’électrons ; petits cylindres serrés en relief', '1 µm'],
                  ['C', 'Coupe ultrafine traversée par des électrons ; deux lignes sombres délimitent la membrane', '20 nm'],
                  ['D', 'Coupe de tissu observée à la lumière transmise ; cellules avec leur noyau', '20 µm'],
                ],
              },
            ],
          },
          {
            label: 'Pour aller plus loin',
            title: 'Une observation publiée : des membranes dans une cellule fossile',
            source: 'Demoulin et coll., 2024 · figure 1 présentée par Planet-Vie',
            text: 'La vue A montre la silhouette du fossile en microscopie optique, avec une barre de 50 µm. Les vues B et C montrent des détails de son organisation interne au MET, avec une barre de 200 nm.',
            link: { label: 'Observer les trois clichés sur Planet-Vie', url: 'https://planet-vie.ens.fr/thematiques/evolution/histoire-de-l-evolution/les-premiers-thylakoides-datent-d-au-moins-175' },
          },
        ],
        questions: [
          { text: 'Associe à chaque description le microscope utilisé (optique, électronique à transmission ou électronique à balayage). Justifie.', hint: 'Cherche les indices d’une vue de surface, d’une coupe fine ou d’une observation en lumière visible.', answer: 'A et D : microscope optique, car la lumière traverse le tissu. B : MEB, car le faisceau balaie la surface. C : MET, car les électrons traversent la coupe ultrafine et révèlent les détails d’une membrane de quelques nanomètres.' },
          { text: 'Range les quatre champs du plus large au plus étroit. Pourquoi fallait-il préciser la fraction de largeur occupée par chaque barre ?', hint: 'Si une barre représente le quart du champ, combien de fois sa valeur entre-t-elle dans toute la largeur ?', answer: 'Chaque largeur vaut dix fois sa barre : A, 2 000 µm ; D, 200 µm ; B, 10 µm ; C, 200 nm, soit 0,2 µm. L’ordre est A, D, B, C. Sans connaître la fraction de largeur de chaque barre, leurs valeurs seules ne permettraient pas de classer les champs.' },
          { text: 'Convertis chaque barre d’échelle en mètre, avec une puissance de 10.', hint: 'Prépare deux égalités de conversion, l’une pour le micromètre et l’autre pour le nanomètre.', answer: 'A : 200 µm = 2 × 10^-4^ m ; B : 1 µm = 10^-6^ m ; C : 20 nm = 2 × 10^-8^ m ; D : 20 µm = 2 × 10^-5^ m.' },
          { text: 'Dans la préparation D, un élève dit avoir distingué les contours de ribosomes de 25 nm au microscope optique classique. Est-ce possible ?', hint: 'Quelle séparation minimale deux points doivent-ils avoir pour être distingués avec cet instrument ?', answer: '25 nm = 0,025 µm. Cette dimension est environ huit fois inférieure à la résolution usuelle de 0,2 µm ; le microscope optique classique ne sépare donc pas les bords de chaque ribosome.' },
          { text: 'Sur la figure du fossile, combien de fois la longueur représentée par la barre A dépasse-t-elle celle de la barre B ? Explique ce que le changement de technique permet aux chercheurs d’étudier.', hint: 'Commence par exprimer 50 µm et 200 nm dans la même unité.', answer: '50 µm valent 50 000 nm. Le rapport est 50 000 ÷ 200 = 250. La première vue situe le contour de la cellule. Le MET révèle des membranes internes très fines, interprétées comme des thylakoïdes par les chercheurs. Ce rapport compare les valeurs des barres ; comparer les agrandissements demanderait aussi de mesurer les barres affichées.' },
        ],
      },
      {
        title: 'Placer une échelle sur un dessin',
        duration: '15 min',
        skills: ['Calculer', 'Représenter'],
        context: 'Une élève a réalisé le dessin d’observation d’une cellule de l’épithélium intestinal vue au microscope optique. Au microscope, grâce à l’oculaire micrométrique, elle a mesuré que cette cellule a une hauteur réelle de 24 µm. Sur son dessin, la cellule mesure 9,6 cm de haut.',
        documents: [
          { label: 'Document 6', title: 'Données', text: ['Hauteur réelle de la cellule : 24 µm.', 'Hauteur de la cellule sur le dessin : 9,6 cm.'] },
        ],
        questions: [
          { text: 'Calcule l’agrandissement de son dessin.', hint: 'Le rapport demandé doit être sans unité. Vérifie la conversion entre les dimensions du dessin et celles de l’objet.', answer: '9,6 cm = 96 000 µm ; A = 96 000 ÷ 24 = ×4 000.' },
          { text: 'Quelle longueur doit mesurer, sur le dessin, une barre d’échelle représentant 10 µm ?', hint: 'Utilise l’agrandissement trouvé pour passer d’une longueur réelle à sa représentation sur la feuille.', answer: '10 µm × 4 000 = 40 000 µm = 4,0 cm.' },
          { text: 'Le noyau mesure 2,4 cm sur le dessin. Quelle est sa taille réelle ? Est-ce cohérent ?', hint: 'Le noyau doit pouvoir tenir dans la cellule. Après le calcul, compare les deux dimensions dans la même unité.', answer: '2,4 cm = 24 000 µm ; 24 000 ÷ 4 000 = 6 µm. C’est cohérent avec la taille d’un noyau (5 à 10 µm environ).' },
          { text: 'Pourquoi la barre d’échelle est-elle préférable à l’indication « ×4 000 » si le dessin est photocopié en format réduit ?', hint: 'Qu’est-ce qui est automatiquement réduit dans les mêmes proportions que le dessin ? L’inscription numérique évolue-t-elle aussi ?', answer: 'En réduisant le dessin, la barre est réduite dans la même proportion et représente toujours 10 µm ; l’indication « ×4 000 », elle, devient fausse.' },
        ],
      },
    ],
  },

  review: {
    keyPoints: [
      '1 mm = 1 000 µm ; 1 µm = 1 000 nm ; 1 µm = 10^-6^ m ; 1 nm = 10^-9^ m.',
      'Un ordre de grandeur donne une estimation par une puissance de dix. Comparer les tailles dans la même unité facilite le contrôle d’un calcul.',
      'Le grossissement caractérise le microscope ; l’agrandissement (A = taille sur l’image ÷ taille réelle) caractérise l’image.',
      'Avec une barre d’échelle, la taille réelle se calcule par proportionnalité ; avec un agrandissement, par division après conversion.',
      'On convertit toujours avant de calculer, puis on contrôle le résultat avec l’ordre de grandeur attendu.',
      'En microscopie optique classique, la résolution usuelle est de l’ordre de 0,2 µm. La nature du rayonnement, la préparation et les détails résolus aident à identifier la technique utilisée.',
      'Un dessin d’observation porte une barre d’échelle dont la longueur vaut la longueur réelle choisie multipliée par l’agrandissement.',
    ],
    method: {
      title: 'Déterminer la taille réelle d’un élément sur un cliché',
      steps: [
        'Repérer la **barre d’échelle** (ou l’agrandissement) et son unité.',
        'Mesurer à la règle l’élément et la barre, dans la même unité.',
        'Calculer : taille réelle = (taille de l’élément ÷ taille de la barre) × valeur de la barre.',
        'Exprimer le résultat dans une unité adaptée, avec une précision raisonnable.',
        'Contrôler la cohérence avec l’ordre de grandeur attendu et le microscope utilisé.',
      ],
    },
    vocabulary: [
      { term: 'Micromètre (µm)', definition: 'Millième de millimètre : 10^-6^ m. Unité adaptée aux cellules.' },
      { term: 'Nanomètre (nm)', definition: 'Millième de micromètre : 10^-9^ m. Unité adaptée aux molécules, membranes, virus.' },
      { term: 'Ordre de grandeur', definition: 'Estimation approchée d’une valeur par une puissance de dix.' },
      { term: 'Échelle', definition: 'Rapport entre une longueur représentée et la longueur réelle correspondante.' },
      { term: 'Barre d’échelle', definition: 'Segment tracé sur une image, accompagné de la longueur réelle qu’il représente.' },
      { term: 'Grossissement', definition: 'Caractéristique du microscope : G oculaire × G objectif.' },
      { term: 'Agrandissement', definition: 'Rapport entre la taille sur l’image et la taille réelle (on dit aussi grandissement).' },
      { term: 'Limite de résolution', definition: 'Plus petite distance entre deux points qu’un instrument permet de distinguer.' },
      { term: 'Ultrastructure', definition: 'Organisation interne de la cellule visible seulement au microscope électronique.' },
      { term: 'Électronographie', definition: 'Cliché obtenu au microscope électronique.' },
      { term: 'MET', definition: 'Microscope électronique à transmission : électrons traversant une coupe très fine.' },
      { term: 'MEB', definition: 'Microscope électronique à balayage : image en relief de la surface d’un objet.' },
    ],
    mistakes: [
      { wrong: 'Diviser une longueur en cm par une longueur en µm.', right: 'Convertir toutes les longueurs dans la même unité avant de calculer.' },
      { wrong: 'Utiliser le grossissement du microscope (×1 000) comme agrandissement de la photographie.', right: 'Calculer l’agrandissement de l’image à partir de la barre d’échelle.' },
      { wrong: 'Confondre 1 µm = 100 nm.', right: '1 µm = 1 000 nm.' },
      { wrong: 'Accepter un résultat aberrant (hématie de 70 µm).', right: 'Contrôler systématiquement avec l’ordre de grandeur attendu.' },
      { wrong: 'Penser qu’un fort grossissement permet de voir des ribosomes au microscope optique.', right: 'La limite de résolution (0,2 µm) empêche de séparer des détails plus petits, quel que soit le grossissement.' },
    ],
    quiz: [
      { question: '0,5 µm correspond à :', choices: ['5 nm', '50 nm', '500 nm', '5 000 nm'], answer: 2, explanation: 'Le nanomètre est mille fois plus petit que le micromètre. Un demi-micromètre vaut donc la moitié de 1 000 nm, soit 500 nm.', hints: ['5 nm correspondent à 0,005 µm. Tu as multiplié par 10 au lieu de 1 000.', '50 nm représentent un vingtième de micromètre. On en demande la moitié.', '', '5 000 nm valent 5 µm. Vérifie la position de la virgule.'], studyPart: 1, questionType: 'calculs' },
      { question: 'L’ordre de grandeur d’une hématie de 7 µm est :', choices: ['10^-4^ m', '10^-5^ m', '10^-6^ m', '10^-7^ m'], answer: 1, explanation: '7 µm = 7 × 10^-6^ m. Avec la convention d’arrondi du cours, 7 est supérieur à 5. On retient donc la puissance de dix suivante, 10^-5^ m.', hints: ['Cette puissance correspond à 100 µm, bien au-dessus des 7 µm indiqués.', '', 'Tu as reconnu le préfixe micro. Il faut encore tenir compte du coefficient 7 pour arrondir.', 'Cette puissance représente un dixième de micromètre, plus petit que l’unité de départ.'], studyPart: 1, questionType: 'calculs' },
      { question: 'Deux copies de la même photographie ont des tailles différentes. Comment calculer l’agrandissement propre à chaque tirage ?', choices: ['Grossissement de l’oculaire × celui de l’objectif', 'Taille sur le tirage ÷ taille réelle', 'Taille réelle ÷ taille sur le tirage', 'Longueur de la barre × taille de l’objet'], answer: 1, explanation: 'Exprime les deux longueurs dans la même unité puis divise la taille sur le tirage par la taille réelle. Le rapport est sans unité.', hints: ['Les mêmes objectif et oculaire peuvent donner deux tirages de tailles différentes.', '', 'Ce quotient diminue lorsque le tirage augmente. C’est l’inverse du rapport cherché.', 'Un produit de deux longueurs donne une surface. Un agrandissement est un rapport sans unité.'], studyPart: 2, questionType: 'demarche' },
      { question: 'Sur un cliché, la barre « 10 µm » mesure 2 cm et une cellule mesure 5 cm. Quelle est la longueur réelle de la cellule ?', choices: ['2,5 µm', '4 µm', '25 µm', '100 µm'], answer: 2, explanation: 'La cellule mesure sur le cliché 2,5 fois la longueur de la barre. Sa taille réelle est donc 2,5 × 10 = 25 µm.', hints: ['2,5 indique combien de fois la barre tient dans la cellule. Combien vaut chaque barre ?', 'La cellule est plus longue que la barre sur la photo. Sa taille réelle doit donc dépasser 10 µm.', '', '100 µm représenteraient dix longueurs de barre. Compare directement 5 cm à 2 cm.'], studyPart: 3, questionType: 'calculs' },
      { question: 'Une barre d’échelle de 2 cm représente 0,5 µm. L’agrandissement est :', choices: ['×4', '×400', '×4 000', '×40 000'], answer: 3, explanation: 'Exprime d’abord les deux longueurs en micromètres. Sur l’image, 2 cm valent 20 000 µm. Le rapport 20 000 ÷ 0,5 donne un agrandissement de 40 000.', hints: ['Il manque la conversion des centimètres en micromètres.', '1 cm correspond à 10 000 µm.', 'Vérifie la différence entre le millimètre et le centimètre.', ''], studyPart: 2, questionType: 'calculs' },
      { question: 'Dans de bonnes conditions, la limite de résolution d’un microscope optique classique est de l’ordre de :', choices: ['0,2 mm', '0,2 µm', '0,2 nm', '2 nm'], answer: 1, explanation: 'Elle vaut environ 0,2 µm, soit 200 nm, selon l’objectif et les conditions d’éclairage.', hints: ['0,2 mm valent 200 µm. À cette limite, on ne pourrait même pas distinguer une hématie de 7 µm.', '', 'Tu as gardé la valeur 0,2 en changeant d’unité. Un micromètre contient mille nanomètres.', 'Deux nanomètres sont cent fois plus petits que 200 nm. Vérifie la conversion de 0,2 µm.'], studyPart: 4, questionType: 'notions' },
      { question: 'Quel détail exige une résolution supérieure à celle d’un microscope optique classique et justifie ici le recours à un microscope électronique en transmission (MET) ?', choices: ['Une cellule en noir et blanc', 'Une barre valant 0,5 µm', 'Les deux bords d’une membrane de 8 nm sur une coupe ultrafine', 'Une hématie de 7 µm'], answer: 2, explanation: 'Les contours d’une membrane de 8 nm sont très en dessous de la résolution optique classique. La faible épaisseur de la coupe permet sa traversée par les électrons.', hints: ['Une image optique peut aussi être reproduite en niveaux de gris.', 'La longueur choisie pour la barre ne dit pas quels détails ont été distingués.', '', 'Le diamètre de cette cellule dépasse largement la limite de résolution de l’optique classique.'], studyPart: 4, questionType: 'demarche' },
      { question: 'Pourquoi préfère-t-on une barre d’échelle à l’indication « ×G » ?', choices: ['Elle donne directement la taille de chaque détail.', 'Elle change de taille dans la même proportion que l’image.', 'Elle indique toujours le grossissement de l’objectif.', 'Elle permet de distinguer des détails supplémentaires.'], answer: 1, explanation: 'Si le tirage double de taille, la cellule et la barre doublent ensemble. Leur rapport reste constant. Une mention fixe du type « ×400 » ne suit pas ce changement.', hints: ['Elle indique une longueur de référence. Pour chaque détail, il faut encore calculer un rapport.', '', 'On peut ajouter une barre après avoir changé la taille de l’image, quel que soit l’objectif de départ.', 'Une barre sert à mesurer ce qui est visible. Elle ne modifie pas la résolution de l’image.'], studyPart: 2, questionType: 'demarche' },
    ],
    exercises: [
      {
        title: 'Conversions et ordres de grandeur',
        statement: 'Convertis en µm puis donne l’ordre de grandeur en mètre : a) une villosité intestinale de 0,8 mm ; b) un virus de 120 nm ; c) un ovocyte de 0,12 mm.',
        answer: [
          'a) 0,8 mm = 800 µm = 8 × 10^-4^ m : ordre de grandeur 10^-3^ m.',
          'b) 120 nm = 0,12 µm = 1,2 × 10^-7^ m : ordre de grandeur 10^-7^ m.',
          'c) 0,12 mm = 120 µm = 1,2 × 10^-4^ m : ordre de grandeur 10^-4^ m.',
        ],
      },
      {
        title: 'Détecter une erreur',
        statement: 'Un élève mesure sur une électronographie une mitochondrie de 6 cm et une barre « 1 µm » de 2 cm. Il écrit : « taille réelle = 6 ÷ 2 × 1 = 3 cm ». Corrige son erreur et vérifie la cohérence du résultat.',
        answer: 'Le rapport 6 ÷ 2 = 3 se multiplie par la valeur de la barre, donc par 1 µm : la mitochondrie mesure 3 µm (et non 3 cm). C’est cohérent : une mitochondrie mesure de 1 à quelques micromètres de long.',
      },
      {
        title: 'Choisir le bon microscope',
        statement: 'Peut-on distinguer les deux bords de chaque structure en microscopie optique classique ? Justifie pour le noyau (6 µm), la microvillosité (0,1 µm de diamètre), une bactérie (2 µm) et la membrane plasmique (7,5 nm d’épaisseur).',
        answer: [
          'Noyau (6 µm) et bactérie (2 µm) : oui, ils sont plus grands que la limite de résolution du microscope optique (0,2 µm).',
          'La largeur d’une microvillosité (0,1 µm) et l’épaisseur d’une membrane (0,0075 µm) sont inférieures à la limite optique. Un examen au MET peut en résoudre les bords.',
        ],
      },
    ],
    selfCheck: [
      'Je sais convertir des longueurs entre mm, µm et nm, et les écrire avec une puissance de 10.',
      'Je sais donner l’ordre de grandeur d’un objet biologique.',
      'Je sais distinguer grossissement et agrandissement.',
      'Je sais calculer une taille réelle avec une barre d’échelle ou un agrandissement.',
      'Je sais calculer l’agrandissement d’une image.',
      'Je sais reconnaître le type de microscope utilisé à partir d’un cliché et de son échelle.',
      'Je sais tracer une barre d’échelle sur un dessin.',
    ],
    sources: [
      { title: 'Programmes et ressources en série STL — Éduscol', url: 'https://eduscol.education.gouv.fr/5859/programmes-et-ressources-en-serie-stl' },
      { title: 'Échelles, grossissements, agrandissements — Planet-Vie, ENS de Lyon', url: 'https://planet-vie.ens.fr/thematiques/manipulations-en-svt/echelles-grossissements-agrandissements' },
      { title: 'Ouverture numérique et résolution du microscope — Florida State University', url: 'https://micro.magnet.fsu.edu/primer/anatomy/numaperture.html' },
      { title: 'Mitochondrie — Wikipédia', url: 'https://fr.wikipedia.org/wiki/Mitochondrie' },
    ],
  },
};

export default lesson;
