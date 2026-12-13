import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import SubmittedCopy from './SubmittedCopy';

const statusLabels = {
  submitted: 'En attente de correction',
  reviewed: 'Corrigé',
  'follow-up': 'À reprendre',
};

function SentCopy({ copy, token }) {
  const date = new Date(copy.lastSubmittedAt);
  const [opened, setOpened] = useState(false);
  const [document, setDocument] = useState(null);
  const [error, setError] = useState('');
  async function toggle() {
    setOpened(!opened);
    if (opened || document) return;
    setError('');
    try {
      const value = await apiRequest('/lab/submissions/mine/' + copy._id, {
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store',
      });
      if (value.version !== copy.version) setError('Une nouvelle version a été envoyée. Recharge la page pour la consulter.');
      else setDocument(value);
    } catch (err) { setError(err.message); }
  }
  return (
    <article id={'copie-' + copy._id} className="card scroll-mt-24 p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl">{copy.activityTitle}</h2>
        <span className="pill-biogy">{statusLabels[copy.review?.status] || statusLabels.submitted}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-ink-600">
        Envoyé le {date.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })} · {copy.answerCount}/{copy.fieldCount} champs renseignés
        {copy.version > 1 && ` · Envoi n° ${copy.version}`}
      </p>
      {copy.review?.feedback && (
        <div className="mt-4 rounded-frame border-l-[3px] border-biogy-600 bg-biogy-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-biogy-800">Retour de ton enseignante</h3>
          <p className="mt-1 whitespace-pre-wrap break-words leading-7">{copy.review.feedback}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button className="btn-secondary" aria-expanded={opened} onClick={toggle}>{opened ? 'Fermer ma copie' : 'Lire ma copie'}</button>
        <Link to={`/laboratoire/${encodeURIComponent(copy.activityId)}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-biogy-700 hover:underline">
          Revoir la fiche du TP <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
      {opened && <div className="mt-4">
        {error ? <p className="notice" role="alert">{error}</p> : document
          ? <SubmittedCopy html={document.submissionHtml} title={'Ma copie · ' + copy.activityTitle} />
          : <p role="status">Ouverture de la copie…</p>}
      </div>}
    </article>
  );
}

function PersonalCopies({ token, teacher }) {
  const [copies, setCopies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/lab/submissions/mine', { headers: { Authorization: `Bearer ${token}` } })
      .then(data => { if (active) setCopies(data); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, retry]);

  return (
    <div className="page max-w-4xl py-10 md:py-14">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Mon espace personnel</p>
        <div className="flex flex-wrap gap-2">
          {teacher && <Link className="btn-secondary" to="/admin?onglet=lab">Corriger les TP</Link>}
          <Link className="btn-ghost" to="/profile">Mon profil</Link>
        </div>
      </div>
      <h1 className="mt-4 font-display text-display-lg">Mes TP envoyés</h1>
      <p className="mt-3 max-w-2xl leading-7 text-ink-600">Retrouve ici le dernier envoi de chaque TP, son état de correction et les commentaires de ton enseignante.</p>
      <div className="mt-7 space-y-4">
        {error ? (
          <div role="alert" className="notice">
            <p>{error}</p><button type="button" className="btn-secondary mt-3" onClick={() => setRetry(value => value + 1)}>Réessayer</button>
          </div>
        ) : loading ? (
          <p role="status">Chargement de tes TP envoyés…</p>
        ) : copies.length ? (
          <>
            {copies.map(copy => <SentCopy key={copy._id + '-' + copy.version} copy={copy} token={token} />)}
            <p className="text-sm leading-6 text-ink-600">Si tu renvoies un TP, la nouvelle version remplace la précédente et repasse en attente de correction.</p>
          </>
        ) : (
          <div className="card p-6">
            <h2 className="font-display text-2xl">Tu n’as encore envoyé aucun TP</h2>
            <p className="mt-2 leading-7 text-ink-600">Dans ton TP, sélectionne « Envoyer ma copie ». Dès que l’envoi est confirmé, tu le retrouveras ici.</p>
            <Link className="btn-secondary mt-4" to="/laboratoire#seances">Accéder au TP à rendre <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyCopiesPage() {
  const { userInfo, loadingAuth } = useAuth();
  if (!userInfo?.token) {
    return loadingAuth
      ? <p className="page py-10" role="status">Ouverture de ton espace personnel…</p>
      : <Navigate to="/login?redirect=%2Fmes-copies" replace />;
  }
  return <PersonalCopies key={userInfo.token} token={userInfo.token} teacher={userInfo.role === 'admin'} />;
}
