import { plateFigure } from '../../microscopy';

export default {
  figure: {
    part: 5, model: 'leaves',
    title: "Un bon classement pour les deux formes ?",
    instruction: "Une application distingue les feuilles arrondies des feuilles allongées. Compare ses choix à ceux de la botaniste qui sert de référence. Examine ensuite chaque catégorie séparément.",
  },
  inquiry: {
    part: 4,
    paragraphs: [
      'Dans une collection d’histoire naturelle, l’**identification** consiste à rattacher un spécimen à un groupe connu. La **classification** précise comment on délimite les groupes et comment ils sont reliés. Un nom scientifique d’espèce comporte un nom de genre suivi d’une épithète spécifique. Par convention, le premier commence par une majuscule et le second par une minuscule.',
      'Une clé de détermination peut commencer par un caractère pratique à observer. Un arbre de parenté cherche au contraire à représenter les liens évolutifs. Sur un arbre enraciné, deux groupes sont d’autant plus proches que leur dernier ancêtre commun est récent. Tourner les branches autour d’un nœud ne change pas cette parenté.',
    ],
    example: ['Des ailes pour voler', 'La capacité de voler peut être commode pour décrire un animal. Le vol actif des oiseaux et celui des insectes ont toutefois des origines indépendantes. La ressemblance fonctionnelle ne permet donc pas, à elle seule, de les réunir dans un même groupe de proches parents.'],
    references: [
      { title: 'La classification du vivant · Planet-Vie, ENS', url: 'https://planet-vie.ens.fr/thematiques/evolution/classification-phylogenie/la-classification-du-vivant-mode-d-emploi' },
      { title: 'Qu’est-ce qu’une espèce ? · Muséum national d’Histoire naturelle', url: 'https://www.mnhn.fr/fr/qu-est-ce-qu-une-espece' },
    ],
    title: 'Un livre de zoologie peut-il servir de clé ?',
    context: 'L’index d’un guide classe quatre images par milieu de vie. Un autre dessin du même guide représente un arbre de parenté. On lit ci-dessous, pour chaque nœud de l’arbre, tous les animaux qui en descendent dans cet extrait.',
    caption: 'Groupes emboîtés dans l’arbre simplifié',
    head: ['Nœud', 'Descendants représentés'],
    rows: [
      ['A', 'Dauphin, chat, mésange, truite'],
      ['B', 'Dauphin, chat, mésange'],
      ['C', 'Dauphin, chat'],
    ],
    questions: [
      ['Entre la mésange et le chat, quel animal partage avec le dauphin l’ancêtre commun le plus récent ?', 'Repère le plus petit groupe qui contient à la fois le dauphin et chacun de ces deux animaux.', 'Le groupe C réunit le chat et le dauphin. Leur ancêtre commun est plus récent que celui du groupe B, qui inclut aussi la mésange.'],
      ['Pourquoi le guide peut-il pourtant placer le dauphin sur la même double page que la truite ?', 'Que classe l’index du guide ?', 'Les deux vivent en milieu aquatique. Le classement par habitat permet de retrouver une image. Il n’indique pas ici le degré de parenté.'],
      ['Un montage place la truite juste à côté du dauphin en gardant les groupes A, B et C. Faut-il corriger l’arbre ?', 'Que représentent les nœuds, indépendamment de la distance sur le papier ?', 'Si les groupes emboîtés sont conservés, la parenté représentée reste la même. La proximité des images sur la page n’est pas le critère à lire.'],
    ],
    source: 'Arbre schématique de quatre vertébrés',
  },
  critique: {
    part: 4,
    title: 'Un taux global cache une catégorie oubliée',
    context: 'Un logiciel de classement des images d’un musée a été évalué sur 100 documents annotés par des spécialistes. Le lot comprend 95 dessins et 5 photographies. Le logiciel a donné la réponse « dessin » pour chacun des 100 documents.',
    claim: 'Le logiciel a 95 % de réussite. Je peux donc lui confier le repérage des photographies.',
    prompt: 'Quel dénominateur choisir pour juger la tâche demandée au logiciel ?',
    analysis: [
      'La fraction **95/100** répond à la question « Combien de documents ont été bien classés dans l’ensemble ? ». Les 95 dessins sont effectivement bien classés. La catégorie la plus fréquente domine ici la valeur globale.',
      'La tâche porte sur les photographies. Parmi les cinq photographies présentes, aucune n’a été reconnue. Le calcul pertinent pour cette tâche est donc **0/5**. Un score global doit être accompagné du détail par catégorie, surtout si les effectifs sont très déséquilibrés.',
    ],
    rewrite: 'Le logiciel classe correctement 95 documents sur 100, mais manque les cinq photographies. Sur ce lot, il ne permet donc pas de repérer la catégorie recherchée.',
  },
  skill: 'Évaluer la solidité d’un classement et justifier une réponse indéterminée.',
  parts: [
    ['Ce qu’une ressemblance permet de dire',
      'Une planche de collection rassemble des images ordonnées selon des caractères visibles. Deux profils semblables peuvent appartenir à des objets différents. À l’inverse, un objet vu de face et de côté peut recevoir deux descriptions différentes. La première difficulté consiste donc à préciser ce que représente chaque description.',
      plateFigure(0, 'Diatomées sur fond noir. On distingue des contours circulaires et des silhouettes allongées. La forme seule ne donne pas un nom d’espèce.'),
      'Une collection de référence est toujours délimitée. Si une légende correspond à un seul exemplaire du catalogue, elle constitue une proposition dans ce catalogue. D’autres possibilités peuvent exister en dehors de lui.',
      { type: 'warning', title: 'Une absence dans l’archive', text: '« Aucun portrait avec ces caractères dans l’archive » et « cet objet n’existe pas » sont deux affirmations de portée très différente.' }],
    ['Lire la qualité d’un classement',
      'Un musée fait relire les légendes proposées par un logiciel. La proportion de légendes justes parmi les propositions mesure la **précision du classement**. La part d’images qui reçoivent une proposition mesure sa **couverture**. Il faut donner les deux si le logiciel peut s’abstenir.',
      { type: 'example', title: 'Un score à nuancer', text: 'Sur 100 images, un logiciel propose 20 légendes, toutes exactes. Sa précision sur les propositions est de 100 %. Sa couverture est de 20 %. Quatre images sur cinq restent sans légende.' },
      'Une catégorie très fréquente peut masquer des erreurs fréquentes dans une catégorie rare. Un bilan par groupe aide à repérer cette situation. Pour évaluer une reconnaissance sur des images nouvelles, distingue les exemples déjà étudiés des images réellement inédites.'],
  ],
  activity: {
    title: 'Quel bilan publier pour le catalogue du musée ?',
    context: 'Une équipe compare des légendes automatiques aux notices validées de 100 illustrations inédites. Chaque illustration relève d’une seule famille de dessins. Le logiciel peut classer, se tromper ou s’abstenir.',
    caption: 'Résultats de la relecture des légendes',
    head: ['Famille de dessins', 'Justes', 'Erronées', 'Sans réponse'], rows: [['Rosaces', '72', '4', '4'], ['Fuseaux', '8', '6', '6']],
    questions: [
      ['Sur combien d’images le logiciel propose-t-il une légende ?', 'Additionne les bonnes et les mauvaises propositions.', 'Il propose 72 + 4 + 8 + 6 = 90 légendes. Les dix autres images restent sans réponse. La couverture vaut 90 %.'],
      ['Le musée peut-il écrire « 80 % des légendes proposées sont justes » ?', 'Quel est le dénominateur de « parmi les propositions » ?', '80 légendes sont justes sur les 90 proposées, soit environ 88,9 %. Le chiffre de 80 % porte sur les 100 illustrations reçues.'],
      ['Quel groupe est le moins bien servi si on vise une légende correcte pour chaque image ?', 'Rapporte les réponses justes au total de chaque ligne.', '72/80 donnent 90 % pour les rosaces et 8/20 donnent 40 % pour les fuseaux. La moyenne globale masque cet écart.'],
    ],
  },
  vocabulary: [
    ['Couverture', 'Ici, part des images pour lesquelles une réponse est proposée.'],
    ['Précision du classement', 'Ici, part de réponses correctes parmi les propositions formulées.'],
    ['Référence', 'Élément documenté utilisé comme point de comparaison.'],
  ],
  mistake: ['Un excellent score global vaut pour toutes les catégories.', 'Les catégories les plus représentées pèsent davantage dans le bilan global. Vérifie aussi les résultats par catégorie.'],
  takeaway: 'Précise le périmètre des références et le dénominateur de chaque score avant de conclure.',
  exercise: ['Écrire une légende provisoire', 'Une photo correspond aux silhouettes A et C d’un catalogue dont il manque deux pages. Formule une conclusion honnête.', '« Les silhouettes A et C sont compatibles avec la photo parmi les pages disponibles. La forme visible et le catalogue incomplet ne permettent pas de trancher. »'],
};
