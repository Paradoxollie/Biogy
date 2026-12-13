import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Factory, HeartPulse, Layers, Leaf, Newspaper, RefreshCw, Search, Sprout, Waves } from 'lucide-react';
import resources from '../data/scienceWatchResources.json';
import { PHOTOS } from '../data/visuals';
import ScienceReadingSheet from './ScienceReadingSheet';

const topics = {
  red: { label: 'Santé', Icon: HeartPulse },
  green: { label: 'Agriculture', Icon: Sprout },
  white: { label: 'Industrie', Icon: Factory },
  yellow: { label: 'Environnement', Icon: Leaf },
  blue: { label: 'Océan', Icon: Waves },
  multi: { label: 'Sciences et société', Icon: Layers },
};
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
const timeFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const normalize = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const validDate = value => Boolean(value) && Number.isFinite(Date.parse(value));
const countLabel = (n, singular, plural) => n + ' ' + (n > 1 ? plural : singular);

function ArticleCard({ article, isResource, first }) {
  const { Icon, label } = topics[article.biotechColor] || topics.multi;
  const [failedImage, setFailedImage] = useState(false);
  const date = !isResource && validDate(article.pubDate) ? dateFormat.format(new Date(article.pubDate)) : null;
  const image = !isResource && !failedImage && article.imageUrl;
  return (
    <article id={isResource ? 'fiche-' + article.lesson : undefined} tabIndex={isResource ? -1 : undefined} className={'min-w-0 border-b border-ink-900/15 py-5 sm:py-6' + (first ? ' pt-2 sm:pt-3' : '')}>
      <div className={image ? 'grid grid-cols-[minmax(0,1fr)_5rem] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-6' : ''}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-5 text-ink-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-biogy-800"><Icon size={15} aria-hidden="true" />{label}</span>
            <span>{article.source}</span>
            {!isResource && (date ? <time dateTime={article.pubDate}>{date}</time> : <span>Date non communiquée</span>)}
          </div>
          <h3 className="mt-2 font-display text-[clamp(1.35rem,2.1vw,1.9rem)] leading-tight tracking-tight text-ink-900">
            <a href={article.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {article.title}<ArrowUpRight size={17} className="ml-1 inline align-baseline text-biogy-700" aria-hidden="true" />
              <span className="sr-only"> (source originale, nouvel onglet)</span>
            </a>
          </h3>
        </div>
        {image && <img src={article.imageUrl} alt="" className="aspect-[4/3] w-full rounded-frame object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailedImage(true)} />}
      </div>
      {article.description && <p className="mt-2 max-w-prose text-sm leading-6 text-ink-700 sm:text-[15px]">{article.description}</p>}
      <ScienceReadingSheet article={article} lesson={isResource ? article.lesson : undefined} publicationDate={date} />
    </article>
  );
}

function useNewsFeed(topic, biotechOnly, active) {
  const filter = topic + ':' + biotechOnly;
  const request = useRef(null);
  const saved = useRef(new Map());
  const [state, setState] = useState({ key: '', loading: true, error: false, data: null });
  const fetchFeed = useCallback(async (refresh = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const previous = saved.current.get(filter) || null;
    setState({ key: filter, loading: true, error: false, data: previous });
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const query = new URLSearchParams({ biotechOnly: String(biotechOnly), max: '25' });
      if (topic) query.set('color', topic);
      if (refresh) query.set('refresh', 'true');
      const response = await fetch('/.netlify/functions/biotech-veille?' + query, { signal: controller.signal });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data.articles)) throw new Error();
      if (request.current !== controller) return;
      saved.current.set(filter, data);
      setState({ key: filter, loading: false, error: false, data });
    } catch {
      if (request.current === controller) setState({ key: filter, loading: false, error: true, data: previous });
    } finally {
      clearTimeout(timer);
    }
  }, [topic, biotechOnly, filter]);

  useEffect(() => {
    if (active) fetchFeed();
    return () => { const current = request.current; request.current = null; current?.abort(); };
  }, [active, fetchFeed]);

  return { ...(state.key === filter ? state : { loading: true, error: false, data: null }), refresh: () => fetchFeed(true) };
}

export default function ScienceWatchPage() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const topic = Object.hasOwn(topics, params.get('theme')) ? params.get('theme') : '';
  const isResource = params.get('lecture') === 'ressources';
  const biotechOnly = params.get('selection') !== 'large';
  const query = params.get('q') || '';
  const period = ['30', '365'].includes(params.get('jours')) ? params.get('jours') : '';
  const feed = useNewsFeed(topic, biotechOnly, !isResource);

  function change(values) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const queryWords = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const news = (feed.data?.articles || []).filter(article => !article.fallback);
  function matches(article) {
    if (topic && article.biotechColor !== topic) return false;
    const haystack = normalize([article.title, article.source, article.description].join(' '));
    return queryWords.every(word => haystack.includes(word));
  }
  const selected = (isResource ? resources : news).filter(article => {
    if (!isResource && period) {
      const published = Date.parse(article.pubDate);
      const age = Date.now() - published;
      if (!Number.isFinite(age) || age < 0 || age > Number(period) * 86400000) return false;
    }
    return matches(article);
  });
  const suggestions = [];
  if (!isResource && !feed.loading && !selected.length) {
    const candidates = resources.filter(matches);
    if (candidates.length) {
      suggestions.push(candidates[0]);
      const other = candidates.find(article => article.biotechColor !== candidates[0].biotechColor) || candidates[1];
      if (other) suggestions.push(other);
    }
  }
  const updated = feed.data?.fetchedAt;
  const feeds = feed.data?.feeds;

  return (
    <div className="page pb-14 pt-6 sm:pt-9">
      <header className="grid items-center gap-4 border-b border-ink-900/20 pb-5 sm:grid-cols-[1fr_auto] sm:gap-8 sm:pb-7">
        <div>
          <p className="eyebrow">Veille scientifique</p>
          <h1 className="mt-2 font-display text-[clamp(2.1rem,5vw,4.2rem)] leading-tight tracking-tight text-ink-900">L’actualité des <em className="text-biogy-700">biotechnologies</em></h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink-700">Choisis un sujet, remonte à sa source et prépare une fiche de lecture pour en discuter en classe.</p>
        </div>
        <img src={PHOTOS.veille.src} srcSet={PHOTOS.veille.srcSet} sizes="210px" alt={PHOTOS.veille.alt} width={PHOTOS.veille.width} height={PHOTOS.veille.height} className="hidden h-28 w-44 rounded-frame object-cover sm:block lg:h-32 lg:w-52" />
      </header>

      <div role="group" aria-label="Type de lecture" className="mt-5 flex flex-wrap gap-2">
        {[[false, Newspaper, 'Actualités'], [true, BookOpen, 'Ressources pédagogiques']].map(([value, Icon, label]) => (
          <button type="button" aria-pressed={isResource === value} key={label} onClick={() => change({ lecture: value ? 'ressources' : '' })} className={'inline-flex min-h-11 items-center gap-2 rounded-pill border px-3.5 py-2 text-sm font-semibold ' + (isResource === value ? 'border-ink-900 bg-ink-900 text-paper' : 'border-ink-300 text-ink-800 hover:border-ink-900')}>
            <Icon size={16} aria-hidden="true" />{label}
          </button>
        ))}
      </div>


      <div className="mt-5 grid items-start gap-6 lg:mt-7 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="Filtrer la veille" className="rounded-frame border border-surface-line bg-paper-50 p-4">
          <button type="button" className="flex min-h-9 w-full items-center justify-between gap-2 text-sm font-semibold text-ink-900 lg:hidden" aria-controls="veille-filtres" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
            Filtrer la sélection <span className="text-biogy-800">{filtersOpen ? 'Masquer' : 'Afficher'}</span>
          </button>
          <div id="veille-filtres" className={(filtersOpen ? 'mt-3 block' : 'hidden') + ' lg:mt-0 lg:block'}>
            <label htmlFor="veille-theme" className="block text-sm font-semibold text-ink-900">Domaine</label>
            <select id="veille-theme" value={topic} onChange={event => change({ theme: event.target.value })} className="mt-1 w-full rounded-frame border border-ink-300 bg-white px-2 py-2.5 text-sm text-ink-900">
              <option value="">Tous les domaines</option>
              {Object.entries(topics).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}
            </select>
            {!isResource && <p className="mt-1 text-xs leading-5 text-ink-600">Le domaine correspond à la rubrique du flux.</p>}
            <label htmlFor="veille-recherche" className="mt-4 block text-sm font-semibold text-ink-900">Rechercher dans la sélection</label>
            <div className="relative mt-1">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-2.5 top-3 text-ink-500" />
              <input id="veille-recherche" type="search" value={query} onChange={event => change({ q: event.target.value })} placeholder="Mot ou source" className="w-full rounded-frame border border-ink-300 bg-white py-2.5 pl-8 pr-2 text-sm text-ink-900 dark:placeholder:text-ink-500" />
            </div>
            {!isResource && <>
              <label htmlFor="veille-periode" className="mt-4 block text-sm font-semibold text-ink-900">Date de publication</label>
              <select id="veille-periode" value={period} onChange={event => change({ jours: event.target.value })} className="mt-1 w-full rounded-frame border border-ink-300 bg-white px-2 py-2.5 text-sm text-ink-900">
                <option value="">Toutes les dates</option><option value="30">30 derniers jours</option><option value="365">12 derniers mois</option>
              </select>
              <label className="mt-4 flex items-start gap-2 text-sm leading-5 text-ink-700">
                <input type="checkbox" checked={biotechOnly} onChange={event => change({ selection: event.target.checked ? '' : 'large' })} className="mt-0.5 h-4 w-4 shrink-0 accent-biogy-700" />
                Limiter aux mots-clés biotech
              </label>
            </>}
            {(topic || query || (!isResource && (period || !biotechOnly))) && <button type="button" className="mt-3 min-h-9 text-sm font-semibold text-biogy-800 underline" onClick={() => change({ theme: '', q: '', jours: '', selection: '' })}>Effacer les filtres</button>}
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-1 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-3xl leading-tight text-ink-900">{isResource ? 'Dossiers pour approfondir' : 'Dernières publications'}</h2>
              {isResource ? <p className="mt-1 max-w-prose text-sm leading-6 text-ink-600">Des documents de référence sélectionnés pour la classe, avec une piste de lecture pour chacun.</p>
                : validDate(updated) && <p className="mt-1 text-xs leading-5 text-ink-600">Flux consultés le <time dateTime={updated}>{timeFormat.format(new Date(updated))}</time> (Paris){Number.isInteger(feeds?.successful) && Number.isInteger(feeds?.total) && ' · ' + feeds.successful + '/' + feeds.total + ' flux accessibles'}.</p>}
            </div>
            {!isResource && <button type="button" disabled={feed.loading} onClick={feed.refresh} className="btn-secondary min-h-10 disabled:opacity-60"><RefreshCw size={15} aria-hidden="true" className={feed.loading ? 'motion-safe:animate-spin' : ''} /> Actualiser</button>}
          </div>
          {!isResource && feed.error && <p role="alert" className="mt-3 rounded-frame border border-accent-500 bg-accent-50 px-4 py-3 text-sm text-ink-900">Les flux d’actualité sont momentanément indisponibles. {feed.data ? 'La dernière sélection chargée reste affichée.' : 'Tu peux réessayer ou utiliser les dossiers de référence.'}</p>}
          <p role="status" aria-live="polite" className="my-4 text-sm text-ink-600">
            {!isResource && feed.loading ? 'Consultation des sources en cours…' : isResource ? countLabel(selected.length, 'ressource', 'ressources') : feed.error && !feed.data ? '' : countLabel(selected.length, 'publication', 'publications')}
          </p>
          {selected.map((article, index) => <ArticleCard key={article.link} article={article} isResource={isResource} first={index === 0} />)}
          {suggestions.length > 0 ? <div className="mt-5 border-t border-surface-line pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl text-ink-900">Dossiers de référence</h2>
              <button className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-biogy-800" onClick={() => change({ lecture: 'ressources', q: '', theme: '' })} type="button">Tous les dossiers <ArrowRight size={15} aria-hidden="true" /></button>
            </div>
            <p className="mb-1 max-w-prose text-sm leading-6 text-ink-700">En attendant de nouvelles publications, choisis un document et prépare ta fiche de lecture.</p>
            {suggestions.map((article, index) => <ArticleCard key={article.link} article={article} isResource first={index === 0} />)}
          </div> : selected.length === 0 && (isResource || !feed.loading) && (
            <div className="rounded-frame border border-dashed border-ink-300 bg-paper-50 p-5">
              <h3 className="font-display text-xl text-ink-900">{query || (!isResource && period) ? 'Aucun résultat avec ces filtres' : isResource ? 'Aucune ressource dans ce domaine' : 'Aucune publication à afficher'}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-700">{query || (!isResource && period) ? 'Essaie un autre mot, une période plus large ou un autre domaine.' : 'Les dossiers permettent de poursuivre le travail de lecture.'}</p>
              <button className="mt-2 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-biogy-800" onClick={() => change({ lecture: 'ressources', q: '', theme: '' })} type="button">Tous les dossiers <ArrowRight size={15} aria-hidden="true" /></button>
            </div>
          )}
          <Link to="/apprendre/terminale/l4-numerique" className="mt-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-biogy-800">Retrouver et citer une donnée scientifique <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
      </div>
    </div>
  );
}
