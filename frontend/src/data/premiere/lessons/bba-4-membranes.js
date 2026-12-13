import { img, simulatedMicrograph } from '../media';
import metMembrane from '../../../assets/courses/premiere/bba-4-membranes/met-membrane.webp';
import metMembrane720 from '../../../assets/courses/premiere/bba-4-membranes/met-membrane-720.webp';
import phospholipide from '../../../assets/courses/premiere/bba-4-membranes/phospholipide.webp';
import micelleBicouche from '../../../assets/courses/premiere/bba-4-membranes/micelle-bicouche.webp';
import micelleBicouche720 from '../../../assets/courses/premiere/bba-4-membranes/micelle-bicouche-720.webp';
import mosaique from '../../../assets/courses/premiere/bba-4-membranes/mosaique-fluide.webp';
import mosaique720 from '../../../assets/courses/premiere/bba-4-membranes/mosaique-fluide-720.webp';
import transportRecepteur from '../../../assets/courses/premiere/bba-4-membranes/transporteur-recepteur.webp';
import transportRecepteur720 from '../../../assets/courses/premiere/bba-4-membranes/transporteur-recepteur-720.webp';

const IMG = {
  met: simulatedMicrograph(metMembrane, 'Cliché de microscopie électronique à transmission en noir et blanc : les membranes plasmiques de deux cellules voisines apparaissent chacune comme deux fines lignes sombres séparées par une ligne claire.', 1536, 1024, metMembrane720),
  phospholipide: img(phospholipide, 'Schéma au crayon d’un phospholipide : tête hydrophile (groupement phosphate et glycérol, en vert) et deux queues hydrophobes d’acides gras, dont une coudée ; à côté, son symbole simplifié.', 'schema', 933, 1400),
  micelleBicouche: img(micelleBicouche, 'Schéma au crayon de molécules amphiphiles dans l’eau : une micelle, une bicouche phospholipidique et un liposome, têtes hydrophiles tournées vers l’eau.', 'schema', 1400, 933, micelleBicouche720),
  mosaique: img(mosaique, 'Schéma au crayon d’un fragment de membrane plasmique en perspective : bicouche phospholipidique, protéine transmembranaire, canal, protéine périphérique, glycoprotéine et cholestérol.', 'schema', 1400, 933, mosaique720),
  transportRecepteur: img(transportRecepteur, 'Schéma au crayon comparant un transporteur, qui fait traverser la membrane à une molécule, et un récepteur, qui fixe une molécule informative restant à l’extérieur et déclenche une réponse cellulaire.', 'schema', 1400, 933, transportRecepteur720),
};

const lesson = {
  version: 2,
  id: 'bba-4-membranes',
  duration: 'Environ 3 séances (cours, observation d’électronographies et exercices)',
  hook: {
    image: IMG.met,
    question: 'Une enveloppe cent fois plus fine qu’une bulle de savon sépare chacune de tes cellules de son milieu. Comment une couche aussi fine peut-elle être à la fois une barrière et une porte ?',
    text: 'La membrane plasmique ne mesure que 7 à 8 nanomètres d’épaisseur : il faut un microscope électronique pour la voir. Pourtant, elle trie ce qui entre et sort de la cellule, reçoit des messages et permet aux cellules de se reconnaître. Dans ce chapitre, tu découvres comment des molécules amphiphiles s’organisent spontanément dans l’eau, comment est construite une membrane et quel rôle jouent ses protéines.',
  },
  objectives: [
    'Identifier dans une biomolécule les zones hydrophiles et hydrophobes et prévoir son comportement dans l’eau.',
    'Schématiser un phospholipide en faisant apparaître ses parties hydrophile et hydrophobe.',
    'Expliquer la formation de micelles et de bicouches par des molécules amphiphiles dans l’eau.',
    'Représenter schématiquement une membrane biologique dans un environnement aqueux (modèle de la mosaïque fluide).',
    'Expliquer la différence fonctionnelle entre un transporteur et un récepteur.',
  ],
  prerequisites: [
    'Acides gras, glycérol, fonction ester, triglycérides, cholestérol (chapitre « Glucides, protides, lipides »).',
    'Polarité, liaison hydrogène, hydrophile et hydrophobe.',
    'Protéines : structure tridimensionnelle et acides aminés hydrophobes (chapitre « Glucides et protéines »).',
  ],
  program: [
    'Identifier dans une biomolécule les zones pouvant interagir avec l’eau ; prévoir les liaisons faibles qui peuvent s’établir avec l’eau.',
    'Schématiser un phospholipide.',
    'Représenter schématiquement une membrane biologique dans un environnement aqueux.',
    'Expliquer la différence fonctionnelle entre un récepteur et un transporteur.',
  ],

  course: {
    parts: [
      {
        title: 'Les phospholipides, des molécules amphiphiles',
        intro: 'Les membranes sont construites avec un lipide particulier, qui possède à la fois une partie qui aime l’eau et une partie qui la fuit.',
        blocks: [
          { type: 'definition', term: 'Phospholipide', text: 'lipide formé d’un **glycérol** dont deux fonctions alcool sont estérifiées par **deux acides gras** et la troisième par un **groupement phosphate**, lui-même lié à un petit groupement polaire (choline, éthanolamine, sérine…). Exemple : la phosphatidylcholine (ou lécithine), abondante dans le jaune d’œuf et le soja.' },
          { type: 'figure', image: IMG.phospholipide, caption: 'Un phospholipide : une tête hydrophile (groupement phosphate et groupement polaire, fixés sur le glycérol) et deux queues hydrophobes. La double liaison _cis_ d’un acide gras insaturé crée un coude. À droite, le symbole utilisé dans les schémas de membranes.', size: 'small' },
          {
            type: 'compare',
            title: 'Deux parties aux propriétés opposées',
            columns: [
              { title: 'La tête', subtitle: 'hydrophile', items: ['Groupement phosphate chargé négativement et groupement polaire (souvent chargé).', 'Établit des liaisons hydrogène et des interactions électriques avec les molécules d’eau.'] },
              { title: 'Les deux queues', subtitle: 'hydrophobes', items: ['Longues chaînes hydrocarbonées des acides gras (C–C et C–H, apolaires).', 'Ne forment pas de liaisons avec l’eau : elles se regroupent entre elles.'] },
            ],
          },
          { type: 'definition', term: 'Molécule amphiphile', text: 'molécule qui possède à la fois une partie **hydrophile** et une partie **hydrophobe**. Les phospholipides, les acides gras, les savons et les détergents sont amphiphiles.' },
          {
            type: 'table',
            caption: 'Triglycéride ou phospholipide ?',
            head: ['Caractère', 'Triglycéride', 'Phospholipide'],
            rows: [
              ['Glycérol estérifié par', '3 acides gras', '2 acides gras + 1 groupement phosphate'],
              ['Comportement dans l’eau', 'Entièrement hydrophobe : gouttelettes', 'Amphiphile : s’organise en bicouches'],
              ['Rôle principal', 'Réserve d’énergie', 'Constituant des membranes'],
            ],
          },
          {
            type: 'steps',
            title: 'Schématiser un phospholipide',
            items: [
              'Dessiner un petit cercle pour la tête (on peut le colorier ou le hachurer).',
              'Tracer sous le cercle deux traits parallèles pour les deux queues d’acides gras.',
              'Annoter : « tête hydrophile (groupement phosphate) », « queues hydrophobes (chaînes d’acides gras) ».',
            ],
          },
          {
            type: 'retenir',
            items: [
              'Phospholipide = glycérol + 2 acides gras + groupement phosphate lié à un groupement polaire.',
              'Tête hydrophile (phosphate, chargé) et deux queues hydrophobes (chaînes d’acides gras) : c’est une molécule amphiphile.',
              'Symbole : un cercle (tête) et deux traits (queues).',
            ],
          },
        ],
      },

      {
        title: 'Dans l’eau : micelles et bicouches',
        intro: 'Verse des molécules amphiphiles dans l’eau : sans aucune intervention, elles s’assemblent en structures ordonnées.',
        blocks: [
          { type: 'p', text: 'Les parties hydrophobes ne peuvent pas établir de liaisons hydrogène avec l’eau. Les molécules amphiphiles s’organisent donc **spontanément** de façon que leurs **parties hydrophobes se regroupent à l’abri de l’eau**, tandis que leurs **parties hydrophiles restent au contact de l’eau**. Deux grands types d’assemblage en résultent.' },
          { type: 'definition', term: 'Micelle', text: 'petite sphère formée de molécules amphiphiles à **une seule queue** (acides gras, savons, détergents) : les têtes hydrophiles forment la surface, au contact de l’eau ; les queues hydrophobes sont regroupées au centre.' },
          { type: 'definition', term: 'Bicouche phospholipidique', text: 'double couche de phospholipides disposés **queue contre queue** : les têtes hydrophiles sont tournées vers l’eau de part et d’autre, les queues hydrophobes forment le cœur de la bicouche. Une bicouche se referme spontanément sur elle-même en une vésicule (**liposome**), qui contient de l’eau.' },
          { type: 'figure', image: IMG.micelleBicouche, caption: 'Assemblages de molécules amphiphiles dans l’eau : micelle (molécules à une queue), bicouche phospholipidique et liposome (molécules à deux queues). Dans tous les cas, les queues hydrophobes sont à l’abri de l’eau.', size: 'wide' },
          { type: 'p', text: 'La forme de la molécule détermine l’assemblage : une molécule à une queue a une forme de cône et forme des micelles ; un phospholipide, avec ses deux queues, a une forme de cylindre et forme surtout des **bicouches**. Toutes les membranes biologiques sont construites sur une bicouche.' },
          {
            type: 'cards',
            items: [
              { title: 'Se laver les mains', text: 'Le savon forme des micelles : les graisses sont piégées dans le cœur hydrophobe des micelles et emportées par l’eau.', tone: 'blue' },
              { title: 'Digérer les graisses', text: 'Dans l’intestin, les sels biliaires (amphiphiles) forment des micelles avec les produits de digestion des lipides, ce qui facilite leur absorption.', tone: 'yellow' },
              { title: 'Extraire l’ADN', text: 'Le détergent détruit les bicouches des membranes : les cellules éclatent et libèrent leur ADN.', tone: 'green' },
              { title: 'Transporter un médicament', text: 'Des liposomes ou des nanoparticules lipidiques transportent des médicaments ou l’ARN messager de certains vaccins.', tone: 'red' },
            ],
          },
          {
            type: 'retenir',
            items: [
              'Dans l’eau, les molécules amphiphiles regroupent spontanément leurs parties hydrophobes à l’abri de l’eau.',
              'Molécules à une queue → micelles ; phospholipides (deux queues) → bicouches, qui se referment en liposomes.',
              'La bicouche phospholipidique est la structure de base de toutes les membranes biologiques.',
            ],
          },
        ],
      },

      {
        title: 'La membrane plasmique : le modèle de la mosaïque fluide',
        intro: 'La membrane plasmique délimite la cellule. Les membranes du noyau, des mitochondries et des autres organites sont construites sur le même modèle.',
        blocks: [
          { type: 'p', text: 'Au **microscope électronique à transmission**, une membrane apparaît comme deux fines lignes sombres séparées par une ligne claire, sur une épaisseur totale d’environ **7,5 nm**. Elle est invisible au microscope optique, dont la limite de résolution est d’environ 0,2 µm (200 nm).' },
          { type: 'figure', image: IMG.met, caption: 'Aspect caractéristique de deux membranes voisines en coupe. Chaque membrane est représentée par deux liserés sombres séparés par une bande plus claire.', size: 'wide' },
          {
            type: 'list',
            title: 'Composition de la membrane plasmique',
            items: [
              '**Lipides** : surtout des phospholipides, du **cholestérol** (dans les cellules animales) et des glycolipides.',
              '**Protéines** : en masse, à peu près autant que de lipides ; elles assurent la plupart des fonctions de la membrane.',
              '**Glucides** : quelques pour cent, fixés sur des lipides (glycolipides) ou des protéines (glycoprotéines), uniquement sur la **face externe**.',
            ],
          },
          { type: 'definition', term: 'Modèle de la mosaïque fluide', text: 'modèle de la membrane proposé par Seymour Jonathan Singer et Garth Nicolson en 1972. **Mosaïque** : des protéines variées sont insérées dans la bicouche phospholipidique, comme les pièces d’une mosaïque. **Fluide** : les phospholipides et beaucoup de protéines se déplacent latéralement dans leur couche ; la membrane n’est pas une structure figée.' },
          { type: 'figure', image: IMG.mosaique, caption: 'La membrane plasmique selon le modèle de la mosaïque fluide. Les glucides des glycoprotéines sont tournés vers le milieu extracellulaire ; le cholestérol s’intercale entre les phospholipides.', size: 'wide' },
          {
            type: 'compare',
            title: 'Deux façons de s’associer à la bicouche',
            columns: [
              { title: 'Protéines transmembranaires', subtitle: 'ou intrinsèques', items: ['Traversent toute la bicouche.', 'Leur partie au contact des queues est riche en acides aminés **hydrophobes** ; leurs parties en contact avec l’eau, de chaque côté, sont **hydrophiles**.', 'Exemples : transporteurs, la plupart des récepteurs.'] },
              { title: 'Protéines périphériques', subtitle: 'ou extrinsèques', items: ['Situées à la surface de la membrane, d’un seul côté.', 'Liées par des liaisons faibles aux têtes des phospholipides ou à d’autres protéines.', 'Exemples : protéines du cytosquelette fixées sous la membrane.'] },
            ],
          },
          { type: 'note', title: 'Une membrane asymétrique', text: 'Les deux faces de la membrane ne sont pas identiques : les glucides ne se trouvent que sur la face externe, où ils forment un « manteau » (glycocalyx) qui intervient dans la **reconnaissance** des cellules, par exemple les antigènes des groupes sanguins A, B et O. Le passage d’un phospholipide d’une couche à l’autre est rare.' },
          {
            type: 'steps',
            title: 'Représenter une membrane biologique dans un environnement aqueux',
            items: [
              { title: 'Les deux milieux', text: 'Indiquer de part et d’autre « milieu extracellulaire (aqueux) » et « cytoplasme (aqueux) ».' },
              { title: 'La bicouche', text: 'Dessiner deux rangées de symboles de phospholipides, têtes vers l’eau de chaque côté, queues face à face au centre.' },
              { title: 'Les protéines', text: 'Placer au moins une protéine transmembranaire traversant la bicouche et une protéine périphérique d’un seul côté.' },
              { title: 'Les glucides', text: 'Ajouter des chaînes de glucides uniquement sur la face externe (glycoprotéine, glycolipide).' },
              { title: 'Légender et titrer', text: 'Légendes à la règle : parties hydrophiles et hydrophobes, protéines, cholestérol ; titre : « Organisation de la membrane plasmique (modèle de la mosaïque fluide) ».' },
            ],
          },
          {
            type: 'critique',
            title: 'Lire les deux faces de la bicouche',
            context: 'Une coupe schématique de membrane montre deux compartiments aqueux, un de chaque côté de la bicouche. Le dessin des phospholipides doit être légendé.',
            claim: 'Toutes les têtes sont tournées vers l’extérieur de la cellule puisque les têtes aiment l’eau.',
            prompt: 'Quel milieu a été oublié dans le raisonnement ?',
            analysis: [
              'Le cytosol est lui aussi un milieu aqueux. Il faut considérer séparément le feuillet externe et le feuillet qui regarde le cytosol.',
              'Les têtes hydrophiles des deux feuillets sont au contact des milieux aqueux. Les chaînes hydrophobes sont tournées les unes vers les autres au cœur de la bicouche.',
            ],
            rewrite: 'Les têtes du feuillet externe regardent le milieu extracellulaire et celles du feuillet interne le cytosol. Les chaînes hydrophobes se font face à l’intérieur de la membrane.',
          },
          {
            type: 'retenir',
            items: [
              'Membrane plasmique = bicouche phospholipidique (≈ 7,5 nm) + cholestérol + protéines + glucides sur la face externe.',
              'Au microscope électronique : deux lignes sombres et une ligne claire.',
              'Modèle de la mosaïque fluide : protéines insérées dans une bicouche où lipides et protéines se déplacent latéralement.',
              'Protéines transmembranaires (parties hydrophobes dans la bicouche) et protéines périphériques (en surface).',
            ],
          },
        ],
      },

      {
        title: 'Une barrière sélective : transporteurs et récepteurs',
        intro: 'La bicouche arrête la plupart des molécules utiles à la cellule. Ce sont ses protéines qui ouvrent des passages et captent les messages.',
        blocks: [
          { type: 'p', text: 'Le cœur hydrophobe de la bicouche laisse passer facilement les **petites molécules apolaires** (dioxygène O~2~, dioxyde de carbone CO~2~, hormones stéroïdiennes). Les petites molécules polaires non chargées (eau, urée) la traversent lentement. Les **ions** (Na^+^, K^+^, Cl^−^) et les **grosses molécules polaires** (glucose, acides aminés) ne la traversent pratiquement pas : leur passage nécessite des protéines. La membrane a une **perméabilité sélective**.' },
          { type: 'definition', term: 'Transporteur', text: 'protéine transmembranaire qui permet à une substance précise de **traverser la membrane**. Elle est **spécifique** : elle ne laisse passer qu’une substance ou une famille de substances. Exemples : les transporteurs du glucose (GLUT), les aquaporines (canaux à eau), la pompe à ions sodium et potassium (Na^+^/K^+^-ATPase).' },
          { type: 'definition', term: 'Récepteur', text: 'protéine, le plus souvent transmembranaire, qui **fixe spécifiquement une molécule informative** (hormone, neurotransmetteur) sur un site de forme complémentaire. La fixation modifie la conformation du récepteur et déclenche une **réponse dans la cellule**. La molécule informative **ne traverse pas** la membrane.' },
          { type: 'figure', image: IMG.transportRecepteur, caption: 'Transporteur et récepteur : la molécule transportée traverse la membrane ; la molécule informative reste à l’extérieur, mais sa fixation au récepteur déclenche une réponse cellulaire.', size: 'wide' },
          {
            type: 'table',
            caption: 'Transporteur ou récepteur : la différence fonctionnelle',
            head: ['Critère', 'Transporteur', 'Récepteur'],
            rows: [
              ['Molécule prise en charge', 'Substance à faire entrer ou sortir (nutriment, ion, eau)', 'Molécule informative (hormone, neurotransmetteur)'],
              ['Devenir de cette molécule', '**Traverse la membrane**', '**Reste à l’extérieur**, fixée au récepteur'],
              ['Conséquence', 'Modification de la composition du milieu intérieur de la cellule', 'Transmission d’un message : réponse de la cellule'],
              ['Point commun', 'Protéine membranaire spécifique', 'Protéine membranaire spécifique'],
              ['Exemples', 'GLUT (glucose), aquaporines (eau)', 'Récepteur de l’insuline, récepteur de l’ADH'],
            ],
          },
          { type: 'example', title: 'deux cellules spécialisées', text: ['Une **cellule de l’intestin** (entérocyte) possède du côté de l’intestin un transporteur qui fait entrer le glucose avec des ions Na^+^ (SGLT1), et du côté du sang un autre transporteur (GLUT2) qui le fait sortir : le glucose traverse la cellule.', 'Une **cellule du rein** possède des récepteurs de l’hormone antidiurétique (ADH). Quand l’ADH s’y fixe, la cellule insère des aquaporines dans sa membrane et réabsorbe davantage d’eau.'] },
          { type: 'note', title: 'Le cas des hormones stéroïdiennes', text: 'Les hormones stéroïdiennes (testostérone, œstradiol, cortisol), dérivées du cholestérol, sont hydrophobes : elles traversent la bicouche et se fixent sur des **récepteurs situés à l’intérieur** de la cellule. Les hormones hydrophiles (insuline, ADH) ne peuvent pas traverser : leurs récepteurs sont membranaires.' },
          {
            type: 'retenir',
            items: [
              'La bicouche laisse passer les petites molécules apolaires, mais pas les ions ni les grosses molécules polaires : perméabilité sélective.',
              'Transporteur : protéine qui fait traverser la membrane à une substance précise.',
              'Récepteur : protéine qui fixe une molécule informative, sans la faire entrer, et déclenche une réponse de la cellule.',
              'Transporteurs et récepteurs sont des protéines spécifiques ; leur forme détermine la molécule prise en charge.',
            ],
          },
        ],
      },
    ],
  },

  guided: {
    intro: 'Chaque activité s’appuie sur des documents. Réponds d’abord seul(e), en phrases complètes : tu peux écrire ta réponse directement sous la question. Utilise le « coup de pouce » si tu bloques, puis compare avec la correction.',
    activities: [
      {
        title: 'Qui traverse la bicouche ?',
        duration: '25 min',
        skills: ['Exploiter des données', 'Relier structure et propriété', 'Argumenter'],
        context: 'On fabrique au laboratoire des bicouches lipidiques artificielles, sans aucune protéine, et on teste leur perméabilité à différentes substances.',
        documents: [
          {
            label: 'Document 1',
            title: 'Perméabilité d’une bicouche lipidique artificielle',
            blocks: [
              {
                type: 'table',
                head: ['Substance', 'Caractéristiques', 'Passage à travers la bicouche'],
                rows: [
                  ['Dioxygène O~2~, dioxyde de carbone CO~2~', 'Petites molécules apolaires', 'Rapide'],
                  ['Eau H~2~O, urée', 'Petites molécules polaires non chargées', 'Lent'],
                  ['Glucose', 'Molécule polaire plus grosse (cinq –OH)', 'Très lent'],
                  ['Ions Na^+^, K^+^, Cl^−^', 'Petits ions chargés, entourés de molécules d’eau', 'Pratiquement nul'],
                ],
              },
            ],
            source: 'Données classiques de biologie cellulaire (ordres de grandeur)',
          },
        ],
        questions: [
          { text: 'Classe les substances de la plus perméante à la moins perméante, et relève les deux caractéristiques qui influencent le passage.', hint: 'Lis le sens de variation de la grandeur du tableau. Pour discuter un facteur, choisis si possible deux substances comparables pour l’autre facteur.', answer: 'O~2~ et CO~2~ > eau et urée > glucose > ions. Le passage dépend de la polarité (ou de la charge) et de la taille : les petites molécules apolaires passent le mieux, les ions et les grosses molécules polaires le moins.' },
          { text: 'Explique pourquoi les ions ne traversent pratiquement pas la bicouche.', hint: 'Quelle zone de la bicouche doivent-ils franchir ?', answer: 'Pour traverser, un ion devrait franchir le cœur hydrophobe formé par les queues des phospholipides. Chargé et entouré de molécules d’eau, il ne peut pas établir d’interactions avec ces chaînes apolaires : il est arrêté.' },
          { text: 'Les cellules absorbent pourtant rapidement du glucose et des ions. Que peut-on en déduire sur la membrane réelle ?', hint: 'La bicouche du modèle et la membrane d’une cellule ont-elles exactement les mêmes constituants ?', answer: 'La membrane réelle contient, en plus de la bicouche, des protéines (transporteurs, canaux) qui permettent le passage spécifique du glucose et des ions.' },
          { text: 'Prévois le comportement de la testostérone, hormone stéroïdienne dérivée du cholestérol, vis-à-vis de la bicouche. Justifie.', hint: 'Compare la nature chimique du stéroïde à celle du cœur de la membrane.', answer: 'La testostérone est essentiellement hydrophobe (noyau stérane) : elle traverse facilement le cœur hydrophobe de la bicouche, sans transporteur.' },
        ],
      },
      {
        title: 'Micelles, bicouches et savon',
        duration: '25 min',
        skills: ['Identifier', 'Schématiser', 'Expliquer'],
        context: 'Un savon est un mélange de sels d’acides gras. On compare son comportement dans l’eau à celui des phospholipides.',
        documents: [
          { label: 'Document 2', title: 'Formule de l’oléate de sodium, constituant d’un savon', text: ['CH~3~–(CH~2~)~7~–CH=CH–(CH~2~)~7~–COO^−^ Na^+^'] },
          { label: 'Document 3', title: 'Observations', text: ['Expérience 1 : de l’oléate de sodium agité dans l’eau forme des milliers de minuscules sphères, les micelles.', 'Expérience 2 : des phospholipides agités dans l’eau forment des vésicules creuses, remplies d’eau, dont la paroi est une bicouche (liposomes).', 'Expérience 3 : de l’huile agitée dans l’eau forme des gouttelettes qui remontent ; si l’on ajoute du savon, l’huile reste dispersée en fines gouttelettes.'] },
          { label: 'Document 4', title: 'Assemblages dans l’eau', image: IMG.micelleBicouche, caption: 'Micelle, bicouche et liposome.' },
        ],
        questions: [
          { text: 'Repère, dans la formule de l’oléate de sodium, la partie hydrophile et la partie hydrophobe. Comment qualifie-t-on une telle molécule ?', hint: 'Recherche une région portant une charge et une longue partie faite surtout de carbone et d’hydrogène.', answer: 'La partie hydrophile est le groupement carboxylate –COO^−^ (chargé) ; la partie hydrophobe est la longue chaîne hydrocarbonée CH~3~–(CH~2~)~7~–CH=CH–(CH~2~)~7~–. C’est une molécule amphiphile.' },
          { text: 'Schématise une micelle d’oléate dans l’eau en symbolisant chaque molécule par un cercle (tête) et un trait (queue). Justifie l’orientation des molécules.', hint: 'À la périphérie du cercle, quelle partie est au contact direct de l’eau ? Que devient l’autre partie au centre ?', answer: 'Les cercles forment la surface de la sphère, au contact de l’eau ; les traits sont tous dirigés vers le centre. Ainsi, les parties hydrophiles interagissent avec l’eau et les parties hydrophobes sont regroupées à l’abri de l’eau.' },
          { text: 'Pourquoi les phospholipides forment-ils des bicouches plutôt que des micelles ?', hint: 'Compare le nombre de queues.', answer: 'Un phospholipide possède deux queues : sa forme est à peu près cylindrique et les molécules ne peuvent pas se regrouper en une petite sphère. Elles se placent côte à côte en deux couches, queue contre queue, têtes vers l’eau de chaque côté.' },
          { text: 'Explique, à l’aide de l’expérience 3, comment le savon élimine une tache de graisse.', hint: 'Dans le dessin, quelle partie de la molécule peut se retrouver au contact de la graisse et laquelle reste tournée vers l’eau ?', answer: 'Les chaînes hydrophobes des molécules de savon s’associent à la graisse (hydrophobe), tandis que leurs têtes restent au contact de l’eau. La graisse se retrouve enfermée au cœur des micelles, dispersée dans l’eau, et elle est emportée au rinçage.' },
        ],
      },
      {
        title: 'Lire une électronographie de membrane',
        duration: '25 min',
        skills: ['Observer', 'Calculer', 'Schématiser'],
        context: 'Les premières images de membranes ont été obtenues au microscope électronique dans les années 1950. Elles ont permis de proposer des modèles de leur organisation.',
        documents: [
          { label: 'Document 5', title: 'Membranes plasmiques de deux cellules voisines', image: IMG.met, caption: 'Représentation de l’aspect des membranes en coupe au MET. Utilise le document 6 pour le calcul.' },
          { label: 'Document 6', title: 'Données simulées pour le calcul', text: ['On considère une photographie imprimée à un agrandissement de ×300 000. L’épaisseur d’une membrane sur cette impression vaut 2,25 mm. Ces deux valeurs suffisent pour le calcul.', 'Sur une coupe contrastée, les deux bords de la membrane peuvent apparaître plus sombres que sa zone centrale. Ce contraste dépend de la préparation de l’échantillon.'] },
        ],
        questions: [
          { text: 'Décris l’aspect d’une membrane sur le document 5.', hint: 'Décris le nombre de bandes et leur contraste avant de les associer à des molécules.', answer: 'Chaque membrane apparaît comme deux fines lignes sombres parallèles, séparées par une bande claire.' },
          { text: 'Calcule l’épaisseur réelle de la membrane, en nanomètres.', hint: 'Taille réelle = taille sur le cliché ÷ grandissement ; 1 mm = 1 000 000 nm.', answer: '2,25 mm = 2 250 000 nm. Épaisseur réelle = 2 250 000 ÷ 300 000 = 7,5 nm.' },
          { text: 'Pourquoi cette structure est-elle invisible au microscope optique ?', hint: 'Compare l’épaisseur, exprimée en nanomètres, à la distance minimale entre deux détails discernables.', answer: 'Sa limite de résolution est d’environ 0,2 µm, soit 200 nm : une membrane de 7,5 nm d’épaisseur est beaucoup trop fine pour être distinguée. Il faut le microscope électronique, dont la résolution atteint le nanomètre.' },
          { text: 'Situe les parties hydrophiles et hydrophobes des phospholipides par rapport aux deux bords visibles.', hint: 'Où sont les milieux aqueux par rapport à la bicouche ? Oriente les groupes qui ont une affinité pour ces milieux.', answer: 'Les têtes hydrophiles se trouvent aux deux interfaces avec les milieux aqueux. Les chaînes hydrophobes occupent le cœur de la bicouche. Le motif sombre–clair–sombre renseigne sur les limites de la membrane ; sa composition moléculaire s’interprète à partir du modèle de la bicouche.' },
          { text: 'Réalise le schéma légendé d’une membrane dans son environnement aqueux, selon le modèle de la mosaïque fluide.', hint: 'Suis la méthode de la partie 3 du cours : milieux, bicouche, protéines, glucides, légendes, titre.', answer: 'Compare ton schéma à la figure de la mosaïque fluide : milieu extracellulaire et cytoplasme indiqués ; bicouche de phospholipides (têtes vers l’eau, queues au centre) ; au moins une protéine transmembranaire et une protéine périphérique ; glucides sur la face externe seulement ; légendes à la règle et titre complet.' },
        ],
      },
      {
        title: 'Transporteur ou récepteur ? Deux cellules spécialisées',
        duration: '30 min',
        skills: ['Exploiter des documents', 'Classer', 'Argumenter'],
        context: 'Les cellules de l’intestin et du rein échangent beaucoup de substances avec leur milieu. Leurs membranes portent des protéines spécialisées.',
        documents: [
          { label: 'Document 7', title: 'Une cellule de l’intestin grêle (entérocyte)', text: ['Du côté de l’intestin (pôle apical), la protéine SGLT1 fait entrer dans la cellule le glucose issu de la digestion, en même temps que des ions sodium Na^+^.', 'Du côté du sang (pôle basal), la protéine GLUT2 laisse sortir le glucose de la cellule vers le sang.'] },
          { label: 'Document 8', title: 'Une cellule du rein (tube collecteur)', text: ['L’hormone antidiurétique (ADH) est un petit peptide de 9 acides aminés, hydrophile, sécrété quand l’organisme manque d’eau.', 'Côté sang, l’ADH se fixe sur une protéine membranaire, la protéine V2. Cette fixation déclenche dans la cellule une série de réactions qui aboutit à l’insertion d’aquaporines (canaux à eau) dans la membrane côté urine : l’eau de l’urine est alors réabsorbée vers le sang.'] },
          { label: 'Document 9', title: 'Une maladie rare', text: ['Dans cet exemple de diabète insipide néphrogénique héréditaire, une anomalie du récepteur V2 perturbe la réponse des cellules rénales à l’ADH. Les personnes atteintes produisent de très grands volumes d’urine diluée (plusieurs litres par jour), même lorsque leur taux d’ADH est normal.'] },
          { label: 'Document 10', title: 'Transporteur et récepteur', image: IMG.transportRecepteur, caption: 'Schéma comparatif.' },
        ],
        questions: [
          { text: 'Classe SGLT1, GLUT2, la protéine V2 et les aquaporines en transporteurs ou récepteurs. Justifie chaque choix.', hint: 'Pour chaque protéine, précise si le document montre le passage d’une substance ou la réception d’un message.', answer: 'SGLT1, GLUT2 et les aquaporines sont des transporteurs : elles font traverser la membrane à une substance (glucose, ions Na^+^, eau). La protéine V2 est un récepteur : elle fixe une molécule informative, l’ADH, qui reste à l’extérieur, et déclenche une réponse dans la cellule.' },
          { text: 'Rédige en deux phrases la différence fonctionnelle entre un transporteur et un récepteur.', hint: 'Choisis un exemple de chaque famille et donne le résultat de son activité pour la cellule.', answer: 'Un transporteur permet à une substance précise de traverser la membrane : il modifie la composition des milieux de part et d’autre. Un récepteur fixe une molécule informative sans la faire entrer : il transmet un message qui déclenche une réponse de la cellule.' },
          { text: 'Pourquoi l’ADH a-t-elle besoin d’un récepteur membranaire pour agir ?', hint: 'Relis les propriétés de l’ADH (document 8) et celles de la bicouche.', answer: 'L’ADH est un peptide hydrophile : il ne peut pas traverser le cœur hydrophobe de la bicouche. Il agit donc en se fixant sur un récepteur situé à la surface de la cellule.' },
          { text: 'Comment le défaut du récepteur V2 peut-il expliquer le grand volume d’urine du document 9 malgré un taux d’ADH normal ?', hint: 'Distingue la quantité d’hormone circulante de la capacité de la cellule à percevoir le signal.', answer: 'Le récepteur V2 altéré transmet mal le message aux cellules du tube collecteur. L’insertion d’aquaporines dans la membrane est réduite. Une part plus faible de l’eau est réabsorbée et les urines sont donc plus abondantes et diluées. D’autres anomalies peuvent produire un effet voisin.' },
          { text: 'Montre que ces exemples illustrent la relation entre structure et fonction des protéines membranaires.', hint: 'Relie, pour deux protéines différentes, un élément de forme ou d’organisation à l’action décrite.', answer: 'Chaque protéine possède une forme précise qui lui permet de prendre en charge une seule substance (glucose, eau, ADH) : c’est sa spécificité. Une modification de la structure de la protéine V2 (protéine anormale) suffit à supprimer sa fonction de récepteur.' },
        ],
      },
    ],
  },

  review: {
    keyPoints: [
      'Un phospholipide est formé d’un glycérol, de deux acides gras et d’un groupement phosphate lié à un groupement polaire : tête hydrophile, deux queues hydrophobes.',
      'Dans l’eau, les molécules amphiphiles s’assemblent spontanément, parties hydrophobes à l’abri de l’eau : micelles (une queue) ou bicouches (deux queues).',
      'La membrane plasmique est une bicouche phospholipidique d’environ 7,5 nm associée à du cholestérol, à des protéines et, sur la face externe, à des glucides.',
      'Modèle de la mosaïque fluide : des protéines insérées dans une bicouche où lipides et protéines se déplacent latéralement.',
      'La bicouche laisse passer les petites molécules apolaires, mais arrête les ions et les grosses molécules polaires : perméabilité sélective.',
      'Un transporteur fait traverser la membrane à une substance ; un récepteur fixe une molécule informative et déclenche une réponse, sans la faire entrer.',
    ],
    method: {
      title: 'Prévoir le comportement d’une molécule vis-à-vis d’une membrane',
      steps: [
        'Repérer les zones hydrophiles (groupes polaires ou chargés) et hydrophobes (chaînes hydrocarbonées, noyau stérane).',
        'Si la molécule est petite et apolaire (ou très hydrophobe), prévoir qu’elle traverse directement la bicouche.',
        'Si elle est chargée ou grosse et polaire, prévoir qu’un transporteur est nécessaire.',
        'Si c’est une molécule informative hydrophile, prévoir qu’elle agit par un récepteur membranaire.',
      ],
    },
    vocabulary: [
      { term: 'Phospholipide', definition: 'Lipide formé d’un glycérol, de deux acides gras et d’un groupement phosphate lié à un groupement polaire.' },
      { term: 'Amphiphile', definition: 'Se dit d’une molécule possédant une partie hydrophile et une partie hydrophobe.' },
      { term: 'Micelle', definition: 'Sphère de molécules amphiphiles à une queue, têtes vers l’eau, queues au centre.' },
      { term: 'Bicouche phospholipidique', definition: 'Double couche de phospholipides disposés queue contre queue, têtes vers l’eau de chaque côté.' },
      { term: 'Liposome', definition: 'Vésicule dont la paroi est une bicouche de phospholipides, contenant de l’eau.' },
      { term: 'Membrane plasmique', definition: 'Membrane qui délimite la cellule et la sépare du milieu extracellulaire.' },
      { term: 'Mosaïque fluide', definition: 'Modèle de membrane : protéines insérées dans une bicouche lipidique où les molécules se déplacent latéralement.' },
      { term: 'Protéine transmembranaire', definition: 'Protéine qui traverse toute la bicouche.' },
      { term: 'Protéine périphérique', definition: 'Protéine fixée à la surface de la membrane, d’un seul côté.' },
      { term: 'Glycoprotéine', definition: 'Protéine portant des chaînes de glucides, tournées vers le milieu extracellulaire.' },
      { term: 'Perméabilité sélective', definition: 'Propriété de la membrane de laisser passer certaines substances et pas d’autres.' },
      { term: 'Transporteur', definition: 'Protéine membranaire qui fait traverser la membrane à une substance précise.' },
      { term: 'Récepteur', definition: 'Protéine qui fixe spécifiquement une molécule informative et déclenche une réponse cellulaire.' },
    ],
    mistakes: [
      { wrong: 'Dessiner une bicouche avec les queues hydrophobes tournées vers l’eau.', right: 'Les têtes hydrophiles sont au contact de l’eau des deux côtés ; les queues hydrophobes sont face à face au centre.' },
      { wrong: 'Confondre micelle et bicouche.', right: 'Micelle : une seule couche de molécules à une queue, en sphère pleine. Bicouche : deux couches de phospholipides, qui peuvent former une vésicule creuse.' },
      { wrong: 'Dire que la molécule informative entre dans la cellule par son récepteur.', right: 'Une molécule qui se fixe sur un récepteur membranaire reste à l’extérieur : c’est le message qui est transmis.' },
      { wrong: 'Placer des glucides sur les deux faces de la membrane.', right: 'Les glucides membranaires sont uniquement sur la face externe.' },
      { wrong: 'Croire que la membrane est une structure rigide.', right: 'Elle est fluide : phospholipides et protéines se déplacent latéralement dans leur couche.' },
      { wrong: 'Penser que toutes les hormones ont un récepteur membranaire.', right: 'Les hormones stéroïdiennes, hydrophobes, traversent la membrane et ont des récepteurs à l’intérieur de la cellule.' },
    ],
    quiz: [
      { question: 'Quels constituants reconnaît-on dans le glycérophospholipide simplifié du cours ?', choices: ['Glycérol et trois acides gras', 'Glycérol, deux acides gras et tête phosphatée', 'Cholestérol, acide gras et phosphate', 'Acides aminés, glycérol et phosphate'], answer: 1, explanation: 'Le modèle représente une tête polaire comportant un phosphate et deux chaînes d’acides gras fixées au glycérol. Une troisième chaîne d’acide gras donnerait la structure d’un triglycéride.', hints: ['Le glycérol lié à trois acides gras caractérise un triglycéride. Où se trouverait la tête phosphatée ?', '', 'Le cholestérol est un autre constituant membranaire. Quel squelette porte les deux queues de la molécule étudiée ?', 'Les acides aminés constituent les protéines. Repère les deux chaînes hydrocarbonées du modèle.'], studyPart: 1, questionType: 'notions' },
      { question: 'Quelle propriété de la tête d’un phospholipide explique son orientation vers le milieu aqueux ?', choices: ['hydrophobe', 'apolaire', 'formée d’acides gras', 'hydrophile'], answer: 3, explanation: 'La tête polaire qui contient le phosphate peut interagir avec l’eau. On la qualifie d’hydrophile.', hints: ['Ce sont les queues hydrocarbonées qui évitent le contact avec l’eau.', 'Le groupement phosphate rend la tête polaire. Elle peut donc interagir avec l’eau.', 'Les chaînes d’acides gras constituent les queues. Regarde la région comportant le phosphate.', ''], studyPart: 1, questionType: 'mecanismes' },
      { question: 'Dans l’eau, des molécules amphiphiles forment de petites sphères. Les têtes sont exposées à l’eau et le centre est rempli de queues hydrophobes. Comment nommer ces structures ?', choices: ['des micelles', 'des bicouches planes', 'des cristaux', 'des vésicules creuses'], answer: 0, explanation: 'Une micelle présente un cœur hydrophobe entouré de têtes hydrophiles. Une vésicule délimitée par une bicouche contient, elle, un compartiment aqueux.', hints: ['', 'Une bicouche possède deux feuillets. Dans le schéma, les queues de toutes les molécules convergent vers le centre.', 'Un cristal est un arrangement régulier qui se répète. On décrit ici un petit assemblage sphérique dans l’eau.', 'Une vésicule contient une cavité aqueuse. Au centre de la structure décrite, on trouve les queues hydrophobes.'], studyPart: 2, questionType: 'notions' },
      { question: 'Quel aspect de la membrane reconnaît-on sur la coupe en microscopie électronique à transmission du cours ?', choices: ['une ligne sombre unique', 'un réseau de fibres', 'deux lignes sombres séparées par une ligne claire', 'une couche de petits grains'], answer: 2, explanation: 'Sur ce cliché, deux bandes sombres encadrent une bande claire. Ce contraste permet de repérer la membrane en coupe.', hints: ['Le profil étudié présente un contraste de part et d’autre de la région centrale. Compte les bandes sombres.', 'Un réseau de fibres pourrait évoquer le cytosquelette. Observe le contour continu de la cellule.', '', 'Une succession de grains peut évoquer des ribosomes. On cherche la coupe d’une bicouche.'], studyPart: 3, questionType: 'donnees' },
      { question: 'Quel ordre de grandeur correspond à l’épaisseur de la membrane plasmique dans le modèle du cours ?', choices: ['7,5 µm', '7,5 nm', '0,2 µm', '75 nm'], answer: 1, explanation: 'Une épaisseur de 7,5 nm équivaut à 0,0075 µm. Un microscope optique classique ne permet pas de distinguer les deux faces de cette membrane.', hints: ['Une membrane de cette épaisseur serait aussi épaisse que le diamètre d’une hématie. Compare micromètre et nanomètre.', '', '0,2 µm correspond plutôt à la limite de résolution d’un microscope optique classique.', '75 nm représentent dix fois la valeur retenue dans le cours. Vérifie la position de la virgule.'], studyPart: 3, questionType: 'notions' },
      { question: 'Que signifie le mot « fluide » dans le modèle de la mosaïque fluide ?', choices: ['Les deux couches se mélangent librement.', 'Tous les solutés diffusent sans obstacle.', 'La séquence des protéines change constamment.', 'De nombreux constituants se déplacent latéralement.'], answer: 3, explanation: 'Les lipides et de nombreuses protéines peuvent diffuser dans le plan de la membrane. Certains constituants sont retenus par leurs interactions avec d’autres structures.', hints: ['Un déplacement au sein d’un feuillet est différent d’un passage dans l’autre feuillet.', 'La fluidité concerne les constituants de la membrane. Celle-ci reste sélective vis-à-vis des solutés.', 'Ici, ce sont les positions des protéines dans la membrane qui varient. Leur séquence peut rester identique.', ''], studyPart: 3, questionType: 'notions' },
      { question: 'Quel constituant traverse le plus facilement le cœur d’une bicouche lipidique sans l’aide d’une protéine ?', choices: ['Le dioxygène', 'Le glucose', 'L’ion sodium', 'Une protéine'], answer: 0, explanation: 'Petite et apolaire, la molécule de dioxygène traverse facilement le cœur hydrophobe.', hints: ['', 'Malgré sa petite taille, le glucose possède plusieurs groupes –OH polaires. Le cœur hydrophobe gêne son passage.', 'Un ion sodium porte une charge électrique. Le cœur lipidique constitue une barrière pour les ions.', 'Une protéine est une macromolécule. Compare sa taille à celle du dioxygène.'], studyPart: 4, questionType: 'mecanismes' },
      { question: 'Quelle est la fonction d’un transporteur de la membrane plasmique ?', choices: ['Reconnaître une hormone sans lui faire traverser la membrane', 'Constituer à lui seul la bicouche de phospholipides', 'Permettre le passage d’un soluté particulier à travers la membrane', 'Dégrader le soluté à la surface de la cellule'], answer: 2, explanation: 'Un transporteur membranaire reconnaît un soluté ou une famille de solutés et permet son passage d’une face à l’autre de la membrane.', hints: ['Tu décris un récepteur qui transmet un signal à la cellule. Que fait un transporteur avec son soluté ?', 'Les phospholipides constituent la bicouche. Ici, on cherche le rôle d’une protéine membranaire.', '', 'La dégradation d’une molécule relève d’une transformation chimique. Le transport change sa localisation.'], studyPart: 4, questionType: 'mecanismes' },
      { question: 'À quoi conduit la fixation de l’ADH sur le récepteur membranaire d’une cellule du tube collecteur ?', choices: ['Au passage de l’ADH dans le cytoplasme par ce récepteur', 'Au déclenchement d’une réponse dans la cellule', 'À la disparition de la membrane plasmique', 'Au transport de glucose par ce récepteur'], answer: 1, explanation: 'Le récepteur transmet le signal de l’ADH à l’intérieur de la cellule. Des aquaporines rejoignent la membrane apicale et facilitent le passage de l’eau.', hints: ['Un signal peut être transmis à l’intérieur même si l’hormone reste du côté extracellulaire.', '', 'La membrane reste intacte. Des protéines peuvent rejoindre sa surface et modifier sa perméabilité.', 'La voie étudiée règle la perméabilité à l’eau. Les transporteurs de glucose remplissent une autre fonction.'], studyPart: 4, questionType: 'mecanismes' },
    ],
    exercises: [
      {
        title: 'Schématiser',
        statement: 'Réalise le schéma légendé : a) d’un phospholipide ; b) d’une micelle d’acides gras dans l’eau ; c) d’une bicouche phospholipidique séparant deux milieux aqueux.',
        answer: ['a) Un cercle (tête hydrophile : groupement phosphate) et deux traits (queues hydrophobes : chaînes d’acides gras).', 'b) Des molécules à un trait disposées en cercle, têtes à l’extérieur au contact de l’eau, queues vers le centre.', 'c) Deux rangées de phospholipides, queues face à face au centre, têtes vers l’eau de chaque côté ; légendes « milieu aqueux » de part et d’autre, « partie hydrophile », « partie hydrophobe ».'],
      },
      {
        title: 'Calcul d’épaisseur',
        statement: 'Sur une électronographie au grandissement ×200 000, une membrane plasmique mesure 1,5 mm d’épaisseur. Calcule son épaisseur réelle en nanomètres et indique si le résultat est cohérent.',
        answer: '1,5 mm = 1 500 000 nm ; 1 500 000 ÷ 200 000 = 7,5 nm. C’est cohérent avec l’épaisseur d’une bicouche phospholipidique et de ses protéines (environ 7 à 8 nm).',
      },
      {
        title: 'Insuline et glucose',
        statement: 'Dans une cellule musculaire, l’insuline se fixe sur une protéine membranaire, ce qui provoque l’arrivée à la membrane de protéines GLUT4 qui font entrer le glucose. Identifie le récepteur et le transporteur, et justifie.',
        answer: 'La protéine qui fixe l’insuline est un récepteur : elle fixe une molécule informative (l’insuline reste à l’extérieur) et déclenche une réponse cellulaire. GLUT4 est un transporteur : il fait traverser la membrane au glucose, qui entre dans la cellule.',
      },
    ],
    selfCheck: [
      'Je sais repérer les zones hydrophiles et hydrophobes d’une molécule et prévoir son comportement dans l’eau.',
      'Je sais schématiser un phospholipide et expliquer pourquoi il est amphiphile.',
      'Je sais expliquer la formation d’une micelle et d’une bicouche dans l’eau.',
      'Je sais décrire une membrane observée au microscope électronique et calculer son épaisseur.',
      'Je sais représenter une membrane dans un milieu aqueux selon le modèle de la mosaïque fluide.',
      'Je sais expliquer la différence fonctionnelle entre un transporteur et un récepteur.',
    ],
    sources: [
      { title: 'Diabète insipide néphrogénique · MedlinePlus Genetics (en anglais)', url: 'https://medlineplus.gov/download/genetics/condition/nephrogenic-diabetes-insipidus.pdf#page=2' },
      { title: 'OpenStax · Organisation de la membrane (en anglais)', url: 'https://openstax.org/books/biology-2e/pages/5-1-components-and-structure' },
      { title: 'NCBI Bookshelf · Structure de la membrane plasmique (en anglais)', url: 'https://www.ncbi.nlm.nih.gov/books/NBK9898/' },
      { title: 'Programmes et ressources en série STL — Éduscol', url: 'https://eduscol.education.gouv.fr/5859/programmes-et-ressources-en-serie-stl' },
      { title: 'Phospholipide — Wikipédia', url: 'https://fr.wikipedia.org/wiki/Phospholipide' },
      { title: 'Micelle — Wikipédia', url: 'https://fr.wikipedia.org/wiki/Micelle' },
      { title: 'Bicouche lipidique — Wikipédia', url: 'https://fr.wikipedia.org/wiki/Bicouche_lipidique' },
      { title: 'Membrane plasmique — Wikipédia', url: 'https://fr.wikipedia.org/wiki/Membrane_plasmique' },
      { title: 'Protéine membranaire — Wikipédia', url: 'https://fr.wikipedia.org/wiki/Prot%C3%A9ine_membranaire' },
      { title: 'Récepteur (biochimie) — Wikipédia', url: 'https://fr.wikipedia.org/wiki/R%C3%A9cepteur_(biochimie)' },
    ],
  },
};

export default lesson;
