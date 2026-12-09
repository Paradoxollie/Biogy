import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, FilePenLine, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getLaboratoryActivity } from '../data/laboratoryActivities';
import PageHero from './ui/PageHero';
import { Reveal, Stagger, StaggerItem } from './ui/motion';
import { PHOTOS } from '../data/visuals';

function LaboratoryActivityPage() {
  const { activityId } = useParams();
  const activity = getLaboratoryActivity(activityId);
  const { userInfo } = useAuth();

  if (!activity) {
    return <Navigate to="/laboratoire" replace />;
  }

  const facts = [
    [FilePenLine, 'Remplir mon brouillon', 'En mode invité, garde cet onglet ouvert pour retrouver tes réponses. Avec ton compte, tu peux reprendre ton brouillon sur cet appareil. Tu peux aussi télécharger un exemplaire.'],
    [Send, 'Envoyer mon TP', 'Quand ton travail est prêt, connecte-toi puis sélectionne « Envoyer ma copie ». Un message confirme la remise à ton enseignant.'],
  ];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Laboratoire', to: '/laboratoire' }, { label: activity.code }]}
        eyebrow={`TP à rendre · ${activity.level}`}
        title={activity.title}
        lead={activity.summary}
        image={PHOTOS.metrologie}
        figureNumber={4}
        actions={(
          <>
            <a href={activity.launchPath} className="btn-primary px-6">Commencer ou reprendre ce TP <ExternalLink size={15} /></a>
            {!userInfo && (
              <Link to={`/login?redirect=${encodeURIComponent(activity.launchPath)}`} className="btn-secondary px-6">
                Se connecter pour rendre le TP
              </Link>
            )}
          </>
        )}
      />

      <div className="page">
        <Stagger className="mt-12 grid gap-px overflow-hidden rounded-frame border border-surface-line bg-surface-line md:grid-cols-2">
          {facts.map(([Icon, title, text]) => (
            <StaggerItem key={title} className="bg-paper-50 p-6">
              <Icon size={18} strokeWidth={1.6} className="text-biogy-700" />
              <h2 className="mt-3 font-display text-xl text-ink-900">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-ink-600">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-4 text-sm text-ink-600">Après l’envoi, retrouve la date de remise et les remarques de ton enseignant dans <Link to="/mes-copies" className="font-semibold text-biogy-700 underline underline-offset-4">Mes TP envoyés</Link>.</p>
        {userInfo?.role === 'admin' && <p className="mt-3 text-sm text-ink-600">Le mode professeur du TP donne accès aux aides et au corrigé.</p>}

        <section className="mt-16 grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Objectifs</p>
            <h2 className="mt-4 font-display text-display-md">Ce que tu sauras faire à la fin de la séance.</h2>
          </Reveal>
          <Stagger as="ol" className="border-t border-ink-900/15 lg:col-span-8">
            {activity.objectives.map((objective, index) => (
              <StaggerItem as="li" key={objective} className="grid grid-cols-[3rem_1fr_auto] items-start gap-4 border-b border-ink-900/10 py-5">
                <span className="font-mono text-sm text-biogy-700">{String(index + 1).padStart(2, '0')}</span>
                <span className="font-display text-xl leading-snug text-ink-900">{objective}</span>
                <CheckCircle2 size={18} strokeWidth={1.5} className="mt-1 text-ink-300" />
              </StaggerItem>
            ))}
          </Stagger>
        </section>

      </div>
    </>
  );
}

export default LaboratoryActivityPage;
