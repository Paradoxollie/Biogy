import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Expand, ExternalLink, Heart,
  Image as ImageIcon, ImagePlus, Link2, MessageCircle, Play, RotateCw, Search, Trash2, Video, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BROWSER_API_URL } from '../config';
import { projectMedia } from '../data/projectMedia';
import { apiRequest } from '../services/request';
import './projects.css';

const SentProjects = lazy(() => import('./SentProjects'));
const authorName = author => author?.username || 'Compte supprimé';
const searchable = text => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });

function label(project) {
  return project.caption?.trim() || (project.fileType === 'video' ? 'Vidéo' : 'Image') + ' de ' + authorName(project.user);
}

function ProjectPreview({ project, onOpen, first }) {
  const { video, thumb, original } = projectMedia(project);
  const [src, setSrc] = useState(thumb);
  return <button type="button" className="project-preview" onClick={onOpen} aria-haspopup="dialog"
    aria-label={(video ? 'Voir la vidéo · ' : 'Agrandir · ') + label(project)}>
    {src ? <img src={src} alt="" decoding="async" loading={first ? 'eager' : 'lazy'}
      onError={() => setSrc(!video && src !== original ? original : '')} />
      : <span className="project-cover-missing">{video ? 'Ouvrir la vidéo' : 'Ouvrir le fichier original'}</span>}
    {video ? <span className="project-play"><Play size={23} fill="currentColor" aria-hidden="true" /></span> :
      <span className="project-expand"><Expand size={18} aria-hidden="true" /></span>}
  </button>;
}

function ProjectFile({ project }) {
  const { original, thumb, video, mp4 } = projectMedia(project);
  const [altVideo, alternate] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  if (!original || failed) return <div className="file-unavailable">
    <p>{video ? 'Ce navigateur ne parvient pas à lire la vidéo.' : 'Cette image ne se charge pas.'}</p>
    {original && <a href={original} rel="noreferrer" target="_blank">Ouvrir l’original dans un autre onglet <ExternalLink size={16} /></a>}
  </div>;
  if (video) return <video src={altVideo ? mp4 : original} controls playsInline autoPlay
    poster={thumb || undefined} aria-label={label(project)}
    onError={() => mp4 && !altVideo ? alternate(true) : setFailed(true)} />;
  return <div className="project-inspect" data-zoom={zoom}>
    <div className="project-viewport" tabIndex={zoom ? 0 : undefined} role={zoom ? 'region' : undefined}
      aria-label={zoom ? 'Image agrandie, défilement avec les flèches' : undefined}>
      <img alt={label(project)} src={original} onError={() => setFailed(true)} />
    </div>
    <button className="project-zoom" type="button" onClick={() => setZoom(!zoom)} aria-pressed={zoom}>
      {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}{zoom ? 'Ajuster' : 'Agrandir'}
    </button>
  </div>;
}

function ProjectViewer({ items, selected, change, close }) {
  const ref = useRef(null);
  const project = items[selected];
  const [link, setLink] = useState('');
  function step(amount) { change(items[(selected + amount + items.length) % items.length]._id); }
  useLayoutEffect(() => {
    const node = ref.current;
    const trigger = document.activeElement;
    node.showModal();
    node.querySelector('[data-close]').focus({ preventScroll: true });
    return () => { node.close(); trigger?.focus({ preventScroll: true }); };
  }, []);
  useLayoutEffect(() => { setLink(''); ref.current.scrollTop = 0; }, [project._id]);
  async function copy() {
    const url = new URL('/projets', location.origin);
    url.searchParams.set('projet', project._id);
    try { await navigator.clipboard.writeText(url.href); setLink('ok'); }
    catch { setLink(url.href); }
  }
  return <dialog ref={ref} className="project-viewer" aria-label="Diaporama des projets"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === ref.current) close(); }}
    onKeyDown={event => {
      if (event.target.closest('video,input,.project-viewport') || items.length < 2) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <div className="project-viewer-inner">
      <header>
        <span className="mr-auto font-semibold">Projet {selected + 1} sur {items.length}</span>
        {items.length > 1 && <>
          <button type="button" aria-label="Projet précédent" onClick={() => step(-1)}><ChevronLeft size={20} /></button>
          <button type="button" aria-label="Projet suivant" onClick={() => step(1)}><ChevronRight size={20} /></button>
        </>}
        <button type="button" data-close aria-label="Fermer le diaporama" onClick={close}><X size={21} /></button>
      </header>
      <div className="project-file"><ProjectFile key={project._id} project={project} /></div>
      <div className="project-byline">
        <div aria-live="polite" aria-atomic="true">
          <h2>{label(project)}</h2>
          <p>Par {authorName(project.user)}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={copy}>
          {link === 'ok' ? <Check size={16} /> : <Link2 size={16} />}
          {link === 'ok' ? 'Lien copié' : 'Copier le lien'}
        </button>
        {link && link !== 'ok' && <input readOnly className="input" value={link} aria-label="Lien du projet" onFocus={e => e.target.select()} />}
      </div>
    </div>
  </dialog>;
}

function PublishedProject({ project, user, update, remove, readOnly, onOpen, first }) {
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
    <article className="gallery-project" aria-label={mediaTitle}>
      <ProjectPreview project={project} onOpen={onOpen} first={first} />
      <div className="project-copy">
        <div className="project-meta">
          <span><Icon size={15} aria-hidden="true" />{video ? 'Vidéo' : 'Image'}</span>
          {Number.isFinite(date.getTime()) && <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>}
        </div>
        <h3><button type="button" aria-haspopup="dialog" onClick={onOpen}>{label(project)}</button></h3>
        <div className="project-reactions">
          <span>Par <b>{author}</b></span>
          {user?.token ?
            <button type="button" disabled={busy} aria-label={`${liked ? 'Retirer ma mention' : 'Aimer le projet'} (${likes.length})`} aria-pressed={liked} onClick={() => act('like')}>
              <Heart size={16} aria-hidden="true" fill={liked ? 'currentColor' : 'none'} />{likes.length}
            </button> :
            <span className="project-likes"><Heart size={16} aria-hidden="true" /><span className="sr-only">Mentions J’aime </span>{likes.length}</span>}
          <button type="button" aria-expanded={discuss} onClick={() => setDiscuss(!discuss)} aria-label={`Commentaires (${comments.length})`}>
            <MessageCircle size={16} aria-hidden="true" />{comments.length}
          </button>
          {admin && <button type="button" disabled={busy} onClick={() => act('remove')} aria-label="Supprimer ce projet"><Trash2 size={16} /></button>}
        </div>
        {discuss && <div className="mt-4 space-y-3">
          {!comments.length && <p className="text-sm text-ink-600">Aucun commentaire pour le moment.</p>}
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
  const [params, setParams] = useSearchParams();
  const projectId = params.get('projet');
  const sent = params.get('envois') === '1';
  const type = ['image', 'video'].includes(params.get('format')) ? params.get('format') : 'all';
  const query = params.get('q') || '';
  const olderFirst = params.get('tri') === 'anciens';
  const [slow, setSlow] = useState(false);
  function change(values) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(values)) {
      if (!v) next.delete(k); else next.set(k, v);
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    const patience = setTimeout(() => { if (active) setSlow(true); }, 6500);
    async function load() {
      setSlow(false);
      setStatus('loading');
      try {
        const res = await fetch(`${BROWSER_API_URL}/posts`, { signal: controller.signal, cache: 'no-store' });
        if (!res.ok || res.headers.get('X-Biogy-Database-Unavailable') === '1') throw Error();
        const entries = await res.json();
        if (!Array.isArray(entries)) throw Error();
        if (active) {
          setReadOnly(res.headers.get('X-Biogy-Read-Only') === '1');
          setProjects(entries.filter(item => item?._id && (!item.status || item.status === 'approved')));
          setStatus('ready');
        }
      } catch { if (active) setStatus('error'); }
      finally { clearTimeout(timer); clearTimeout(patience); }
    }
    load();
    return () => { active = false; clearTimeout(timer); clearTimeout(patience); controller.abort(); };
  }, [retry]);
  const words = searchable(query).trim().split(/\s+/).filter(Boolean);
  const shown = projects.filter(project => (type === 'all' || project.fileType === type) && words.every(word => searchable(`${project.caption || ''} ${authorName(project.user)}`).includes(word)));
  const update = (id, alter) => setProjects(current => current.map(item => item._id === id ? alter(item) : item));

  if (olderFirst) shown.reverse();
  const selected = projectId ? shown.findIndex(item => item._id === projectId) : -1;
  const clear = () => setParams({}, { replace: true, preventScrollReset: true });
  const imageCount = projects.filter(item => item.fileType === 'image').length;
  const filters = [['all', 'Tout', projects.length], ['image', 'Images', imageCount], ['video', 'Vidéos', projects.length - imageCount]];
  return <div className="page gallery-page">
    <header className="gallery-lead">
      <div>
        <h1 className="font-display text-display-lg">Projets <em className="accent-italic">de classe</em></h1>
        <p>Les images et les vidéos des élèves, publiées après validation par l’enseignante.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to="/projets/carnet" className="btn-secondary"><BookOpen size={16} />Mon carnet</Link>
        {userInfo?.token && !readOnly && <button className="btn-secondary" type="button" aria-expanded={sent}
          onClick={() => change({ envois: sent ? '' : '1' })}>Mes envois</button>}
        {!readOnly && <Link to="/partager-projet" className="btn-primary"><ImagePlus size={16} />Proposer un projet</Link>}
      </div>
    </header>
    {readOnly && <p className="gallery-demo">Démo en lecture seule. Les projets sont ceux de la galerie publique.</p>}
    {sent && userInfo?.token && !readOnly && <Suspense fallback={<p role="status">Ouverture de tes envois…</p>}>
      <SentProjects key={userInfo._id} token={userInfo.token} onView={id => {
        if (!projects.some(project => project._id === id)) setRetry(n => n + 1);
      }} />
    </Suspense>}
    <section aria-labelledby="gallery-title">
      <h2 id="gallery-title" className="sr-only">Galerie des projets publiés</h2>
      {status === 'loading' && <div role="status" className="gallery-loading">
        <p>{slow ? 'Le serveur redémarre peut-être. La galerie va s’afficher ici dès que les projets seront disponibles.' : 'Ouverture de la galerie…'}</p>
        <div className="gallery-grid" aria-hidden="true"><i /><i /><i /></div>
      </div>}
      {status === 'error' && <div role="status" className="gallery-notice">
        <p>La galerie ne répond pas pour le moment. Tu peux toujours travailler dans ton carnet.</p>
        <button type="button" className="btn-secondary" onClick={() => setRetry(n => n + 1)}><RotateCw size={16} />Réessayer</button>
      </div>}
      {status === 'ready' && !projects.length && <div className="gallery-notice">
        <h3 className="font-display text-2xl">Aucun projet publié pour le moment</h3>
        <p>Commence l’enquête sur l’effet de la lumière sur une boisson au raisin. Le carnet te guide de la question de départ à la conclusion.</p>
        <Link to="/projets/carnet" className="btn-secondary">Commencer l’enquête <ArrowRight size={16} /></Link>
      </div>}
      {status === 'ready' && projects.length > 0 && <>
        <div className="gallery-toolbar">
          <div className="project-formats" role="group" aria-label="Format du projet">
            {filters.map(([id, name, count]) => <button key={id} type="button" aria-pressed={type === id}
              onClick={() => change({ format: id === 'all' ? '' : id, projet: '' })}>
              {name}<span>{count}</span>
            </button>)}
          </div>
          <div className="gallery-search">
            <Search size={17} aria-hidden="true" />
            <input value={query} onChange={event => change({ q: event.target.value, projet: '' })}
              aria-label="Chercher dans les projets" placeholder="Légende ou pseudo…" type="search" />
          </div>
          <select className="input" aria-label="Trier la galerie" value={olderFirst ? 'anciens' : 'recents'}
            onChange={event => change({ tri: event.target.value === 'anciens' ? 'anciens' : '' })}>
            <option value="recents">Plus récents</option>
            <option value="anciens">Plus anciens</option>
          </select>
        </div>
        <p role="status" className={query || !shown.length ? 'my-4 text-sm text-ink-600' : 'sr-only'}>
          {shown.length ? `${shown.length} projet${shown.length > 1 ? 's' : ''}` : 'Aucun projet ne correspond à ta recherche.'}
        </p>
        {projectId && selected < 0 && <p role="status" className="gallery-notice">Ce projet n’est pas disponible dans cette sélection.</p>}
        {(!shown.length || (projectId && selected < 0)) && <button type="button" className="btn-secondary mb-4" onClick={clear}>Afficher tous les projets</button>}
        <div className="gallery-grid">
          {shown.map((project, index) => <PublishedProject key={`${project._id}:${userInfo?._id || 'guest'}`}
            project={project} user={readOnly ? null : userInfo} readOnly={readOnly} first={index < 3}
            onOpen={() => change({ projet: project._id })} update={update}
            remove={id => setProjects(current => current.filter(item => item._id !== id))} />)}
        </div>
        {selected >= 0 && <ProjectViewer items={shown} selected={selected}
          change={id => change({ projet: id })} close={() => change({ projet: '' })} />}
      </>}
    </section>
  </div>;
}
