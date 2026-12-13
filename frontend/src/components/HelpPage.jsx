import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CircleHelp, ChartNoAxesColumn, FlaskConical, GraduationCap, Layers, LockKeyhole, ChartSpline, MessagesSquare, Sun, Images, Newspaper } from 'lucide-react';

const destinations = [
  { title: 'Terminale · Synthèse et bac blanc', path: '/bac/synthese', Icon: GraduationCap, text: 'Travaille un dossier avec un guide ou en 30 min. Rédige ton premier jet, compare-le au corrigé annoté et améliore ta réponse. Le bac blanc de 3 h se prête aussi au travail sur papier.' },
  { title: 'Cours', path: '/apprendre', Icon: BookOpen, text: 'Cherche une notion ou le code du chapitre. Le raccourci Ctrl + K ouvre la recherche depuis tout le site. Dans le cours, touche un mot souligné en pointillés pour lire sa définition ou ouvre le lexique. Tu peux ajouter une carte à revoir.' },
  { title: 'Figures interactives', path: '/apprendre?figures=1', Icon: ChartSpline, text: 'Choisis une figure, change un réglage et observe ce qui varie. Avant de répondre à la question, essaie de justifier ton choix à voix haute. Le nombre d’essais reste séparé du score du quiz.' },
  { title: 'Quiz', path: '/quiz', Icon: CircleHelp, text: 'Choisis un quiz directement. Vérifie ta réponse à chaque question, lis le corrigé puis reprends tes erreurs. Pour mélanger plusieurs chapitres, choisis « Reprendre mes erreurs ». Tu travailleras par séries de cinq questions au maximum. Seul un nouvel essai complet peut modifier ton score.' },
  { title: 'Ma progression', path: '/progression', Icon: ChartNoAxesColumn, text: 'Retrouve une série interrompue, la prochaine partie à lire et les cartes à revoir. Ouvre « Détail des résultats » pour voir tes scores et les questions corrigées.' },
  { title: 'Défi du jour', path: '/quiz/defi', Icon: Sun, text: 'Choisis ton niveau et essaie les trois questions du jour. Tu peux reprendre une erreur. Seul ton premier score du jour reste dans le calendrier. Le défi change à minuit, heure de Paris.' },
  { title: 'Laboratoire', path: '/laboratoire', Icon: FlaskConical, text: 'Les ateliers sont des entraînements avec une correction. Pour rendre le TP, ouvre-le puis choisis « Envoyer ma copie ». Vérifie ensuite la réception dans « Mes copies ».' },
  { title: 'Révisions', path: '/revisions', Icon: Layers, text: 'Choisis ton niveau pour répondre à des questions corrigées, revoir des cartes ou reprendre un parcours guidé.' },
  { title: 'Mes formules', path: '/formules', Icon: Layers, text: 'Ouvre un cours lié à un calcul ou crée ta fiche. Touche un symbole dans la légende pour le repérer. « Me tester » masque la formule.' },
  { title: 'Forum', path: '/forum', Icon: MessagesSquare, text: 'Dans le plan du cours, « Questions sur ce cours » affiche les discussions du chapitre. Pour retrouver les réponses, ouvre « Mes sujets » dans le forum. Pseudo, messages et images sont publics.' },
  { title: 'Projets', path: '/projets', Icon: Images, text: 'Consulte la galerie sans compte. Pour un projet partagé, regarde « Mes envois ». Tu y retrouveras la décision de publication et le commentaire privé éventuel.' },
  { title: 'Actualités', path: '/actualites', Icon: Newspaper, text: 'Choisis un thème, recherche un sujet ou ajoute un article à la liste « À lire » sur cet appareil. Les dossiers de référence proposent des questions liées aux cours.' },
];

export default function HelpPage() {
  return (
    <div className="page max-w-5xl py-6 sm:py-9">
      <header className="border-b border-surface-line pb-5">
        <h1 className="font-display text-display-md text-ink-900">Aide</h1>
        <p className="mt-1 text-base leading-7 text-ink-700">Les cours, les ateliers et les révisions sont accessibles sans compte.</p>
      </header>

      <nav aria-label="Choisir une activité" className="my-5 divide-y divide-surface-line">
        {destinations.map(({ title, path, Icon, text }) => (
          <Link key={path} to={path} className="group flex items-start gap-3 rounded-sm py-3.5 sm:gap-4">
            <Icon size={20} aria-hidden="true" className="mt-1.5 shrink-0 text-biogy-700" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl leading-tight text-ink-900 group-hover:underline">{title}</h2>
              <p className="mt-1 max-w-prose text-sm leading-6 text-ink-700">{text}</p>
            </div>
            <ArrowRight size={17} aria-hidden="true" className="mt-2 shrink-0 text-biogy-700" />
          </Link>
        ))}
      </nav>

      <section id="confidentialite" aria-labelledby="aide-compte" className="my-7 rounded-card border border-surface-line bg-white p-5 sm:p-7">
        <h2 className="font-display text-3xl" id="aide-compte">Compte et confidentialité</h2>
        <div className="mt-4 grid gap-6 text-sm leading-6 text-ink-700 md:grid-cols-2">
          <div>
            <h3 className="mb-1 font-semibold text-ink-900">Sans compte</h3>
            <p>Les repères et réponses de visiteur restent dans ce navigateur. Ils peuvent être visibles par la prochaine personne qui utilise la même session. Créer un compte permet de suivre le travail à partir de la connexion. Les essais de visiteur restent séparés.</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-ink-900">Avec ton pseudo</h3>
            <p>Choisis un pseudo sans ton nom de famille. Note ton code personnel lors de l’inscription. Retrouve ensuite tes résultats sur un autre appareil avec le même pseudo et ce code. Tu peux le remplacer par un mot de passe dans « Mon profil ».</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-ink-900">Que voit ton enseignante ?</h3>
            <p className="mt-2">Ton carnet de formules est personnel. Tes fiches, mémos et repères « À revoir » se synchronisent avec ton compte et restent en dehors du suivi de classe. En mode visiteur, ils restent sur ce navigateur, accessibles aux autres visiteurs du poste. Ils ne sont pas transférés à la connexion.</p>
            <p>Les personnes qui administrent Biogy voient ton pseudo, ton groupe, les dates de travail, les cours ouverts, les étapes cochées, les questions travaillées, les scores et les reprises. Elles voient aussi les propositions incorrectes que tu as choisies au dernier essai complet de chaque QCM.</p>
            <p className="mt-2">Le suivi garde les dix derniers scores datés par série, le nombre d’essais, le premier et le meilleur score. Pour un quiz en cours, ton enseignante voit combien de réponses tu as validées. Tes choix restent privés jusqu’à la fin de la série.</p>
            <p className="mt-2">Les 28 derniers défis terminés par niveau gardent leur date et leur premier score. Ton enseignante voit aussi combien de questions tu as tentées dans le défi en cours. Les défis sont comptés séparément.</p>
            <p className="mt-2">Deux jours après une correction, « Qu’ai-je retenu ? » propose une vérification facultative. Ton enseignante voit les questions vérifiées, la date, le nombre d’essais et si tu as retrouvé la réponse. Cette révision laisse ton score initial inchangé. Un nouveau quiz complet remplace les questions à revoir.</p>
            <p className="mt-2">Une lecture cochée est ta propre déclaration. Le suivi ne mesure pas ton temps de présence devant l’écran. Pour une question rédigée, il indique seulement si tu as écrit une réponse.</p>
            <p className="mt-2">Dans l’<Link className="underline" to="/bac/synthese">atelier de synthèse de Terminale</Link>, tu déclares ton premier jet, ta relecture et ta réécriture. Le suivi conserve les étapes déjà faites, même si tu recommences. Les textes, les annotations et le minuteur restent dans ce navigateur. Ton enseignante peut voir les étapes déclarées et le nombre de réponses renseignées au bac blanc. Aucune note automatique n’est attribuée.</p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-ink-900">Qu’est-ce qui est partagé ?</h3>
            <p>Les choix déjà validés d’un quiz interrompu permettent de reprendre la série. Tes textes de cours, brouillons du bac et favoris restent dans ton navigateur. Pour le carnet de projet, seules les séances validées sont signalées. Les mesures et les textes restent sur l’appareil.</p>
            <p className="mt-2">Pour les <Link to="/actualites?lecture=ressources" className="font-semibold text-biogy-800 underline">dossiers de référence</Link>, le suivi indique les questions renseignées. Les textes des fiches de lecture et les fiches liées à l’actualité restent sur l’appareil. Une copie de TP envoyée est lisible par l’enseignante. Les messages du forum et le pseudo associé sont publics.</p>
            <p className="mt-2">Tu peux garder ton profil privé, même si tu publies un message. Ta progression ne figure jamais sur le profil public. Pour une question sur les données de ton compte, adresse-toi à ton enseignante.</p>
          </div>
        </div>
        <p className="mt-5 border-t border-surface-line pt-4 text-sm leading-6 text-ink-700">La déconnexion ordinaire conserve tes brouillons dans ce navigateur pour la prochaine séance. Si d’autres personnes utilisent le même ordinateur, attends la fin de la synchronisation puis choisis <Link to="/progression#poste" className="font-semibold text-biogy-800 underline">Quitter un poste partagé</Link>. Garde une copie des textes qui te seront utiles avant d’effacer les brouillons locaux. En cas de coupure, reviens avec le même compte dans ce navigateur pour terminer l’envoi des résultats.</p>
        <div className="mt-4 flex flex-wrap gap-2"><Link className="btn-secondary" to="/progression">Ma progression</Link>
          <Link className="btn-secondary" to="/profile">Mon profil</Link></div>
      </section>

      <section aria-labelledby="aide-tp" className="card border-biogy-600/30 bg-biogy-50/50 p-4 sm:p-6">
        <h2 id="aide-tp" className="flex items-start gap-2 font-display text-2xl text-ink-900">
          <LockKeyhole size={20} aria-hidden="true" className="mt-1 shrink-0 text-biogy-700" />
          Rendre un TP en privé
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-ink-800">
          <li>Dans le laboratoire, ouvre le TP demandé par ton enseignant et complète ta copie.</li>
          <li>Connecte-toi, sélectionne « Envoyer ma copie » et attends la confirmation. Ton enseignant pourra consulter la remise.</li>
          <li>Ouvre « Mes TP envoyés » avec le même compte pour retrouver la date d’envoi, le statut de la copie et le retour de ton enseignant lorsqu’il est disponible.</li>
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link to="/laboratoire#seances" className="btn-secondary">Retrouver un TP</Link>
          <Link to="/mes-copies" className="btn-primary">Mes TP envoyés <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <div className="mt-4 divide-y divide-surface-line">
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">Comment rejoindre ma classe ?</summary>
          <div className="max-w-prose space-y-2 pb-3 text-sm leading-6 text-ink-700">
            <p>L’invitation de ton enseignante dure 24 heures au maximum. Scanne son QR code ou ouvre le lien. Si tu as déjà un compte, connecte-toi puis confirme le groupe. Sinon, choisis un pseudo. Tu peux aussi saisir le code de classe à l’inscription.</p>
            <p>Déjà connecté ? Ouvre « Ma progression » puis « Rejoindre ma classe ». Le code de classe sert à rejoindre le groupe. Pour te reconnecter ensuite, utilise ton code personnel. Si tu as changé de classe, demande à ton enseignante de te déplacer.</p>
          </div>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">Où trouver le travail demandé par mon enseignante ?</summary>
          <p className="max-w-prose pb-3 text-sm leading-6 text-ink-700">Connecte-toi avec ton pseudo. Dans <Link to="/progression" className="font-semibold text-biogy-800 underline">Ma progression</Link>, clique sur « Actualiser ». Si ton groupe a une consigne, tu verras chaque étape et son lien. Le travail déjà réalisé avec ce compte est pris en compte. Indique les parties que tu as lues. Pour corriger un quiz, reprends les questions manquées jusqu’à réussir chacune d’elles. Ton score initial reste visible.</p>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">J’ai fini un quiz. Comment savoir si j’ai retenu ?</summary>
          <p className="max-w-prose pb-3 text-sm leading-6 text-ink-700">Reprends tes erreurs puis décris, avec tes mots, ce qui t’a fait changer d’avis. Deux jours après la correction, ouvre « Qu’ai-je retenu ? » dans <Link to="/progression" className="font-semibold text-biogy-800 underline">Ma progression</Link>. Tente de répondre de mémoire. La reprise et cette vérification gardent ton premier résultat. Si tu refais un quiz en entier, les questions à revoir deviennent celles du dernier essai.</p>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">Mon envoi n’est pas confirmé. Que faire ?</summary>
          <p className="max-w-prose pb-3 text-sm leading-6 text-ink-700">Consulte « Mes TP envoyés » pour vérifier la réception. Si ta copie n’y figure pas, garde ton brouillon sur le même navigateur ou exporte-le depuis le TP, puis réessaie l’envoi avec ton compte.</p>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">Où poser une question de cours ?</summary>
          <p className="max-w-prose pb-3 text-sm leading-6 text-ink-700">Les discussions du forum sont publiques. Indique la notion et l’étape qui te pose problème. <Link to="/forum" className="font-semibold text-biogy-800 underline">Aller au forum</Link></p>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">J’ai perdu mon code ou mon mot de passe.</summary>
          <p className="pb-3 text-sm leading-6 text-ink-700">Donne ton pseudo à ton enseignante en privé. Elle peut réinitialiser ton accès après avoir vérifié que le compte est le tien. Connecte-toi avec le code temporaire, puis choisis ton nouveau mot de passe. Tu retrouveras ta progression et tes copies.</p>
        </details>
      </div>
    </div>
  );
}
