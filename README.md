# Biogy · STL Biotechnologies

Site pédagogique de Première et Terminale STL. Le catalogue et les quiz sont en accès libre. L’élève peut aussi retrouver sa progression avec un pseudo et un code personnel. Le tableau enseignant relie les consignes, les erreurs, les reprises et les copies envoyées.

- [Accès au site hébergé](https://biogy.netlify.app) et [état du service hébergé](https://biogy.onrender.com/api/health). La version en ligne dépend du dernier déploiement.
- [Écrire ou réviser un cours](docs/guide-redaction-lecons.md) et [comprendre le suivi](docs/suivi-de-classe.md).
- [Carnet de formules](https://biogy.netlify.app/formules), [atelier de synthèse](https://biogy.netlify.app/bac/synthese) et [bac blanc](https://biogy.netlify.app/bac/blanc). [Exemples pour une séance](docs/suivi-de-classe.md#écrire-une-synthèse-en-terminale).
- React 18, React Router, Vite et Tailwind CSS côté navigateur. Express, MongoDB, Mongoose et JWT côté serveur. Les médias des projets utilisent Cloudinary.

## Voir la classe fictive

Depuis la racine, avec Node.js 22.12 ou plus récent, installer les dépendances une fois puis lancer la démonstration.

```powershell
npm ci --prefix frontend
npm ci --prefix backend
npm run demo
```

Ouvrir [la démonstration sur cet ordinateur](http://127.0.0.1:4178/demo). Le bouton du compte enseignant montre les classes et celui de l’élève ouvre « Ma progression ». Revenir à `/demo` pour changer de point de vue. La première exécution de MongoDB Memory Server peut nécessiter un téléchargement.

Les comptes, résultats et copies sont fictifs. L’API et les pages utilisent le même port local. La galerie et la veille proviennent du site public en lecture seule. La démo ne transmet ni identifiant ni contenu de compte. Les envois de fichiers sont désactivés. À l’arrêt du processus, la base temporaire est supprimée. Les données locales du navigateur, dont les brouillons, suivent les règles habituelles. Utiliser une fenêtre privée pour isoler les essais.

## Développer en local

Pour disposer du rechargement à chaud, lancer ces deux commandes dans des terminaux distincts depuis la racine.

```powershell
node backend/scripts/dev-test-server.js
npm start --prefix frontend
```

Ouvrir [le site de développement](http://127.0.0.1:3000). Cette API de test écoute sur le port 5000 avec une base temporaire et deux comptes fictifs, `test-student` et `test-teacher`. Le mot de passe commun est `Biogy-test-2026!`. Les fonctions de veille passent par Netlify. Les cours restent consultables si le serveur de comptes est arrêté.

Pour conserver les données de développement, copier `backend/.env.example` vers `backend/.env`, indiquer une base de développement et un secret JWT personnel puis substituer `npm start --prefix backend` au serveur de test. Garder les secrets hors du dépôt. Les scripts de test et de démo sont réservés au poste de développement.

## Modifier le programme de travail

Les deux niveaux utilisent le [format de leçon 2](docs/guide-redaction-lecons.md). Le sommaire référence les identifiants. Le navigateur charge les leçons séparément et construit un index pour la recherche et un autre pour le lexique lors de la compilation.

Après modification des leçons, des exercices ou des ressources, exécuter `npm run catalog --prefix frontend`. Cette commande régénère `backend/learning/catalog.json`. Versionner ce fichier avec les contenus et redémarrer les processus d’API. Un test recalcule ce catalogue et signale les divergences.

## Actualiser les PDF

Après une modification des fiches de cours, des dossiers, des corrigés ou des styles d’impression, lancer `npm run supports --prefix frontend`. Le script compile le site puis imprime avec Chromium depuis une session vide, sans accès aux comptes. Il vérifie la pagination, la présence de la structure PDF et l’absence de lien local avant d’écrire dans `frontend/public/supports`.

Contrôler visuellement les 28 fiches, la méthode, les quatre sujets courts, le bac blanc et les cinq corrigés. Vérifier en particulier les exposants, les tableaux et la séparation des copies et des réponses. Versionner les PDF avec leur source puis refaire `npm run build --prefix frontend` pour les inclure dans la compilation locale. Le parcours navigateur contrôle également les douze fichiers servis.

Les deux documents de classe dans `frontend/public/supports/classe` sont indépendants des impressions du site. Si les liens ou les consignes changent, réviser aussi le guide de séance et la fiche des QR codes. Les deux ZIP sont générés à la compilation à partir de listes distinctes, sans données du compte.

## Contrôler une modification

```powershell
npm ci --prefix netlify/functions
npm test --prefix frontend
npm test --prefix backend
npm test --prefix netlify/functions
npm run build --prefix frontend
npm run test:browser --prefix frontend
npm run measure:progress --prefix backend
npm audit --omit=dev --prefix frontend
npm audit --omit=dev --prefix backend
npm audit --omit=dev --prefix netlify/functions
```

Le test navigateur utilise le site compilé, une API et une base temporaires sur un port libre. Il vérifie une invitation, l’inscription par pseudo, le changement de poste en plein quiz, une reprise, le bilan, l’export et l’attribution d’une activité. Sous Windows, il lance Chrome. Ailleurs, installer au besoin Chromium depuis `frontend` avec `npx playwright install --only-shell chromium`. La variable `PLAYWRIGHT_CHANNEL` permet de choisir un navigateur déjà installé. Le test de charge est autonome et utilise des résultats fictifs.

GitHub Actions exécute les tests, la compilation, le parcours navigateur et les audits de dépendances sur les demandes de fusion et la branche `main`. Le contrôle manuel **Verify published sites** vérifie ensuite en lecture seule l’état des déploiements, dont les routes, les réponses de l’API et la veille.

Le [guide de classe](docs/suivi-de-classe.md) explique les invitations, les indicateurs, le défi du jour, les tableaux Excel et CSV et la confidentialité. La démo utilise des comptes fictifs. La galerie et la revue peuvent lire les publications publiques en ligne. Les messages, consignes et résultats de la démo restent dans la base temporaire.

## Publier une version cohérente

1. Vérifier les contenus et barèmes concernés avec l’enseignante, le périmètre des administrateurs et le fonctionnement avec des comptes fictifs. Prévoir une sauvegarde de la base avant toute migration de données.
2. Préparer les deux services à partir de la **même révision**. L’API doit connaître les nouvelles routes et les nouveaux barèmes avant leur utilisation par le navigateur. Lorsque des barèmes changent, prévoir une période sans travail élève et vérifier la compatibilité des résultats précédents.
3. Sur Render, le dossier racine est `backend`. Installer avec `npm ci`, démarrer avec `npm start`. Prévoir Node 22 à jour, `NODE_ENV=production`, `MONGO_URI` ou `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` et les paramètres Cloudinary. Le fichier `backend/render.yaml` est un modèle, à confronter à la configuration du service.
4. Sur Netlify, partir de la racine du dépôt. `netlify.toml` installe les fonctions et le client, publie `frontend/build` et redirige `/api/*` vers Render. Le client et le serveur utilisent tous deux le dossier `backend/learning`. Le navigateur passe par `/api` par défaut. Les variables préfixées `VITE_` et `REACT_APP_` sont publiques, y compris une éventuelle substitution de `REACT_APP_BROWSER_API_URL`.
5. Contrôler que `GET /api/health` indique `database: connected`, puis vérifier un lien direct vers un quiz et une copie de TP dans l’environnement de validation. Une réponse HTTP 200 seule ne prouve pas que MongoDB est connecté.

Depuis une copie à jour, la vérification suivante exige que les trois interfaces servent le commit de la branche publiée. Render peut conserver le dernier déploiement du dossier `backend` après une modification de l’interface seule. L’option `--compare-api-sources` accepte alors uniquement un commit ancêtre dont le dossier `backend` possède exactement la même empreinte Git. La commande affiche les deux références et ne crée aucune donnée. Elle échoue si l’historique nécessaire manque.

```powershell
git fetch origin main
$env:BIOGY_EXPECTED_REVISION = git rev-parse origin/main
node scripts/verify-production.mjs --compare-api-sources
Remove-Item Env:\BIOGY_EXPECTED_REVISION
```

Pour exiger le même commit partout, conserver la variable `BIOGY_EXPECTED_REVISION` et lancer la commande sans l’option. Sans variable ni option, le script vérifie les services et indique les versions observées.

Les anciens comptes avec mot de passe restent utilisables. Les nouvelles inscriptions publiques donnent un compte élève. Les actions enseignantes nécessitent le rôle `admin` sur le serveur. Aucun compte de démonstration ne doit être créé sur la base de production.
