import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, RefreshCw, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/request';
import { dateLabel } from '../data/progressSummary';

const decisions = {
  approve: { name: 'Publier', help: 'Le fichier, sa légende et le pseudo deviendront visibles dans la galerie publique.', message: 'Projet publié dans la galerie.' },
  reject: { name: 'Refuser', help: 'Ce projet restera hors de la galerie. Il quittera la liste des projets à valider.', message: 'Projet refusé.' },
  remove: { name: 'Supprimer', help: 'Le projet sera supprimé définitivement de Biogy. Cette action est irréversible.', message: 'Projet supprimé.' },
};

function ProjectReview({ post, token, onDone, onUnauthorized }) {
  const author = post.user?.username || 'Compte supprimé';
  const [action, setAction] = useState('');
  const [feedback, setFeedback] = useState('');
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const confirm = useRef(null);
  const decision = decisions[action];
  useEffect(() => { if (action) confirm.current?.focus(); }, [action]);

  async function submit() {
    if (!decision || saving || (action === 'approve' && failed)) return;
    setSaving(true);
    setError('');
    try {
      const remove = action === 'remove';
      const result = await apiRequest('/admin/posts/' + post._id + (remove ? '?pending=1' : '/' + action), {
        method: remove ? 'DELETE' : 'PUT', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: remove ? undefined : JSON.stringify({ feedback: feedback.trim() }),
      });
      onDone(post._id, result.cleanupPending ? result.message : decision.message);
    } catch (reason) {
      if (reason.status === 401) onUnauthorized();
      else setError(reason.message);
    } finally { setSaving(false); }
  }

  return <article className="grid min-w-0 items-start gap-5 border-t border-surface-line py-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
    {failed ? <p role="alert" className="notice">Fichier indisponible. Actualise la liste pour réessayer.</p> :
      post.fileType === 'image' ? <img src={post.fileUrl} alt={post.caption || 'Projet de ' + author} loading="lazy"
        onError={() => setFailed(true)} className="max-h-96 w-full rounded-card bg-paper-200 object-contain" />
        : <video src={post.fileUrl} controls preload="metadata" aria-label={'Projet de ' + author}
          onError={() => setFailed(true)} className="max-h-96 w-full rounded-card bg-paper-200 object-contain" />}
    <div className="min-w-0">
      <h3 className="break-words font-display text-2xl">{author}</h3>
      <time dateTime={post.createdAt} className="mt-1 block text-sm text-ink-600">{dateLabel(post.createdAt)}</time>
      <p className="my-4 whitespace-pre-wrap break-words leading-7 text-ink-800">{post.caption || 'Sans légende'}</p>
      {decision ? <div className="rounded-card border border-surface-line bg-white p-4">
        <p ref={confirm} tabIndex={-1} className="font-semibold outline-none">{decision.name} ce projet ?</p>
        <p className="mt-2 text-sm leading-6 text-ink-700">{decision.help}</p>
        {action !== 'remove' && <label className="mt-3 block text-sm leading-6">
          <strong>Retour privé à {author}</strong> (facultatif)
          <textarea className="mt-1 block w-full rounded-md border border-surface-line bg-paper-50 p-2 text-base"
            rows={3} maxLength={500} disabled={saving} value={feedback} onChange={event => setFeedback(event.target.value)} />
          <span className="block text-ink-600">Visible dans « Mes envois » · {feedback.length}/500</span>
        </label>}
        {error && <p className="my-2 text-sm text-accent-800" role="alert">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={submit} disabled={saving || (action === 'approve' && failed)}>{saving ? 'Enregistrement…' : 'Confirmer'}</button>
          <button type="button" className="btn-secondary" disabled={saving} onClick={() => { setError(''); setAction(''); }}>Annuler</button>
        </div>
      </div> : <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={failed} onClick={() => setAction('approve')}><Check size={16} />Publier</button>
        <button type="button" className="btn-secondary" onClick={() => setAction('reject')}>Refuser</button>
        <button type="button" className="study-tool" onClick={() => setAction('remove')}><Trash2 size={15} />Supprimer</button>
      </div>}
    </div>
  </article>;
}

export default function PendingProjects({ userInfo, onUnauthorized }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { token } = userInfo;

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    apiRequest('/admin/posts/pending', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(data => { if (current) setProjects(data); })
      .catch(reason => {
        if (!current) return;
        if (reason.status === 401) onUnauthorized();
        else setError(reason.message);
      }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [token, onUnauthorized, reload]);

  function reviewed(id, message) {
    setProjects(items => items.filter(item => item._id !== id));
    setNotice(message);
  }

  return <section aria-labelledby="pending-title">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-3xl" id="pending-title">Projets à valider</h2>
      <button className="study-tool" disabled={loading} onClick={() => { setNotice(''); setReload(n => n + 1); }}><RefreshCw size={15} />Actualiser</button>
    </div>
    <p className="mt-2 max-w-3xl leading-7 text-ink-700">Avant de publier, vérifie la légende, les autorisations et l’absence d’informations personnelles dans le fichier.</p>
    <Link to="/projets" className="study-tool my-3">Voir la galerie publique <ArrowUpRight size={15} /></Link>
    {notice && <p role="status" className="notice mb-4">{notice}</p>}
    {error ? <p role="alert" className="notice">{error}</p>
      : loading ? <p role="status">Recherche des envois…</p>
      : projects.length ? projects.map(post =>
        <ProjectReview key={post._id} post={post} token={token} onDone={reviewed} onUnauthorized={onUnauthorized} />)
      : <p className="border-t border-surface-line py-6 text-ink-700">Aucun projet en attente de validation.</p>}
  </section>;
}
