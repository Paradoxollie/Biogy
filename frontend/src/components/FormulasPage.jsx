import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, ChevronLeft, ChevronRight, CircleCheck,
  Layers, Pencil, Plus, Printer, RefreshCw, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { newAttempt } from '../services/progress';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { createFormulaBook } from '../services/formulaBook';
import { courseIndex } from '../data/courseIndex';
import { formulaDeck, searchDeck } from '../data/formulaDeck';
import { families, formulas } from '../data/formulas';
import { forCourse } from '../../../backend/learning/formulas.mjs';
import { FormulaFace, Rating, Calculation } from './formulas/FormulaFace';
import FormulaEditor, { NotebookDialog } from './formulas/FormulaEditor';
import { Drill, PrintFormulas } from './formulas/FormulaStudy';
import './topic-colors.css';
import './formulas/formulas.css';

const courses = new Map(courseIndex.filter(c => c.content).map(c => [c.id, c]));

function BookState({ state, book }) {
  const { status, pending, saved, conflicts } = state;
  const atRisk = !saved && (status === 'local' || pending > 0);
  useEffect(() => {
    if (!atRisk) return;
    const warn = event => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [atRisk]);
  return <>
    <div className="formula-status" role="status">
      {!saved && <strong>{atRisk ? 'Stockage bloqué. Copie tes modifications avant de quitter.' : 'Copie hors connexion indisponible.'}</strong>}
      {status === 'synced' ? <><CircleCheck size={15}/> Carnet synchronisé</> :
        status === 'local' ? <span>Sur cet appareil · <Link to="/register" state={{ from: '/formules' }} className="underline">Créer un compte</Link></span> :
        status === 'offline' ? state.problem || (pending ? 'Modifications en attente. Rouvre le carnet en ligne.' : 'Hors connexion · carnet local') :
        status === 'waiting' ? 'Vérifie les modifications ci-dessous.' :
        status === 'sending' ? 'Enregistrement…' : 'Actualisation du carnet…'}
      {status !== 'local' && <button className="study-tool" onClick={book.sync} aria-label="Synchroniser mon carnet" title="Synchroniser mon carnet"><RefreshCw size={14}/></button>}
    </div>
    {conflicts.map(({ id, remote, mine, message }) => {
      const base = formulas.find(f => f.id === id);
      function choice(card) {
        const c = card?.content ?? base?.content;
        if (!c) return <p>Fiche supprimée</p>;
        return <div><p>{c.title} · {c.formula}</p><p>{c.purpose}</p>
          <p>{c.terms.map(([a, b, u]) => [a, b, u].filter(Boolean).join(' ')).join(' · ')}</p>
          <p>{c.example} {c.note}</p><p>{card?.hidden ? 'Hors du carnet' : card?.rating === 'known' ? 'Mémorisée' : card?.rating === 'review' ? 'À revoir' : ''}</p>
        </div>;
      }
      return <section className="formula-conflict" role="alert" key={id}>
        <h2 className="font-semibold">{message || 'Deux versions de la fiche. Laquelle veux-tu garder ?'}</h2>
        <div><div><h3>Sur cet appareil</h3>{choice(mine)}
          {!message && <button className="btn-primary" onClick={() => book.resolve(id, true)}>Garder ma version</button>}</div>
          <div><h3>Sur le compte</h3>{choice(remote)}
          <button className="btn-secondary" onClick={() => book.resolve(id, false)}>Utiliser la version du compte</button></div></div>
      </section>;
    })}
  </>;
}

function ListEntry({ item, selected, pick }) {
  return <li data-topic={families[item.family][1]}>
    <label data-current={selected || undefined}>
      <input className="sr-only" type="radio" name="fiche" value={item.id} checked={selected} onChange={pick}/>
      <span>{item.content.title}</span>
      {item.rating === 'known' && <Check size={16} aria-label="Mémorisée" />}
      {item.rating === 'review' && <RotateCcw size={14} aria-label="À revoir" />}
      {selected && <ChevronRight size={17} aria-hidden="true"/>}
    </label>
  </li>;
}

export default function FormulasPage() {
  const { userInfo } = useAuth();
  const { records } = useProgress();
  const [params, setParams] = useSearchParams();
  const book = useMemo(() => createFormulaBook(userInfo), [userInfo?._id, userInfo?.token]);
  useEffect(() => book.start(), [book]);
  const state = useSyncExternalStore(book.subscribe, book.getSnapshot);
  const deck = useMemo(() => formulaDeck(records, state.cards), [records, state.cards]);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const field = useRef(null);
  const lastKey = studentStorageKey(userInfo, 'biogy:formules:derniere');
  const [selectedId, setSelectedId] = useState(() => params.has('cours') || params.has('fiche') ? '' : readStorage(lastKey, ''));
  const [dialog, setDialog] = useState(null);
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const sidebar = useRef(null);
  const subject = courses.get(params.get('cours'));
  const subjectCards = subject && forCourse(subject.id);
  const linked = subjectCards?.length ? subject : null;
  const mine = deck.filter(f => f.included);
  const repeat = mine.filter(f => f.rating === 'review');
  const source = linked ? deck.filter(f => f.courses.includes(linked.id)) : null;
  const chosen = filter || (linked ? 'course' : mine.length && !params.has('fiche') ? 'mine' : 'all');
  const filters = [
    ...(linked ? [['course', 'Ce cours', source]] : []),
    ['mine', 'Mon carnet', mine], ['all', 'Toutes', deck],
    ...((repeat.length || chosen === 'review') ? [['review', 'À revoir', repeat]] : []),
  ];
  const batch = filters.find(opt => opt[0] === chosen)?.[2] || deck;
  const items = searchDeck(batch, query, courses);
  const index = Math.max(0, items.findIndex(item => item.id === (selectedId || params.get('fiche'))));
  const item = items[index];

  useEffect(() => {
    const list = sidebar.current;
    const active = list?.querySelector('[data-current]');
    if (!active) return;
    if (active.offsetTop < list.scrollTop || active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = Math.max(0, active.offsetTop - list.clientHeight / 3);
    }
    // En suivant le bouton radio, le navigateur peut pousser le titre de la
    // fiche sous la barre du site. Garder la fiche et le choix côte à côte.
    if (active.contains(document.activeElement) && list.getBoundingClientRect().top < 76) {
      list.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [item?.id, chosen]);
  function pick(id) {
    setFeedback('');
    setSelectedId(id);
    if (id && !linked) writeStorage(lastKey, id);
  }
  function selectFilter(value) {
    setFilter(value);
    setQuery('');
    pick('');
  }
  function change(target, patch, message = '') {
    try {
      book.save(target.id, patch ? { ...target.prefs, ...patch } : null, target.prefs || null);
      setFeedback(message);
      setError('');
      return true;
    } catch (e) { setError(e.message); return false; }
  }
  function save(content, duplicate) {
    const before = !duplicate && dialog.item;
    const id = before ? before.id : 'perso-' + newAttempt().replaceAll('-', '');
    book.save(id, { ...before?.prefs, content, hidden: false, rating: '' }, before?.prefs || null);
    if (params.has('cours') || params.has('fiche')) setParams({}, { replace: true, preventScrollReset: true });
    selectFilter('mine');
    setSelectedId(id);
    writeStorage(lastKey, id);
    setFeedback(before ? 'Ta fiche a été modifiée.' : 'Fiche ajoutée à ton carnet.');
    setDialog(null);
    setError('');
  }
  function rate(target, rating) {
    const existing = deck.find(f => f.id === target.id);
    if (!existing) { setError('Cette fiche a été retirée. Reviens au carnet.'); return false; }
    if (!filter) setFilter(chosen);
    return change(existing, { hidden: false, rating: !session && existing.rating === rating ? '' : rating });
  }
  function include() {
    if (!filter) setFilter(chosen);
    change(item, item.included ? { hidden: true, rating: '' } : { hidden: false },
      item.included ? 'Fiche retirée du carnet. Retrouve-la dans « Toutes ».' : 'Fiche ajoutée à ton carnet.');
  }
  function start() {
    setSession([...items.slice(index), ...items.slice(0, index)]);
    window.scrollTo(0, 0);
  }
  const pos = (offset) => pick(items[(index + offset + items.length) % items.length].id);
  const origin = (chosen === 'course' && linked) || item?.courses.map(c => courses.get(c)).find(c => records['course:' + c.id]) || courses.get(item?.courses[0]);
  return <div className="formula-page page">
    <div className="no-print">
      {!session && <>
        <div className="formula-head">
          <div>
            <Link to={linked?.path || '/progression'} className="formula-back"><ArrowLeft size={15}/>{linked ? 'Retour au cours' : 'Ma progression'}</Link>
            <h1 className="font-display text-display-lg">Mes <em>formules</em></h1>
          </div>
          <div className="formula-body-actions">
            <button type="button" className="btn-secondary" aria-label="Créer une fiche" title="Créer une fiche" onClick={() => setDialog({ mode: 'edit' })}><Plus size={17}/> <span>Créer une fiche</span></button>
            <button type="button" className="btn-primary" onClick={start} disabled={!items.length}><Layers size={17}/> Me tester</button>
          </div>
        </div>
        <div className="formula-status-line">
          <p>Les formules de tes cours s’ajoutent dès que tu les ouvres. Tes modifications restent privées.</p>
          <BookState book={book} state={state} />
        </div>
      </>}
      {error && <p className="my-3 text-sm text-accent-800" role="alert">{error}</p>}
      {session ? <Drill items={session} rate={rate} finish={() => { setSession(null); window.scrollTo(0, 0); }} /> :
        <>
          <div className="formula-filter-bar">
            <div role="group" aria-label="Fiches affichées" className="formula-filters">
              {filters.map(([id, label, list]) => <button key={id} aria-pressed={id === chosen} onClick={() => selectFilter(id)}>
                {label} <small>{list.length}</small></button>)}
            </div>
            <button className="formula-toggle-search" type="button" aria-expanded={searchOpen}
              onClick={() => { if (searchOpen) setQuery(''); else requestAnimationFrame(() => field.current?.focus()); setSearchOpen(!searchOpen); }}
              aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher une formule'}>{searchOpen ? <X size={18}/> : <Search size={18}/>}</button>
            <label className="formula-search" data-open={searchOpen || undefined}><Search size={16}/><input ref={field} aria-label="Rechercher une formule" type="search" autoComplete="off"
              placeholder="Nom, symbole, unité…" value={query} onChange={event => { setQuery(event.target.value); pick(''); }} /></label>
          </div>
          {chosen === 'course' && linked && <p className="formula-linked">
            {linked.levelTitle} · {linked.title}
            <button className="study-tool" onClick={() => { selectFilter('mine'); setParams({}, { replace: true }); }}>Fermer le cours <X size={14}/></button>
          </p>}
          {feedback && <p role="status" className="formula-feedback"><Check size={15}/>{feedback}</p>}
          {!item ? <section className="formula-empty">
            <h2>{query ? 'Aucune fiche trouvée dans cette liste' : chosen === 'review' ? 'Aucune fiche à revoir' : 'Ta première fiche'}</h2>
            <p>{query ? 'Essaie un autre mot ou élargis la recherche à toutes les fiches.' : chosen === 'review'
              ? 'Marque une fiche « À revoir » pour la retrouver ici.' : 'Ouvre un cours lié à un calcul ou choisis une formule dans la liste.'}</p>
            <button className="btn-secondary" onClick={() => selectFilter('all')}>Voir toutes les fiches <ArrowRight size={15}/></button>
          </section> : <div className="formula-workspace">
            <aside aria-label="Fiches de formules" className="formula-index" tabIndex={-1} ref={sidebar}>
              {Object.entries(families).map(([group, [title, topic]]) => {
                const groupItems = items.filter(item => item.family === group);
                if (!groupItems.length) return null;
                return <section key={group} data-topic={topic}><h2>{title}</h2><ul>
                  {groupItems.map(f => <ListEntry key={f.id} selected={f.id === item.id} item={f} pick={() => pick(f.id)} />)}
                </ul></section>;
              })}
            </aside>
            <section className="formula-focus" aria-label="Fiche en cours">
              <div className="formula-pager">
                <button aria-label="Fiche précédente" onClick={() => pos(-1)} disabled={items.length === 1}><ChevronLeft size={18}/></button>
                <span aria-live="polite">{index + 1} / {items.length}<span className="sr-only"> · {item.content.title}</span></span>
                <button aria-label="Fiche suivante" onClick={() => pos(1)} disabled={items.length === 1}><ChevronRight size={18}/></button>
                <select aria-label="Choisir la fiche" value={item.id} onChange={event => pick(event.target.value)}>
                  {items.map(f => <option key={f.id} value={f.id}>{f.content.title}</option>)}
                </select>
              </div>
              <div className="formula-tools">
                  {item.original && <button type="button" aria-pressed={item.included} aria-label={item.included ? 'Dans mon carnet · Retirer du carnet' : 'Ajouter au carnet'}
                    onClick={include}>{item.included ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}
                    <span>{item.included ? 'Dans mon carnet' : 'Ajouter au carnet'}</span></button>}
                  <button type="button" onClick={() => setDialog({ mode: 'edit', item })}><Pencil size={15}/> Modifier</button>
                  <button type="button" onClick={() => setDialog({ mode: 'print', item })}><Printer size={16}/> Imprimer</button>
                </div>
              <FormulaFace item={item} number={'Nº ' + String(index + 1).padStart(2, '0')} key={item.id} />
              <div className="formula-compact">
                <Rating current={item.rating} onRate={rating => rate(item, rating)} />
                {item.custom && <button className="study-tool" onClick={() => setDialog({ mode: 'reset', item })}>
                  {item.original ? <><RotateCcw size={14}/> Version du cours</> : <><Trash2 size={15}/> Supprimer</>}</button>}
              </div>
              {item.practice && <details className="formula-exercise" key={'exercise-' + item.id}>
                <summary>À toi de calculer</summary><Calculation practice={item.practice} /></details>}
              {origin && item.courses.includes(origin.id) && <Link className="formula-origin" to={origin.path}><BookOpen size={16}/> {origin.levelTitle} · {origin.title} <ArrowRight size={14}/></Link>}
              <p className="formula-mobile-tip">Chaque cours que tu ouvres ajoute ses formules à ton carnet. Tes modifications restent privées.</p>
            </section>
          </div>}
        </>}
    </div>
    {dialog?.mode === 'edit' && <FormulaEditor item={dialog.item} onSave={save} onClose={() => setDialog(null)} />}
    {dialog?.mode === 'reset' && <NotebookDialog title={dialog.item.original ? 'Retrouver la version du cours ?' : 'Supprimer cette fiche ?'} onCancel={() => setDialog(null)}>
      <p className="my-4 break-words"><b>{dialog.item.content.title}</b> · {dialog.item.original ?
        'Tu perdras les modifications et ton mémo sur cette fiche.' : 'Elle sera supprimée de ton carnet sur tous tes appareils.'}</p>
      <div className="formula-dialog-actions"><button className="btn-secondary" data-initial onClick={() => setDialog(null)}>Annuler</button>
        <button className="btn-primary" onClick={() => {
          change(dialog.item, dialog.item.original ? { content: null, rating: '' } : null, dialog.item.original ? 'Version du cours restaurée.' : 'Fiche supprimée.');
          setDialog(null);
        }}>{dialog.item.original ? 'Restaurer la fiche' : 'Supprimer la fiche'}</button>
      </div>
    </NotebookDialog>}
    {dialog?.mode === 'print' ? <PrintFormulas items={items} selected={dialog.item} close={() => setDialog(null)}/> :
      item && !session && <div className="bristol-print"><FormulaFace item={item} number="Biogy" print/></div>}
  </div>;
}
