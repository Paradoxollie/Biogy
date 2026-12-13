import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Clock3, RotateCw, FilePenLine } from 'lucide-react';
import { apiRequest } from '../services/request';

const states = {
  pending: { text: 'En attente de validation', Icon: Clock3 },
  approved: { text: 'Publié', Icon: Check },
  rejected: { text: 'Non publié', Icon: FilePenLine },
};
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });

export default function SentProjects({ token, onView }) {
  const [attempt, retry] = useState(0);
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setError('');
    setItems(null);
    apiRequest('/posts/mine', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(rows => { if (active) setItems(rows); })
      .catch(reason => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [attempt, token]);
  return <section className="sent-projects" id="mes-envois" aria-labelledby="sent-heading">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-2xl" id="sent-heading">Mes envois</h2>
      <button type="button" className="study-tool" disabled={!items && !error} onClick={() => retry(n => n + 1)}>
        <RotateCw size={15} />Actualiser
      </button>
    </div>
    <p className="my-2 text-sm leading-6 text-ink-600">Les retours de l’enseignante restent privés. Seuls les projets validés apparaissent dans la galerie.</p>
    {error ? <p role="alert">{error}</p> : !items ? <p role="status">Recherche de tes projets…</p> :
      !items.length ? <p>Aucun projet envoyé avec ce compte.</p> :
        <ul>{items.map(row => {
          const { Icon, text } = states[row.status] || states.pending;
          const date = new Date(row.createdAt);
          return <li key={row._id}>
            <div className="min-w-0">
              {Number.isFinite(date.getTime()) && <time dateTime={date.toISOString()} className="text-sm text-ink-600">{dateFormat.format(date)}</time>}
              <p className="mt-1 font-semibold">{row.caption || (row.fileType === 'video' ? 'Vidéo' : 'Image')}</p>
              {row.feedback && <p className="mt-2 whitespace-pre-wrap text-sm leading-6"><b>Retour de l’enseignante</b><br />{row.feedback}</p>}
            </div>
            <div className="text-sm">
              <strong className="inline-flex items-center gap-2" data-status={row.status}><Icon size={16} aria-hidden="true" />{text}</strong>
              {row.status === 'approved' && <Link className="study-tool" onClick={() => onView(row._id)} to={'/projets?projet=' + row._id}>Voir dans la galerie <ArrowUpRight size={16} /></Link>}
              {row.status === 'rejected' && <Link className="study-tool" to="/partager-projet">Préparer un nouvel envoi <ArrowUpRight size={16} /></Link>}
            </div>
          </li>;
        })}</ul>}
  </section>;
}
