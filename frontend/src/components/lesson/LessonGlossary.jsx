import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Layers, Search, X } from 'lucide-react';
import { courseIndex } from '../../data/courseIndex';
import { findTerms, glossaryFor } from '../../data/glossary';
import { useProgress } from '../../context/ProgressContext';
import RichText from './RichText';

let allEntries;
const batch = 12;

function Definition({ entry, lookup }) {
  const { course, term, definition, index } = entry;
  const { records, track } = useProgress();
  const key = 'cards:' + course.id;
  const seen = records[key]?.seen?.includes(index);
  const known = records[key]?.marked?.includes(index);
  const review = seen && !known;
  return <li className="glossary-entry">
    <h3 className="font-display text-[1.4rem] leading-tight">{term}</h3>
    <p className="mt-1 text-[.96rem] leading-6 text-ink-800"><RichText text={definition} /></p>
    <div className="glossary-entry-actions">
      {lookup && <Link className="glossary-context" to={course.path + '?onglet=bilan#mot-' + (index + 1)}>
        {course.levelTitle} · {course.code} · {course.title}<ArrowUpRight size={14} aria-hidden="true" />
      </Link>}
      <button type="button" className="glossary-rate" aria-pressed={Boolean(review)}
        aria-label={term + (review ? ' · Carte à revoir' : ' · Ajouter aux cartes à revoir')}
        onClick={() => { if (!review) track({ key, index, checked: false }); }}
        aria-disabled={Boolean(review)}>
        {review ? <Check size={15} /> : <Layers size={15} />}{review ? 'Carte à revoir' : 'Revoir cette carte'}
      </button>
      {review && <Link className="glossary-revise" to={'/revisions?mode=cartes&niveau=' + course.levelId + '&cours=tous&reprise=1'}>
        Réviser mes cartes <ArrowUpRight size={14} />
      </Link>}
    </div>
  </li>;
}

export default function LessonGlossary({ lesson, initial, onClose }) {
  const dialog = useRef(null);
  const list = useRef(null);
  const input = useRef(null);
  const [query, setQuery] = useState(initial);
  const [count, setCount] = useState(batch);
  const [dictionary, setDictionary] = useState(allEntries);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const lookup = Boolean(query.trim());
  const local = useMemo(() => glossaryFor(courseIndex, {
    [lesson.id]: lesson.review.vocabulary.map(word => [word.term, word.definition]),
  }), [lesson]);
  const matches = useMemo(() => findTerms((lookup && dictionary) || local, query, lesson.id),
    [dictionary, local, lookup, query, lesson.id]);

  useLayoutEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    node.showModal();
    if (initial) node.querySelector('[data-close]').focus({ preventScroll: true });
    else input.current.focus({ preventScroll: true });
    return () => {
      node.close();
      trigger?.focus({ preventScroll: true });
    };
  }, [initial]);

  useEffect(() => {
    if (!lookup || dictionary) return;
    let active = true;
    import('virtual:biogy-glossary').then(({ default: raw }) => {
      allEntries ||= glossaryFor(courseIndex, raw);
      if (active) setDictionary(allEntries);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt, dictionary, lookup]);

  function search(text) {
    setQuery(text);
    setCount(batch);
    list.current.scrollTop = 0;
  }
  return <dialog ref={dialog} aria-labelledby="lexique-titre" className="no-print lesson-glossary"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => {
      if (event.currentTarget === event.target ||
        (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.target.closest('a'))) onClose();
    }}>
    <div>
      <header>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-3xl" id="lexique-titre">Lexique</h2>
          <button type="button" data-close onClick={onClose} aria-label="Fermer le lexique"><X size={20} /></button>
        </div>
        <label className="glossary-search">
          <Search aria-hidden="true" size={18} />
          <input ref={input} value={query} onChange={event => search(event.target.value)} type="search" maxLength={96}
            aria-label="Rechercher une définition dans tous les cours" placeholder="Mot ou définition…" />
        </label>
        <div className="mt-1 flex min-h-11 items-center justify-between gap-3 text-sm text-ink-600">
          <span role="status">{lookup && !dictionary && !failed ? 'Recherche en cours…' :
            lookup && !matches.length ? 'Aucune définition trouvée' :
              (lookup ? '' : 'Ce chapitre · ') + matches.length + (matches.length > 1 ? ' définitions' : ' définition')}</span>
          {lookup && <button className="min-h-11 font-medium text-biogy-800 underline underline-offset-4" type="button"
            onClick={() => { search(''); input.current.focus(); }}>Ce chapitre</button>}
        </div>
        {lookup && failed && !dictionary && <p role="alert" className="mb-2 text-sm">Recherche limitée à ce cours.{' '}
          <button type="button" className="underline" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Réessayer</button></p>}
      </header>
      <div className="glossary-list" ref={list} role="region" aria-label="Définitions" tabIndex={0}>
        <ul>{matches.slice(0, count).map(entry => <Definition key={entry.course.id + ':' + entry.index} entry={entry} lookup={lookup} />)}</ul>
        {count < matches.length && <button type="button" className="btn-secondary my-4" onClick={() => setCount(n => n + batch)}>
          Voir plus de définitions
        </button>}
        {lookup && !matches.length && dictionary && <p className="py-4 text-ink-700">
          Essaie un mot plus court ou{' '}<Link className="underline" to={'/apprendre?q=' + encodeURIComponent(query.trim())}>cherche dans le texte des cours</Link>.
        </p>}
      </div>
    </div>
  </dialog>;
}
