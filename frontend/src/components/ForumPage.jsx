import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, LockKeyhole, MessageSquare, PenLine, Pin, Search, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import ForumAvatar from './ForumAvatar';
import { forumCategories, ForumCategory, ChapterLink, ChapterPicker, forumChapter } from './ForumChapters';
import './forumList.css';

const feeds = [
  ['recent', 'Tous', 'Discussions récentes'],
  ['attente', 'Sans réponse', 'Discussions ouvertes sans réponse'],
  ['perso', 'Mes sujets', 'Sujets que tu as ouverts'],
];

export function forumDate(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
}

export function loginToForum(path) {
  return `/login?redirect=${encodeURIComponent(path)}`;
}
function Username({ user }) {
  const name = user?.username || 'Un membre';
  return user?._id && user.username
    ? <Link to={'/profile/' + user._id} className="forum-list-username">{name}</Link>
    : <span className="forum-list-username">{name}</span>;
}

function TopicRow({ topic, listQuery }) {
  const replies = Number.isInteger(topic.replyCount) && topic.replyCount >= 0 ? topic.replyCount : null;
  const last = replies > 0 ? topic.lastDiscussion : null;
  const lastDate = replies === 0 ? topic.createdAt : last?.createdAt;
  const lastDateText = forumDate(lastDate);
  const opened = forumDate(topic.createdAt);
  return (
    <li className="forum-list-row">
      <div className="forum-list-subject">
        <div className="forum-list-avatar"><ForumAvatar user={topic.user} size={43} /></div>
        <div className="min-w-0">
          <div className="forum-list-labels">
            <ForumCategory category={topic.category} />
            <ChapterLink id={topic.lesson} short />
            {topic.isSticky && <span><Pin size={12} aria-hidden="true" />Épinglé</span>}
            {topic.isClosed && <span><LockKeyhole size={12} aria-hidden="true" />Fermé</span>}
          </div>
          <h3 className="forum-list-title"><Link to={'/forum/' + topic._id + listQuery}>{topic.title}</Link></h3>
          <div className="forum-list-byline"><Username user={topic.user} />
            {opened && <><span aria-hidden="true">·</span><time dateTime={topic.createdAt}>{opened}</time></>}
          </div>
        </div>
      </div>
      <div className="forum-list-stats">
        <span><MessageSquare size={15} aria-hidden="true" />
          {replies === null ? <span>Réponses non précisées</span> : <><strong>{replies}</strong><span>réponse{replies > 1 ? 's' : ''}</span></>}
        </span>
        {Number.isFinite(topic.views) && <span aria-label={topic.views + ' vue' + (topic.views > 1 ? 's' : '')}><Eye size={15} aria-hidden="true" />{topic.views}<span>vue{topic.views > 1 ? 's' : ''}</span></span>}
      </div>
      <div className="forum-list-last">
        {last?.user?.username && <div className="forum-list-last-avatar"><ForumAvatar user={last.user} size={31} /></div>}
        <div className="min-w-0">
          {last?.user?.username ? (
            <><span className="forum-list-mobile-label">Dernière réponse de </span><Username user={last.user} /></>
          ) : <span>{replies === 0 && !topic.isClosed ? 'Sans réponse' : replies === 0 ? 'Ouverture du sujet' : replies === null ? 'Activité non précisée' : 'Dernière réponse'}</span>}
          {lastDateText && <time dateTime={lastDate}>{lastDateText}</time>}
        </div>
      </div>
    </li>
  );
}

export default function ForumPage() {
  const [params, setParams] = useSearchParams();
  const { search: listQuery } = useLocation();
  const navigationType = useNavigationType();
  const { userInfo } = useAuth();
  const term = (params.get('q') || '').trim().slice(0, 120);
  const category = Object.hasOwn(forumCategories, params.get('categorie')) ? params.get('categorie') : '';
  const lesson = forumChapter(params.get('cours'))?.id || '';
  const choices = userInfo ? feeds : feeds.slice(0, 2);
  const [mode, , heading] = choices.find(([key]) => params.get('vue') === key) || feeds[0];
  const mine = mode === 'perso';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const [draft, setDraft] = useState(term);
  const [searchOpen, setSearchOpen] = useState(Boolean(term || category));
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState(null);
  const filters = Boolean(category || term || lesson);
  const compose = new URLSearchParams(params);
  for (const key of ['page', 'q', 'vue']) compose.delete(key);
  const composer = '/forum/nouveau' + (compose.size ? '?' + compose : '');
  const newTopic = userInfo ? composer : loginToForum(composer);
  const query = new URLSearchParams({ page, limit: 10 });
  if (category) query.set('category', category);
  if (term) query.set('search', term);
  if (lesson) query.set('lesson', lesson);
  if (mode === 'attente') query.set('unanswered', '1');
  const request = (mine ? '/forum/topics/mine?' : '/forum/topics?') + query;
  const token = mine ? userInfo?.token : null;
  useEffect(() => {
    if (navigationType === 'POP') setDraft(term);
  }, [term, navigationType]);
  useEffect(() => {
    let active = true;
    setResult(null);
    apiRequest(request, token ? { headers: { Authorization: 'Bearer ' + token } } : {})
      .then((data) => {
        if (data.unavailable || !Array.isArray(data.topics))
          throw new Error('Les discussions sont temporairement indisponibles.');
        if (active) setResult({ request, topics: data.topics, pagination: data.pagination });
      })
      .catch((e) => {
        if (active) setResult({ request, error: e.message });
      });
    return () => {
      active = false;
    };
  }, [request, retry, token]);
  const current = result?.request === request ? result : null;
  function apply(nextTerm, nextCategory, nextPage = 1, nextMode = mode, nextLesson = lesson) {
    const next = new URLSearchParams();
    if (nextTerm) next.set('q', nextTerm);
    if (nextCategory) next.set('categorie', nextCategory);
    if (nextMode !== 'recent') next.set('vue', nextMode);
    if (nextLesson) next.set('cours', nextLesson);
    if (nextPage !== 1) next.set('page', nextPage);
    setParams(next, { preventScrollReset: true });
  }
  const total = current?.pagination?.total ?? current?.topics?.length ?? 0;
  const pages = Math.max(1, current?.pagination?.pages || 1);
  return (
    <div className="page forum-list-page">
      <header className="forum-list-header">
        <h1 className="font-display text-display-md">Le forum <em className="accent-italic">des élèves</em></h1>
        <Link className="btn-primary" to={newTopic}><PenLine size={16} aria-hidden="true" />{lesson ? 'Poser une question' : 'Ouvrir un sujet'}</Link>
      </header>
      <section aria-labelledby="forum-title" className="forum-list-panel">
        <div className="forum-list-toolbar">
          <div className="forum-feeds" role="group" aria-label="Afficher les discussions">
            {choices.map(([key, title]) => <button key={key} type="button" aria-pressed={mode === key}
              onClick={() => apply(term, category, 1, key)}>{title}</button>)}
          </div>
          <button type="button" className="forum-list-filter" aria-label="Rechercher et filtrer" aria-expanded={searchOpen} aria-controls="forum-search"
            onClick={() => setSearchOpen(open => !open)}>
            <SlidersHorizontal size={15} aria-hidden="true" /><span className="forum-list-filter-wide">Rechercher et filtrer</span><span className="forum-list-filter-short">Rechercher</span>
          </button>
        </div>
        <form id="forum-search" hidden={!searchOpen} role="search" aria-label="Rechercher dans le forum"
          onSubmit={event => { event.preventDefault(); apply(draft.trim(), category); }} className="forum-list-search">
          <div className="grid gap-1">
            <label htmlFor="forum-search-title" className="text-sm font-semibold">Mots du titre</label>
            <input id="forum-search-title" type="search" className="input min-w-0 dark:placeholder:text-ink-500" maxLength={120} value={draft}
              onChange={event => setDraft(event.target.value)} placeholder="Ex. dilution" />
          </div>
          <div className="grid gap-1">
            <label htmlFor="forum-search-category" className="text-sm font-semibold">Catégorie</label>
            <select id="forum-search-category" className="input min-w-0" value={category} onChange={event => apply(draft.trim(), event.target.value)}>
              <option value="">Toutes les catégories</option>
              {Object.entries(forumCategories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <ChapterPicker filter id={lesson} onChange={id => apply(draft.trim(), category, 1, mode, id)} />
          <button type="submit" className="btn-secondary"><Search size={16} aria-hidden="true" />Rechercher</button>
        </form>
        {filters && <div className="forum-list-active-filters">
          <ChapterLink id={lesson} />
          {term && <span>« {term} »</span>}
          {category && <ForumCategory category={category} />}
          <button type="button" onClick={() => { setDraft(''); apply('', '', 1, mode, ''); }}>Effacer les filtres</button>
        </div>}
        <h2 id="forum-title" className="forum-list-section-name">{heading}
          {current && !current.error && <span className="forum-list-total">{total}<span className="sr-only"> sujet{total > 1 ? 's' : ''}</span></span>}
        </h2>
        {!current ? (
          <p role="status" className="p-5">
            Chargement des discussions…
          </p>
        ) : current.error ? (
          <div className="p-5">
            <p role="alert">{current.error}</p>
            <button className="btn-secondary mt-4" onClick={() => setRetry((n) => n + 1)}>
              Réessayer
            </button>
          </div>
        ) : current.topics.length === 0 ? (
          <div className="p-6 sm:p-8">
            <h3 className="font-display text-2xl">
              {page > 1
                ? 'Cette page ne contient plus de sujet'
                : mode === 'attente' ? 'Aucune question en attente'
                : mine ? 'Tu n’as pas encore ouvert de sujet ici'
                : lesson ? 'Aucune discussion pour ce chapitre'
                : filters ? 'Aucun sujet trouvé' : 'Le forum attend sa première question'}
            </h3>
            {page > 1 ? (
              <button className="btn-secondary mt-3" onClick={() => apply(term, category)}>
                Revenir à la première page
              </button>
            ) : filters || mode !== 'recent' ? (
              <p className="mt-2 text-ink-700">
                {lesson && !term && !category && mode === 'recent'
                  ? 'Besoin d’aide ? Indique la partie du cours et explique ce que tu as déjà essayé.'
                  : 'Tu peux élargir ta recherche ou ouvrir un sujet.'}{' '}
                <Link to="/forum" className="font-semibold text-biogy-800 underline">Toutes les discussions</Link>
              </p>
            ) : (
              <Link to={newTopic} className="btn-secondary mt-3">
                Poser la première question
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="sr-only" role="status">{total} sujet{total > 1 ? 's' : ''}. Sujets épinglés, puis activité la plus récente.</p>
            <div className="forum-list-columns" aria-hidden="true">
              <span>Sujet et auteur</span><span>Activité</span><span>Dernière intervention</span>
            </div>
            <ul>{current.topics.map(topic => <TopicRow key={topic._id} topic={topic} listQuery={listQuery} />)}</ul>
            {pages > 1 && (
              <nav
                aria-label="Pages des discussions"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-line p-4"
              >
                <button disabled={page <= 1} className="btn-secondary" onClick={() => apply(term, category, page - 1)}>
                  <ArrowLeft size={15} /> Précédente
                </button>
                <span className="text-sm">
                  Page {page} sur {pages}
                </span>
                <button
                  disabled={page >= pages}
                  className="btn-secondary"
                  onClick={() => apply(term, category, page + 1)}
                >
                  Suivante <ArrowRight size={15} />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
