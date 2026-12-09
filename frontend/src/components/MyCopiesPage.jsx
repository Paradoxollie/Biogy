import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';

const statusLabels = { submitted: 'À corriger', reviewed: 'Corrigé', 'follow-up': 'À reprendre' };

function SentCopy({ copy }) {
  const submittedAt = new Date(copy.lastSubmittedAt);
  return (
    <article className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="pill-biogy">{statusLabels[copy.review?.status] || 'À corriger'}</span>
        <span className="text-xs text-ink-500">Version {copy.version}</span>
      </div>
      <h2 className="mt-4 font-display text-2xl">{copy.activityTitle}</h2>
      <p className="mt-2 text-sm text-ink-600">
        Dernier envoi le <time dateTime={copy.lastSubmittedAt}>{submittedAt.toLocaleString('fr-FR')}</time>
        {' · '}{copy.answerCount}/{copy.fieldCount} champs renseignés
      </p>
      {copy.review?.feedback && (
        <div className="mt-5 rounded-card bg-biogy-50 p-5">
          <h3 className="font-semibold text-biogy-800">Retour de l’enseignant</h3>
          <p className="mt-2 whitespace-pre-wrap break-words leading-relaxed">{copy.review.feedback}</p>
        </div>
      )}
      <Link to={`/laboratoire/${encodeURIComponent(copy.activityId)}`} className="btn-secondary mt-5">Revoir le TP</Link>
      <p className="mt-3 text-xs leading-relaxed text-ink-500">Si tu envoies à nouveau ce TP, ton nouvel envoi remplace le précédent et revient dans les travaux à corriger.</p>
    </article>
  );
}

function SentCopies({ userInfo }) {
  const [copies, setCopies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/lab/submissions/mine', { headers: { Authorization: `Bearer ${userInfo.token}` } })
      .then((data) => { if (active) setCopies(data); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userInfo.token, retry]);

  return (
    <div className="page max-w-4xl py-10 md:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">Mon espace</p>
        {userInfo.role === 'admin'
          ? <Link className="btn-ghost" to="/admin?onglet=lab">Corriger les TP</Link>
          : <Link className="btn-ghost" to="/profile">Mon profil</Link>}
      </div>
      <h1 className="mt-4 font-display text-display-lg">Mes TP envoyés</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-ink-600">Retrouve les TP que tu as envoyés avec ce compte, leur date de remise et les retours de ton enseignant.</p>

      <div className="mt-8 space-y-5">
        {error ? (
          <div role="alert" className="notice">
            <p>{error}</p>
            <button type="button" className="btn-secondary mt-3" onClick={() => setRetry(value => value + 1)}>Réessayer</button>
          </div>
        ) : loading ? (
          <p role="status">Chargement de tes TP envoyés…</p>
        ) : copies.length ? copies.map(copy => <SentCopy key={copy._id} copy={copy} />) : (
          <div className="card p-7">
            <h2 className="font-display text-2xl">Tu n’as encore envoyé aucun TP.</h2>
            <p className="mt-3 text-ink-600">Ouvre le TP à rendre, complète-le puis sélectionne « Envoyer ma copie ». Il apparaîtra ici après confirmation de l’envoi.</p>
            <Link className="btn-primary mt-5" to="/laboratoire#seances">Accéder au TP à rendre</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyCopiesPage() {
  const { userInfo, loadingAuth } = useAuth();
  if (loadingAuth) return <p className="page py-10" role="status">Chargement de ton espace…</p>;
  if (!userInfo?.token) return <Navigate to="/login?redirect=%2Fmes-copies" replace />;
  return <SentCopies key={userInfo.token} userInfo={userInfo} />;
}
