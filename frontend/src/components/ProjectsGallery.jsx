import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Heart, Image as ImageIcon, MessageCircle, Search, Trash2, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BROWSER_API_URL } from '../config';
import { apiRequest } from '../services/request';
import { PHOTOS } from '../data/visuals';
import PageHero from './ui/PageHero';

const authorName = author => author?.username || 'Utilisateur indisponible';
const searchable = text => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

function PublishedProject({ project, user, update, remove, readOnly }) {
  const [discuss, setDiscuss] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const admin = user?.role === 'admin';
  const likes = project.likes || [];
  const comments = (project.comments || []).filter(Boolean);
  const liked = Boolean(user && likes.some(id => (id?._id || id) === user._id));
  const video = project.fileType === 'video';
  const Icon = video ? Video : ImageIcon;
  const date = new Date(project.createdAt);
  const author = authorName(project.user);
  const mediaTitle = `${video ? 'Vidéo' : 'Image'} de ${author}`;

  async function act(action, commentId) {
    if (!user?.token || busy) return;
    const deleting = action === 'remove' || action === 'removeComment';
    if (deleting && (!admin || !window.confirm(action === 'remove' ? 'Supprimer définitivement ce projet de la galerie ?' : 'Supprimer définitivement ce commentaire ?'))) return;
    if (action === 'comment' && !draft.trim()) return;
    setBusy(true);
    setError('');
    try {
      const base = `/posts/${project._id}`;
      const headers = { Authorization: `Bearer ${user.token}` };
      if (action === 'like') {
        const data = await apiRequest(`${base}/like`, { method: 'POST', headers });
        update(project._id, current => ({ ...current, likes: data.likes }));
      } else if (action === 'comment') {
        const data = await apiRequest(`${base}/comment`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: draft.trim() }) });
        update(project._id, current => ({ ...current, comments: [...(current.comments || []), data.comment] }));
        setDraft('');
      } else if (action === 'removeComment') {
        await apiRequest(`${base}/comments/${commentId}`, { method: 'DELETE', headers });
        update(project._id, current => ({ ...current, comments: current.comments.filter(item => item?._id !== commentId) }));
      } else if (action === 'remove') {
        await apiRequest(base, { method: 'DELETE', headers });
        remove(project._id);
      }
    } catch (reason) { setError(reason.message || 'Impossible d’enregistrer cette action.'); }
    finally { setBusy(false); }
  }

  return (
    <article className="grid min-w-0 overflow-hidden rounded-frame border border-surface-line bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" aria-label={mediaTitle}>
      <div className="grid min-h-36 place-items-center bg-paper-200 p-3 sm:p-5">
        {video
          ? <video src={project.fileUrl} controls playsInline preload="metadata" aria-label={mediaTitle} className="max-h-[28rem] w-full rounded-card object-contain" />
          : <a href={project.fileUrl} target="_blank" rel="noopener noreferrer" aria-label={`Agrandir l’image de ${author} (nouvel onglet)`} className="grid h-full w-full place-items-center"><img src={project.fileUrl} alt={project.caption || mediaTitle} loading="lazy" className="max-h-[28rem] max-w-full rounded-card object-contain" /></a>}
      </div>
      <div className="min-w-0 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-600">
          <span className="inline-flex items-center gap-2"><Icon size={16} aria-hidden="true" />{video ? 'Vidéo' : 'Image'}</span>
          {Number.isFinite(date.getTime()) && <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>}
        </div>
        <h3 className="mt-4 break-words font-display text-3xl text-ink-900">{author}</h3>
        {project.caption && <p className="mt-3 whitespace-pre-wrap break-words leading-7 text-ink-700">{project.caption}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-surface-line pt-4">
          <button type="button" className="btn-secondary" disabled={!user?.token || busy} aria-label={`${liked ? 'Retirer ma mention' : 'Aimer le projet'} (${likes.length})`} aria-pressed={liked} onClick={() => act('like')}>
            <Heart size={16} aria-hidden="true" fill={liked ? 'currentColor' : 'none'} />{likes.length}
          </button>
          <button type="button" className="btn-secondary" aria-expanded={discuss} onClick={() => setDiscuss(!discuss)}>
            <MessageCircle size={16} aria-hidden="true" />{comments.length ? `Commentaires (${comments.length})` : 'Discussion'}
          </button>
          {admin && <button type="button" className="btn-ghost" disabled={busy} onClick={() => act('remove')} aria-label="Supprimer ce projet"><Trash2 size={16} /></button>}
        </div>
        {discuss && <div className="mt-4 space-y-3">
          {comments.map(item => <div key={item._id} className="flex items-start gap-2 border-l-2 border-biogy-300 pl-3">
            <p className="min-w-0 flex-1 break-words text-sm leading-6"><strong>{authorName(item.user)}</strong><br />{item.text}</p>
            {admin && <button type="button" disabled={busy} className="btn-ghost" aria-label={`Supprimer le commentaire de ${authorName(item.user)}`} onClick={() => act('removeComment', item._id)}><Trash2 size={14} /></button>}
          </div>)}
          {readOnly ? null : user?.token ? <form onSubmit={event => { event.preventDefault(); act('comment'); }}>
            <label htmlFor={`comment-${project._id}`} className="block text-sm font-semibold">Poser une question ou commenter</label>
            <textarea id={`comment-${project._id}`} value={draft} onChange={event => setDraft(event.target.value)} disabled={busy} className="input mt-2 w-full" rows={2} maxLength={500} required placeholder="Quelle observation te conduit à cette conclusion ?" />
            <button type="submit" disabled={busy || !draft.trim()} className="btn-primary mt-2">Envoyer le commentaire</button>
          </form> : <Link to="/login?redirect=%2Fprojets" className="inline-flex min-h-11 items-center gap-2 font-semibold text-biogy-700">Se connecter pour participer <ArrowRight size={15} /></Link>}
        </div>}
        {error && <p role="alert" className="mt-3 text-sm text-accent-800">{error}</p>}
      </div>
    </article>
  );
}

export default function ProjectsGallery() {
  const { userInfo } = useAuth();
  const [projects, setProjects] = useState([]);
  const [readOnly, setReadOnly] = useState(false);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    async function load() {
      setStatus('loading');
      try {
        const res = await fetch(`${BROWSER_API_URL}/posts`, { signal: controller.signal });
        if (!res.ok || res.headers.get('X-Biogy-Database-Unavailable') === '1') throw Error();
        const entries = await res.json();
        if (!Array.isArray(entries)) throw Error();
        if (active) {
          setReadOnly(res.headers.get('X-Biogy-Read-Only') === '1');
          setProjects(entries.filter(item => item?._id && (!item.status || item.status === 'approved')));
          setStatus('ready');
        }
      } catch { if (active) setStatus('error'); }
      finally { clearTimeout(timer); }
    }
    load();
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [retry]);
  const words = searchable(query).trim().split(/\s+/).filter(Boolean);
  const shown = projects.filter(project => (type === 'all' || project.fileType === type) && words.every(word => searchable(`${project.caption || ''} ${authorName(project.user)}`).includes(word)));
  const update = (id, alter) => setProjects(current => current.map(item => item._id === id ? alter(item) : item));

  return (<>
    <PageHero eyebrow="Projets de classe" title={[{ text: 'Du carnet à la ' }, { text: 'galerie.', className: 'accent-italic' }]}
      lead="Consigne ton travail de séance dans un carnet personnel. Quand ton équipe souhaite montrer un résultat, elle peut proposer une image ou une vidéo à l’enseignant."
      image={PHOTOS.projets} figureNumber={6}
      actions={<><Link to="/projets/carnet" className="btn-primary"><BookOpen size={16} />Mon carnet de projet</Link><Link to="/partager-projet" className="btn-secondary">Partager un projet <ArrowRight size={16} /></Link></>} />
    <section className="page py-10 md:py-14" aria-labelledby="gallery-title">
      <div className="max-w-3xl"><h2 id="gallery-title" className="font-display text-display-md">Galerie des projets publiés</h2>
        <p className="mt-2 leading-7 text-ink-600">Retrouve les contributions validées par l’enseignant. La galerie est consultable sans compte.</p></div>
      {status === 'loading' && <p role="status" className="mt-6 rounded-frame border border-surface-line bg-white p-5">Chargement des projets…</p>}
      {status === 'error' && <div role="status" className="mt-6 rounded-frame border border-surface-line bg-white p-5"><p>La galerie est momentanément indisponible. Ton carnet reste accessible.</p><button type="button" className="btn-secondary mt-3" onClick={() => setRetry(n => n + 1)}>Réessayer</button></div>}
      {status === 'ready' && !projects.length && <div className="mt-6 rounded-frame border border-surface-line bg-white p-6 sm:p-8">
        <h3 className="font-display text-2xl">Aucun projet publié pour le moment</h3>
        <p className="mt-2 max-w-2xl leading-7 text-ink-600">Tu peux déjà commencer l’enquête sur l’effet de la lumière sur une boisson au raisin. Le carnet te guide de la question de départ à la conclusion.</p>
        <Link to="/projets/carnet" className="btn-secondary mt-4">Commencer l’enquête <ArrowRight size={16} /></Link>
      </div>}
      {status === 'ready' && projects.length > 0 && <>
        {readOnly && <p className="notice mt-4">La démonstration affiche la galerie publique en lecture seule.</p>}
        <div className="mt-6 flex flex-wrap items-end gap-3">
          <label className="min-w-0 grow sm:grow-0"><span className="block text-sm font-semibold">Chercher dans les projets</span><span className="relative mt-2 block"><Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" /><input value={query} onChange={event => setQuery(event.target.value)} className="input w-full pl-9 dark:placeholder:text-ink-500" placeholder="Légende ou identifiant" type="search" /></span></label>
          <div><label htmlFor="project-format" className="block text-sm font-semibold">Format</label><select id="project-format" className="input mt-2" value={type} onChange={event => setType(event.target.value)}><option value="all">Tous les formats</option><option value="image">Images</option><option value="video">Vidéos</option></select></div>
        </div>
        <p role="status" className="my-4 text-sm text-ink-600">{shown.length ? `${shown.length} projet${shown.length > 1 ? 's' : ''}` : 'Aucun projet ne correspond à ta recherche.'}</p>
        {!shown.length && <button type="button" className="btn-secondary" onClick={() => { setType('all'); setQuery(''); }}>Effacer les filtres</button>}
        <div className="space-y-5">{shown.map(project => <PublishedProject key={`${project._id}:${userInfo?._id || 'guest'}`} project={project} user={readOnly ? null : userInfo} readOnly={readOnly} update={update} remove={id => setProjects(current => current.filter(item => item._id !== id))} />)}</div>
      </>}
    </section>
  </>);
}
