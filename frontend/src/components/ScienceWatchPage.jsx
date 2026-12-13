import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bookmark, BookmarkCheck, BookOpen, Factory, HeartPulse, Layers,
  Leaf, Newspaper, RefreshCw, Search, SlidersHorizontal, Sprout, Waves, X } from 'lucide-react';
import resources from '../data/scienceWatchResources.json';
import { excerpt, newsEdition, selectArticles } from '../data/newsEdition';
import { plates } from '../data/microscopy';
import useNewsFeed from '../hooks/useNewsFeed';
import useReadingList from '../hooks/useReadingList';
import ScienceReadingSheet from './ScienceReadingSheet';
import './topic-colors.css';
import './science-watch.css';

const topics = {
  red: { label: 'Santé', Icon: HeartPulse, color: 'berry', plate: 1 },
  green: { label: 'Agriculture', Icon: Sprout, color: 'orchard', plate: 2 },
  white: { label: 'Industrie', Icon: Factory, color: 'iris', plate: 1 },
  yellow: { label: 'Environnement', Icon: Leaf, color: 'umber', plate: 2 },
  blue: { label: 'Océan', Icon: Waves, color: 'marine', plate: 0 },
  multi: { label: 'Sciences et société', Icon: Layers, color: 'rust', plate: 0 },
};
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
const timeFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const validDate = value => Boolean(value) && Number.isFinite(Date.parse(value));
const countLabel = (n, singular, plural) => n + ' ' + (n > 1 ? plural : singular);

function NewsImage({ article, lead, domain }) {
  const [unavailable, setUnavailable] = useState(false);
  if (!unavailable && article.imageUrl) return <figure>
    <img alt="" src={article.imageUrl} fetchpriority={lead ? 'high' : 'auto'} loading={lead ? 'eager' : 'lazy'}
      decoding="async" referrerPolicy="no-referrer" onError={() => setUnavailable(true)}
      onLoad={event => { if (event.currentTarget.naturalWidth < 50) setUnavailable(true); }} />
    {lead && <figcaption>Image du flux · {article.source}</figcaption>}
  </figure>;
  if (!lead) return null;
  const image = plates[domain.plate];
  return <figure>
    <img alt={image.alt} src={image.src} srcSet={image.small + ' 720w, ' + image.src + ' 1520w'} sizes="(max-width: 760px) 100vw, 710px" />
    <figcaption>Illustration · {image.title} · <a target="_blank" rel="noopener noreferrer" href={image.url}>{image.credit}</a></figcaption>
  </figure>;
}

function Story({ article, format, saved, onSave }) {
  const domain = Object.hasOwn(topics, article.biotechColor) ? topics[article.biotechColor] : topics.multi;
  const { Icon, label, color } = domain;
  const lead = format === 'lead';
  const dossier = format === 'resource';
  const date = !dossier && validDate(article.pubDate) ? dateFormat.format(new Date(article.pubDate)) : null;
  const BookmarkIcon = saved ? BookmarkCheck : Bookmark;
  return <article id={dossier ? 'fiche-' + article.lesson : undefined} tabIndex={dossier ? -1 : undefined}
    className={'press-story press-' + format} data-topic={color}>
    {(lead || format === 'brief') && <NewsImage key={article.imageUrl} article={article} domain={domain} lead={lead} />}
    <div className="story-source">
      <span><Icon size={15} aria-hidden="true" />{label}</span>
      <b>{article.source}</b>
      {!dossier && (date ? <time dateTime={article.pubDate}>{date}</time> : <span>Date non communiquée</span>)}
    </div>
    <h3>
      <a href={article.link} target="_blank" rel="noopener noreferrer">
        {article.title}<ArrowUpRight size={17} aria-hidden="true" />
        <span className="sr-only"> (source originale, nouvel onglet)</span>
      </a>
    </h3>
    {format !== 'wire' && article.description && <p className="press-description">
      {dossier ? article.description : excerpt(article.description, lead ? 260 : 175)}
    </p>}
    <div className="story-tools">
      <ScienceReadingSheet article={article} lesson={dossier ? article.lesson : undefined} publicationDate={date} />
      {!dossier && <button type="button" className="press-save" aria-pressed={saved}
        aria-label={'Garder dans ma liste de lecture · ' + article.title}
        title={saved ? 'Retirer de ma liste' : 'Garder pour plus tard sur cet appareil'}
        onClick={() => onSave(article)}><BookmarkIcon size={19} aria-hidden="true" /></button>}
    </div>
  </article>;
}

function PressFilters({ topic, isNews, period, query, biotechOnly, change }) {
  const [open, setOpen] = useState(Boolean(query || (isNews && (period || !biotechOnly))));
  const applied = topic || query || (isNews && (period || !biotechOnly));
  return <div className="press-filters">
    <div className="press-sections">
      <div role="group" aria-label="Domaine">
        <button type="button" aria-pressed={!topic} data-topic="lagoon" onClick={() => change({ theme: '' })}>Tout</button>
        {Object.entries(topics).map(([id, { label, Icon, color }]) =>
          <button type="button" data-topic={color} key={id} aria-pressed={topic === id} onClick={() => change({ theme: id })}>
            <Icon size={16} aria-hidden="true" />{label}
          </button>)}
      </div>
      <select className="input" id="veille-theme" aria-label="Domaine" value={topic}
        onChange={event => change({ theme: event.target.value })}>
        <option value="">Tous les domaines</option>
        {Object.entries(topics).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}
      </select>
      <button type="button" aria-controls="veille-filtres" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={17} /> : <SlidersHorizontal size={17} />}<span>Rechercher</span>
      </button>
    </div>
    <div id="veille-filtres" hidden={!open}>
      <label className="press-keyword" htmlFor="veille-recherche"><Search size={16} aria-hidden="true" />
        <input id="veille-recherche" type="search" aria-label="Rechercher dans la sélection" placeholder="Mot, sujet ou source…"
          onChange={event => change({ q: event.target.value })} value={query} />
      </label>
      {isNews && <>
        <select id="veille-periode" className="input" aria-label="Date de publication" value={period} onChange={event => change({ jours: event.target.value })}>
          <option value="">Toutes les dates</option>
          <option value="30">30 derniers jours</option>
          <option value="365">12 derniers mois</option>
        </select>
        <label><input type="checkbox" className="h-4 w-4 accent-biogy-700" checked={biotechOnly} onChange={event => change({ selection: event.target.checked ? '' : 'large' })} /> Mots-clés biotech uniquement</label>
      </>}
    </div>
    {applied && <div className="press-selection">
      <span>{[topics[topic]?.label, query && '« ' + query + ' »', isNews && period && (period === '30' ? '30 jours' : '12 mois'), isNews && !biotechOnly && 'Tous les sujets'].filter(Boolean).join(' · ')}</span>
      <button type="button" onClick={() => change({ theme: '', q: '', jours: '', selection: '' })}>Effacer les filtres <X size={15} /></button>
    </div>}
  </div>;
}

export default function ScienceWatchPage() {
  const [params, setParams] = useSearchParams();
  const topic = Object.hasOwn(topics, params.get('theme')) ? params.get('theme') : '';
  const tab = ['ressources', 'liste'].includes(params.get('lecture')) ? params.get('lecture') : '';
  const isNews = !tab;
  const isList = tab === 'liste';
  const biotechOnly = params.get('selection') !== 'large';
  const query = params.get('q') || '';
  const period = ['30', '365'].includes(params.get('jours')) ? params.get('jours') : '';
  const feed = useNewsFeed(topic, biotechOnly, isNews);
  const { bookmarks, toggle, notice, dismiss } = useReadingList();
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(dismiss, 5000);
    return () => clearTimeout(id);
  }, [notice, dismiss]);

  function change(values) {
    dismiss();
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const goTo = lecture => change({ lecture, q: '', theme: '', jours: '', selection: '' });
  const selected = selectArticles(isNews ? feed.data?.articles || [] : isList ? bookmarks : resources,
    { topic, query, period: isNews ? period : '' });
  const { lead, wire, next } = newsEdition(isNews ? selected : []);
  const updated = feed.data?.fetchedAt;
  const feeds = feed.data?.feeds;
  const count = selected.length;
  const unavailable = isNews && !feed.loading && !count;
  const candidates = unavailable ? selectArticles(resources, { topic, query }) : [];
  const suggestions = [candidates[0], candidates.find(article => article.biotechColor !== candidates[0]?.biotechColor) || candidates[1]].filter(Boolean);
  const story = (article, format) => <Story key={article.link} article={article} format={format}
    saved={bookmarks.some(row => row.link === article.link)} onSave={toggle} />;
  const nav = [['', Newspaper, 'Actualités'], ['ressources', BookOpen, 'Dossiers'], ['liste', Bookmark, 'À lire' + (bookmarks.length ? ' · ' + bookmarks.length : '')]];

  return <div className="page press-page">
    <header className="press-masthead">
      <div>
        <p>Biotechnologies <span>·</span> Revue de presse</p>
        <h1>La revue <em>Biogy</em></h1>
      </div>
      <div role="group" aria-label="Type de lecture" className="press-nav">
        {nav.map(([key, Icon, text]) => <button key={key} type="button" aria-pressed={tab === key}
          onClick={() => goTo(key)}><Icon size={17} aria-hidden="true" />{text}</button>)}
      </div>
    </header>
    <PressFilters {...{ topic, isNews, period, query, biotechOnly, change }} />
    <div className="press-stamp">
      <p role="status">{isNews && feed.loading ? 'Consultation des sources en cours…' :
        isNews ? countLabel(count, 'publication', 'publications') : isList ? countLabel(count, 'article enregistré', 'articles enregistrés') : countLabel(count, 'dossier', 'dossiers')}</p>
      {isNews && <>
        {validDate(updated) && <p>Sources consultées le <time dateTime={updated}>{timeFormat.format(new Date(updated))}</time> (Paris)</p>}
        <button type="button" disabled={feed.loading} onClick={feed.refresh}>
          <RefreshCw size={15} aria-hidden="true" className={feed.loading ? 'motion-safe:animate-spin' : ''} />Actualiser
        </button>
      </>}
    </div>
    {isNews && feed.error && <p role="alert" className="notice mb-4">Les flux de presse sont momentanément indisponibles. {feed.data ? 'La dernière sélection chargée reste affichée.' : 'Tu peux réessayer ou utiliser les dossiers de référence.'}</p>}
    {isNews && feed.loading && !count && <div className="press-loading" aria-hidden="true"><div /><div /></div>}
    {lead && <div className={'press-cover' + (wire.length ? '' : ' solo')}>
      <section>
        <h2 className="press-label">À la une</h2>
        {story(lead, 'lead')}
      </section>
      {wire.length > 0 && <section>
        <h2 className="press-label">Le fil des actus</h2>
        {wire.map(row => story(row, 'wire'))}
      </section>}
    </div>}
    {next.length > 0 && <section className="press-more">
      <h2 className="press-title">Dans la presse</h2>
      <div className="press-stories">{next.map(row => story(row, 'brief'))}</div>
    </section>}
    {(tab === 'ressources' || suggestions.length > 0) && <section>
      <div className="press-subtitle">
        <h2 className="press-title">{isNews ? 'Dossiers de référence' : 'Les dossiers de la classe'}</h2>
        {isNews && <button className="study-tool" onClick={() => goTo('ressources')} type="button">Tous les dossiers <ArrowRight size={15} /></button>}
      </div>
      <p className="mb-5 max-w-3xl leading-7 text-ink-700">{isNews && 'Pas d’article disponible dans cette sélection. '}Lis un document de référence, réponds aux trois questions de la fiche et retrouve le cours associé.</p>
      <div className="press-library">{(isNews ? suggestions : selected).map(row => story(row, 'resource'))}</div>
    </section>}
    {isList && <section>
      <h2 className="press-title">Ma liste de lecture</h2>
      <p className="mb-4 max-w-3xl leading-7 text-ink-700">Utilise le marque-page à côté de « Ma fiche de lecture » pour retrouver un article ici. Les liens et tes réponses restent sur cet appareil.</p>
      <div className="press-library">{selected.map(row => story(row, 'saved'))}</div>
    </section>}
    {!count && (!isNews || unavailable) && !suggestions.length && <div className="press-empty">
      <h2 className="font-display text-2xl">{topic || query || (isNews && period) ? 'Aucun résultat avec ces filtres' : isList ? 'Aucun article enregistré' : 'Aucune publication à afficher'}</h2>
      <button onClick={() => goTo(isNews ? 'ressources' : '')} className="study-tool" type="button">{isNews ? 'Tous les dossiers' : 'Voir les actualités'} <ArrowRight size={15} /></button>
    </div>}
    <aside className="press-method" aria-label="Comment lire la revue">
      <BookOpen size={23} aria-hidden="true" />
      <div>
        <h2 className="font-display text-2xl">D’où vient l’information ?</h2>
        {isNews && <p>Les titres renvoient à leur publication d’origine, parfois réservée aux abonnés. La sélection est automatique. La rubrique vient du titre ou, à défaut, du domaine de la source.
          {Number.isInteger(feeds?.successful) && Number.isInteger(feeds?.total) && ' ' + feeds.successful + ' flux consultés sur ' + feeds.total + '.'}</p>}
        <Link to="/apprendre/terminale/l4-numerique" className="mt-1 inline-flex min-h-10 items-center gap-2 font-semibold text-biogy-800">Retrouver et citer une donnée scientifique <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </aside>
    <div role="status">{notice && <button className="press-notice" onClick={dismiss}>{notice}<X size={15} /></button>}</div>
  </div>;
}
