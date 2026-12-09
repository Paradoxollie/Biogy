import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PageHero from './ui/PageHero';
import { PENCILS } from '../data/visuals';

const questions = [
  {
    title: 'Comment préparer et projeter une séance avec ma classe ?',
    answer: 'Dans « En classe », choisis l’une des quatre séances de Première ou de Terminale. La fiche réunit le document, les étapes, les durées et les repères de correction. « Projeter la séance » affiche les consignes une étape à la fois. « Partager la séance » donne le lien à transmettre aux élèves et « Imprimer la fiche » prépare le support papier.',
    links: [['Choisir une séance', '/classe']],
  },
  {
    title: 'Mon professeur a partagé une séance. Que dois-je faire ?',
    answer: 'Ouvre le lien reçu et lis le document de travail. À chaque étape, repère si le travail est individuel ou en groupe. Garde dans ton cahier le calcul, le tableau ou la conclusion demandé dans « Trace à garder ». Tu peux ensuite comparer ton travail aux repères de correction.',
    links: [['Voir un exemple de séance', '/classe?seance=etalonnage']],
  },
  {
    title: 'Où trouver un exercice de laboratoire pour mon niveau ?',
    answer: 'La rubrique Laboratoire propose dix ateliers en autonomie. Filtre-les par classe, puis choisis la compétence à travailler. Lis le document, réponds aux trois questions et utilise l’indice ou la correction pour comprendre une erreur.',
    links: [['Choisir un atelier', '/laboratoire#entrainements']],
  },
  {
    title: 'Comment reprendre un parcours guidé ?',
    answer: 'Dans Réviser, rouvre « Parcours guidés » et sélectionne le même niveau et la même méthode. Le bilan permet de revenir à chaque étape. Sur le même navigateur et avec le même compte, tu retrouves tes réponses et les critères que tu as cochés. Si tu as travaillé en mode invité, reprends dans ce mode.',
    links: [['Reprendre un parcours de Première', '/revisions?mode=parcours&niveau=premiere'], ['Reprendre un parcours de Terminale', '/revisions?mode=parcours&niveau=terminale']],
  },
  {
    title: 'Comment partir d’une actualité pour nourrir un projet ?',
    answer: 'Parcours la veille scientifique et choisis un article lié à ta question. Note sa source, une donnée qui t’intéresse et ce que cette donnée permet de conclure. Dans Projets, explore les travaux partagés ou ouvre le carnet individuel pour conserver tes décisions au fil des séances.',
    links: [['Consulter la veille', '/actualites'], ['Voir les projets', '/projets'], ['Ouvrir mon carnet', '/projets/carnet']],
  },
  {
    title: 'Ai-je besoin d’un compte ?',
    answer: 'Les cours, les révisions, les ateliers et les séances en classe sont accessibles sans compte. Connecte-toi pour envoyer une copie, participer au forum ou proposer un projet.',
    links: [['Me connecter', '/login']],
  },
  {
    title: 'Où sont enregistrés mes favoris et mes réponses ?',
    answer: 'Les favoris, les cours revus et les brouillons de TP sont enregistrés dans le navigateur de cet appareil. Ils ne suivent pas automatiquement ton compte sur un autre appareil. Un nettoyage du navigateur peut les effacer. Sur un ordinateur partagé, exporte ton travail et déconnecte-toi après la séance.',
  },
  {
    title: 'Comment conserver ou rendre mon TP ?',
    answer: 'La séance propose une sauvegarde locale et un export. Garde une copie de ton travail avant de quitter un ordinateur partagé. Pour envoyer ta copie, connecte-toi et vérifie le message de confirmation avant de fermer la page.',
    links: [['Retrouver le TP', '/laboratoire#seances']],
  },
  {
    title: 'Que faire si le serveur est indisponible ?',
    answer: 'Tu peux continuer à consulter les cours et à réviser. Garde ton brouillon de laboratoire ou exporte-le, puis réessaie l’envoi plus tard. Le site confirme la remise une fois la copie reçue.',
  },
  {
    title: 'J’ai oublié mon mot de passe.',
    answer: 'Demande à ton enseignante de réinitialiser ton mot de passe depuis son espace de gestion. Ne publie jamais ton mot de passe sur le forum.',
  },
  {
    title: 'Comment accéder aux corrections professeur ?',
    answer: 'Les corrections de laboratoire sont réservées au compte enseignant disposant des droits d’administration. Connecte-toi avec ce compte puis ouvre le mode professeur dans la séance.',
  },
  {
    title: 'Comment imprimer un cours ?',
    answer: 'Dans un cours, choisis l’onglet à imprimer puis utilise le bouton Imprimer. La version papier reprend les contenus de cet onglet.',
    links: [['Retrouver un cours', '/apprendre']],
  },
  {
    title: 'Comment signaler une erreur ou demander de l’aide ?',
    answer: 'Préviens ton enseignante en précisant le titre du cours et l’action qui pose problème. Pour une question de cours, tu peux aussi ouvrir une discussion dans le forum.',
    links: [['Ouvrir le forum', '/forum']],
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHero eyebrow="Aide & utilisation" title={[{ text: 'Bien utiliser' }, { text: 'Biogy.', className: 'accent-italic' }]}
        lead="Retrouve les repères pour travailler en classe et poursuivre tes révisions à la maison." pencil={PENCILS.verrerie} />
      <div className="page-narrow my-10">
        {questions.map(({title, answer, links}) => (
          <details key={title} className="group border-b border-surface-line">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
              <span className="flex-1 font-display text-xl leading-snug text-ink-900">{title}</span>
              <Plus size={18} aria-hidden="true" className="shrink-0 text-ink-500 transition-transform group-open:rotate-45" />
            </summary>
            <div className="pb-5">
              <p className="text-[15px] leading-7 text-ink-700">{answer}</p>
              {links && <div className="mt-1 flex flex-wrap gap-x-5">{links.map(([label, path]) => (
                <Link key={path} to={path} className="inline-flex min-h-11 items-center text-sm font-semibold text-biogy-700 underline underline-offset-4">{label}</Link>
              ))}</div>}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
