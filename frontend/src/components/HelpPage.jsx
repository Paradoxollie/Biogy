import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FlaskConical, Layers, LockKeyhole } from 'lucide-react';

const destinations = [
  { title: 'Cours', path: '/apprendre', Icon: BookOpen, text: 'Choisis Première ou Terminale, puis un chapitre. Tu peux aussi chercher une notion par son nom.' },
  { title: 'Laboratoire', path: '/laboratoire', Icon: FlaskConical, text: 'Ouvre un atelier pour t’entraîner sur un document ou un calcul. Les indices et la correction t’aident à reprendre une erreur.' },
  { title: 'Révisions', path: '/revisions', Icon: Layers, text: 'Choisis ton niveau pour répondre à des questions corrigées, revoir des cartes ou reprendre un parcours guidé.' },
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
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">Mon envoi n’est pas confirmé. Que faire ?</summary>
          <p className="max-w-prose pb-3 text-sm leading-6 text-ink-700">Consulte « Mes TP envoyés » pour vérifier la réception. Si ta copie n’y figure pas, garde ton brouillon sur le même navigateur ou exporte-le depuis le TP, puis réessaie l’envoi avec ton compte.</p>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">Où poser une question de cours ?</summary>
          <p className="max-w-prose pb-3 text-sm leading-6 text-ink-700">Les discussions du forum sont publiques. Indique la notion et l’étape qui te pose problème. <Link to="/forum" className="font-semibold text-biogy-800 underline">Aller au forum</Link></p>
        </details>
        <details>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-900">J’ai oublié mon mot de passe.</summary>
          <p className="pb-3 text-sm leading-6 text-ink-700">Demande à ton enseignant de réinitialiser ton mot de passe depuis son espace de gestion.</p>
        </details>
      </div>
    </div>
  );
}
