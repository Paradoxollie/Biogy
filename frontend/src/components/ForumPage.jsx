import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LockKeyhole, MessageSquare, PenLine, Pin, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import { PHOTOS } from '../data/visuals';

export const forumCategories = {
  general: 'Général',
  question: 'Questions de cours',
  projet: 'Projets',
  methode: 'Méthodes',
  actualite: 'Actualités',
  autre: 'Autre',
};

export function forumDate(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
}

export function loginToForum(path) {
  return `/login?redirect=${encodeURIComponent(path)}`;
}

export default function ForumPage() {
  const [params, setParams] = useSearchParams();
  const { search: listQuery } = useLocation();
  const navigationType = useNavigationType();
  const { userInfo } = useAuth();
  const term = (params.get('q') || '').trim().slice(0, 120);
  const category = Object.hasOwn(forumCategories, params.get('categorie')) ? params.get('categorie') : '';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const [draft, setDraft] = useState(term);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState(null);
  const filters = Boolean(category || term);
  const composer = '/forum/nouveau' + listQuery;
  const newTopic = userInfo ? composer : loginToForum(composer);
  const query = new URLSearchParams({ page, limit: 10 });
  if (category) query.set('category', category);
  if (term) query.set('search', term);
  const request = query.toString();
  useEffect(() => {
    if (navigationType === 'POP') setDraft(term);
  }, [term, navigationType]);
  useEffect(() => {
    let active = true;
    setResult(null);
    apiRequest('/forum/topics?' + request)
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
  }, [request, retry]);
  const current = result?.request === request ? result : null;
  function apply(nextTerm, nextCategory, nextPage = 1) {
    const next = new URLSearchParams();
    if (nextTerm) next.set('q', nextTerm);
    if (nextCategory) next.set('categorie', nextCategory);
    if (nextPage !== 1) next.set('page', nextPage);
    setParams(next, { preventScrollReset: true });
  }
  const total = current?.pagination?.total || 0;
  const pages = Math.max(1, current?.pagination?.pages || 1);
  const photo = PHOTOS.forum;
  return (
    <div className="page pb-12 pt-6 sm:pt-10">
      <header className="grid items-center gap-8 border-b border-surface-line pb-6 sm:pb-8 lg:grid-cols-[1fr_260px]">
        <div>
          <p className="eyebrow">Entraide en STL</p>
          <h1 className="mt-2 font-display text-display-md">Le forum des élèves</h1>
          <p className="mt-3 max-w-2xl leading-7 text-ink-700">
            Tu bloques sur un exercice ? Cherche une discussion ou pose ta question à la classe.
          </p>
          <Link className="btn-primary mt-4" to={newTopic}>
            <PenLine size={16} /> Ouvrir un sujet
          </Link>
        </div>
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="260px"
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className="hidden aspect-[2/1] w-full rounded-frame object-cover lg:block"
        />
      </header>
      <form
        role="search"
        aria-label="Rechercher dans le forum"
        onSubmit={(e) => {
          e.preventDefault();
          apply(draft.trim(), category);
        }}
        className="my-5 grid items-end gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]"
      >
        <label className="grid gap-1 text-sm font-semibold">
          Rechercher dans les titres
          <input
            type="search"
            className="input min-w-0 dark:placeholder:text-ink-500"
            maxLength={120}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ex. dilution"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          <span id="forum-category-label">Catégorie</span>
          <select
            aria-labelledby="forum-category-label"
            className="input min-w-0"
            value={category}
            onChange={(e) => apply(draft.trim(), e.target.value)}
          >
            <option value="">Toutes les catégories</option>
            {Object.entries(forumCategories).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn-secondary">
          <Search size={16} /> Rechercher
        </button>
      </form>
      <section aria-labelledby="forum-title" className="card overflow-hidden">
        <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-surface-line bg-paper-50 px-5 py-4">
          <h2 id="forum-title" className="font-display text-2xl">
            {filters ? 'Résultats de la recherche' : 'Discussions récentes'}
          </h2>
          {filters && (
            <button
              className="text-sm font-semibold text-biogy-700 underline underline-offset-4"
              onClick={() => {
                setDraft('');
                apply('', '');
              }}
            >
              Effacer les filtres
            </button>
          )}
        </header>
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
                : filters
                  ? 'Aucun sujet trouvé'
                  : 'Le forum attend sa première question'}
            </h3>
            {page > 1 ? (
              <button className="btn-secondary mt-3" onClick={() => apply(term, category)}>
                Revenir à la première page
              </button>
            ) : filters ? (
              <p className="mt-2 text-ink-700">Essaie un mot plus court ou enlève le filtre de catégorie.</p>
            ) : (
              <Link to={newTopic} className="btn-secondary mt-3">
                Poser la première question
              </Link>
            )}
          </div>
        ) : (
          <>
            <p role="status" className="px-5 pt-4 text-sm text-ink-600">
              {total} sujet{total > 1 ? 's' : ''} · Sujets épinglés, puis activité la plus récente
            </p>
            <ul className="divide-y divide-surface-line">
              {current.topics.map((topic) => {
                const replies = Math.max(0, (topic.discussionCount || 0) - 1);
                return (
                  <li key={topic._id} className="px-5 py-5">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-600">
                      <span className="tag">{forumCategories[topic.category] || 'Autre'}</span>
                      {topic.isSticky && (
                        <span className="inline-flex items-center gap-1">
                          <Pin size={13} /> Épinglé
                        </span>
                      )}
                      {topic.isClosed && (
                        <span className="inline-flex items-center gap-1">
                          <LockKeyhole size={13} /> Fermé
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 break-words font-display text-2xl leading-snug">
                      <Link to={'/forum/' + topic._id + listQuery} className="hover:underline focus-visible:underline">
                        {topic.title}
                      </Link>
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
                      <span>Par {topic.user?.username || 'un membre'}</span>
                      <span className="inline-flex items-center gap-1.5">
                        <MessageSquare size={14} />
                        {replies} réponse{replies > 1 ? 's' : ''}
                      </span>
                      <span>Dernière activité le {forumDate(topic.lastActivity || topic.createdAt)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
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
