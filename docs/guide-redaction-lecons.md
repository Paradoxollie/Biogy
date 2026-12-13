# Rédiger et vérifier une leçon de Biogy

Les deux niveaux utilisent le format 2. Commencer par ouvrir le cours, les activités, la fiche bilan et le quiz comme un élève. Repérer l’obstacle qu’il devrait savoir franchir seul à la fin de la leçon.

Pour une leçon complète et courte, lire [la spectrophotométrie de Première](../frontend/src/data/premiere/lessons/c8b-spectrophotometrie.js). En Terminale, regarder [la leçon T8](../frontend/src/data/terminale/lessons/t8-concentration.js), [les documents qui la complètent](../frontend/src/data/terminale/cases/t8-concentration.js) et [leur assemblage](../frontend/src/data/terminale/extendLesson.js).

## Choisir une progression

Rapprocher les objectifs du cours des capacités et notions du programme correspondant. Les ressources d’[Éduscol](https://eduscol.education.gouv.fr/5859/programmes-et-ressources-en-serie-stl) donnent accès aux textes de référence. Une leçon peut documenter une notion et proposer un exercice sans établir qu’un élève maîtrise un geste de laboratoire. L’enseignante choisit les observations en classe qui permettent de l’évaluer.

1. Partir d’une situation que l’élève peut décrire. Poser une question, puis donner au moins trois objectifs observables et les prérequis utiles.
2. Expliquer par étapes. Donner une définition, illustrer son emploi et faire préciser la limite du raisonnement. En Première, terminer chaque partie par un bloc `retenir`.
3. Proposer des documents lisibles. Distinguer les données réelles sourcées, les reconstitutions et les exemples fictifs. Rédiger une consigne puis une correction qui montre comment justifier la conclusion.
4. Prévoir une copie fictive à reprendre. Formuler une erreur plausible, demander une autre rédaction, puis proposer une analyse et une réécriture.
5. Construire le bilan et le quiz à partir des objectifs. Vérifier ce qu’un élève peut comprendre de ses erreurs, puis lui proposer une question dans une autre situation.

## Identifiants et classement

- Les contenus sont dans `frontend/src/data/premiere/lessons` et `frontend/src/data/terminale/lessons`. Le nom du fichier sans extension correspond à `id`. L’identifiant est unique pour les deux niveaux.
- Référencer le chapitre ou la leçon dans [le programme](../frontend/src/data/stlCurriculum.js). Certaines listes sont définies dans [biobioLessons.js](../frontend/src/data/premiere/biobioLessons.js). Le registre trouve ensuite le fichier automatiquement.
- Conserver les liens déjà diffusés. Lorsqu’un chapitre à leçon unique se scinde en plusieurs leçons, tester les anciens liens vers les onglets et les passages. Le module 8 fournit un exemple dans `resolveCourseSelection`.
- Les repères, cartes, erreurs et brouillons existants utilisent des positions. Préférer une extension à la fin. Pour réordonner ou remplacer un barème déjà utilisé, prévoir une migration explicite des résultats et des brouillons ou une nouvelle ressource identifiée. Changer le total peut rendre les anciens repères inexploitables. Une réorganisation à total égal peut les associer à d’autres questions.

Le squelette ci-dessous indique les rubriques du module exporté. Il reste à les remplir.

```js
export default {
  version: 2,
  id: 'identifiant-du-cours',
  duration: 'Deux séances de 45 min',
  hook: { question: '…', text: '…' },
  objectives: [], prerequisites: [], program: [],
  course: { parts: [{ title: '…', blocks: [] }] },
  guided: { intro: '…', activities: [] },
  review: {
    keyPoints: [], vocabulary: [], mistakes: [], quiz: [],
    exercises: [], selfCheck: [], sources: [],
  },
};
```

## Blocs et illustration

| type | champs | usage |
|---|---|---|
| `p` | `text` (chaîne ou tableau) | paragraphe d’explication |
| `definition` | `term`, `text` | définition à apprendre |
| `retenir` | `items` (liste) ou `text`, `title?` | encadré « À retenir » — **obligatoire dans chaque partie** |
| `example` | `title?`, `text` | exemple concret, calcul résolu |
| `warning` | `title?`, `text` | piège, sécurité, erreur à éviter |
| `note` | `title?`, `text` | « pour aller plus loin », culture scientifique |
| `list` | `title?`, `items`, `ordered?` | énumération |
| `steps` | `title?`, `items` (chaînes ou `{ title, text }`) | démarche raisonnée et numérotée |
| `formula` | `title?`, `expression`, `legend: [{ symbol, meaning }]` | relation à connaître |
| `table` | `caption?`, `head: []`, `rows: [[]]` | tableau (autant de cellules que d’en-têtes) |
| `compare` | `title?`, `columns: [{ title, subtitle?, items }]` | comparaison sur deux ou trois colonnes |
| `cards` | `items: [{ title, text, tone? }]` | cartes avec `tone` parmi red, blue, green, yellow et white |
| `flow` | `title?`, `steps` (chaînes ou `{ title, text }`), `caption?` | enchaînement (A → B → C) |
| `figure` | `image`, `caption`, `credit?`, `size?` (`small`, `normal`, `wide`) | illustration numérotée automatiquement |
| `video` | `title`, `url`, `detail?` | lien vers une vidéo |
| `graph` | `head` de deux colonnes, `rows` de couples libellé et nombre | diagramme en barres positives et tableau équivalent |
| `critique` | `title`, `context`, `claim`, `prompt`, `analysis`, `rewrite` | une copie fictive par leçon, une question et au moins deux paragraphes d’analyse |
| `explore` | `model`, `title`, `instruction` | figure interactive avec question indépendante |

Le rendu accepte `**gras**`, `==surligné==`, `_italique_`, `H~2~O` et `10^-3^`. Une expression en gras correspondant à une entrée du lexique du cours permet d’ouvrir sa définition. Préférer un terme précis à une phrase entière.

Pour une image, importer le fichier WebP et utiliser `img(src, alt, kind, width, height, small)` dans [media.js](../frontend/src/data/premiere/media.js). Les types sont `photo`, `micro`, `schema` et `pencil`. Le dernier argument facultatif désigne un aperçu de 720 px de large. La visionneuse garde l’original. Vérifier à la fois la licence, le crédit, le cadrage mobile, les légendes, l’échelle et l’exactitude du texte alternatif. Une reconstitution de microscopie doit être identifiée comme telle, y compris via `simulatedMicrograph`.

Pour une figure interactive, associer le modèle dans [modelLoaders.js](../frontend/src/components/lesson/modelLoaders.js) et une question de transfert dans [figureChecks.js](../frontend/src/data/figureChecks.js). Les anciens blocs `scale` et `lineModel` restent compatibles. Prévoir trois choix, trois retours distincts et un paragraphe `paper` qui rend l’exercice autonome sur une feuille. Tester le clavier, le mouvement réduit, le plein écran et la version imprimée.

## Activités et bilan

Chaque activité comporte un titre distinct, un contexte, un ou plusieurs documents, puis des questions `{ text, hint, answer }`. Utiliser `hint` si une piste aide au raisonnement sans donner la solution. Chaque `answer` doit donner une correction rédigée. La numérotation des questions est continue et automatique. Prévoir au moins deux activités en Première et trois en Terminale. En Terminale, l’étude complémentaire `inquiry` ajoute un exemple au cours et une activité autonome avec sa source.

Le bilan contient au moins trois points essentiels, cinq termes définis, trois exercices résolus et trois critères d’autoévaluation. Les cartes de révision correspondent au vocabulaire et aux exercices. Veiller à différencier une erreur de vocabulaire d’une erreur de raisonnement. Indiquer les sources sous la forme `{ title, url }` avec un lien HTTPS direct et vérifié. Éviter les doublons.

## Quiz et retours

Les questions restent dans `review.quiz` et s’affichent dans l’onglet **Quiz**. Prévoir au moins huit énoncés autonomes, distincts des autres quiz. Le navigateur mélange les choix. L’ordre dans le fichier sert au calcul des résultats et au rapprochement avec les erreurs précédentes.

```js
{
  question: 'Une bande de 2 cm sur un dessin représente 8 m. Que représente une bande de 5 cm à la même échelle ?',
  choices: ['10 m', '20 m', '40 m'],
  answer: 1,
  studyPart: 2,
  questionType: 'calculs',
  hints: [
    'Tu as multiplié les deux longueurs du dessin. Où intervient la distance réelle ?',
    '',
    'Les 8 m correspondent à 2 cm. Cherche d’abord la distance qui correspond à un seul centimètre.',
  ],
  explanation: '1 cm représente 4 m. La longueur de 5 cm représente donc 5 × 4 m, soit 20 m.',
}
```

- `answer` désigne la bonne proposition en comptant depuis **zéro**. `studyPart` désigne la partie à relire en comptant depuis **un**.
- Rédiger une aide différente pour chaque choix erroné. Placer une chaîne vide au rang du choix juste. Conserver une explication générale complémentaire et montrer les unités.
- Choisir une famille principale parmi `notions`, `mecanismes`, `donnees`, `calculs` et `demarche`. Vérifier la répartition sur l’ensemble de la leçon. Le bilan individuel et le tableau collectif utilisent ces catégories.
- Relire chaque choix comme un élève. Vérifier qu’aucun détail de grammaire ou de longueur ne livre la solution et qu’une seule réponse reste défendable. Reformuler les énoncés dont la réponse dépend d’une hypothèse implicite.

## Avant la mise en classe

Depuis la racine du dépôt, régénérer les repères puis contrôler les deux applications.

```powershell
npm run catalog --prefix frontend
npm test --prefix frontend
npm test --prefix backend
npm run build --prefix frontend
npm run test:browser --prefix frontend
```

Redémarrer l’API après une modification du catalogue. Ouvrir les quatre onglets depuis un écran étroit, le mode sombre et un ordinateur. Vérifier les liens « À relire », les erreurs après mélange des choix, le retour au bon endroit, la lisibilité des images et les unités. Comparer les fiches élèves aux corrigés dans l’aperçu A4. Les tests contrôlent la structure, les barèmes et des parcours de classe. Faire relire l’exactitude scientifique et le niveau d’exigence par l’enseignante.
