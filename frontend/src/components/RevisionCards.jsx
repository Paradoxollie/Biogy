import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, RotateCcw, Shuffle } from 'lucide-react';
import { courseIndex } from '../data/courseIndex';
import { loadLesson } from '../data/lessonRegistry';
import { deckFor, deckSummary, readCard } from '../data/revisionCards';
import { Paragraphs } from './lesson/RichText';
import SyncStatus from './SyncStatus';
import { useProgress } from '../context/ProgressContext';

function useCard(card) {
  const course = card?.course;
  const [chapter, setChapter] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!course) return;
    let active = true;
    const source = course.content.lazy ? loadLesson(course.content.id) : Promise.resolve(course.content);
    source.then(content => {
      if (active) setChapter({ course, content });
    }).catch(() => { if (active) setChapter({ course, error: true }); });
    return () => { active = false; };
  }, [course, attempt]);
  if (!card || chapter?.course !== course) return {};
  if (chapter.error || !chapter.content) return { retry() { setChapter(null); setAttempt(n => n + 1); } };
  return { face: readCard(chapter.content, card) };
}

function CardDeck({ cards, startReview, course }) {
  const { records, track } = useProgress();
  const { known, missed, seen, start } = useMemo(() => deckSummary(cards, records), [cards, records]);
  const [reviewOnly, setReviewOnly] = useState(() => startReview && missed.length > 0);
  const [deck, setDeck] = useState(() => reviewOnly ? missed : cards);
  const [position, setPosition] = useState(() => reviewOnly ? 0 : start);
  const [revealed, setRevealed] = useState(false);
  const [stamp, setStamp] = useState(0);
  const focus = useRef(false);
  const frame = useRef(null);
  const card = deck[position];
  const { face, retry } = useCard(card);
  useEffect(() => {
    if (focus.current && frame.current) {
      focus.current = false;
      const rect = frame.current.getBoundingClientRect();
      frame.current.focus({ preventScroll: true });
      if (rect.top < 105 || rect.top > innerHeight * 0.6) frame.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [stamp]);

  function turn() {
    focus.current = true;
    setStamp(n => n + 1);
    setRevealed(false);
  }
  function move(step) {
    setPosition(i => (i + step + deck.length) % deck.length);
    turn();
  }
  function restart(next, subset = false) {
    setDeck(next);
    setPosition(0);
    setReviewOnly(subset);
    turn();
  }
  function rate(understood) {
    track({ key: card.key, index: card.index, checked: understood });
    if (reviewOnly) {
      const remaining = deck.filter(entry => entry.id !== card.id);
      if (!understood) remaining.push(card);
      restart(remaining, true);
    } else move(1);
  }
  function shuffle() {
    const next = [...deck];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    restart(next, reviewOnly);
  }
  if (!cards.length) return <p className="mt-4 text-ink-700">Aucune carte dans ce cours.</p>;
  return <>
    <div className="card-progress">
      <p role="status">{known} sur {cards.length} comprises · {missed.length} à revoir</p>
      <span>{cards.length - seen} {cards.length - seen === 1 ? 'inédite' : 'inédites'}</span>
      <div aria-hidden="true">
        <i style={{ width: known / cards.length * 100 + '%' }} />
        <i style={{ width: missed.length / cards.length * 100 + '%' }} />
      </div>
    </div>
    <div ref={frame} tabIndex={-1} aria-label="Carte de révision" role="group" className="flashcard scroll-mt-24">
      {!card ? <p role="status">Tu as repris toutes les cartes que tu avais signalées.</p> :
        retry ? <div role="alert">Cette carte n’a pas pu être chargée. <button className="btn-secondary" onClick={retry}>Réessayer</button></div>
          : !face ? <p role="status">Ouverture de la carte…</p> :
            <article key={stamp}>
              <div className="flashcard-head">
                <span className="eyebrow">{face.type}</span>
                <span>{reviewOnly ? 'À revoir' : 'Carte'} {position + 1} / {deck.length}</span>
              </div>
              <p className="mt-3 text-sm text-ink-600">{card.course.code} · {card.course.title}</p>
              <h3 className="sr-only">Question</h3>
              <div className="flashcard-question font-display" aria-live="polite" aria-atomic="true">
                <Paragraphs text={face.question} />
              </div>
              {revealed ? <>
                <div role="status" className="flashcard-answer">
                  <h3 className="mb-1 font-semibold">Réponse du cours</h3>
                  <Paragraphs text={face.answer} className="mb-1 leading-7" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn-secondary" onClick={() => rate(false)}>À revoir</button>
                  <button className="btn-primary" onClick={() => rate(true)}>J’ai compris <Check size={16} aria-hidden="true" /></button>
                </div>
              </> : <>
                <p className="mb-4 text-sm text-ink-600">Formule ta réponse avant de la vérifier.</p>
                <button className="btn-primary" onClick={() => setRevealed(true)}>Retourner la carte <RotateCcw size={15} aria-hidden="true" /></button>
              </>}
              <footer className="flashcard-nav">
                {deck.length > 1 && <button className="btn-secondary" onClick={() => move(-1)} aria-label="Carte précédente"><ArrowLeft size={16} /></button>}
                <Link to={face.target} target="_blank" rel="noopener noreferrer"><BookOpen size={16} />Relire le bilan<span className="sr-only"> (nouvel onglet)</span></Link>
                {deck.length > 1 && <button className="btn-secondary" onClick={() => move(1)} aria-label="Carte suivante"><ArrowRight size={16} /></button>}
              </footer>
            </article>}
    </div>
    {seen === cards.length && <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-biogy-800">
      <p role="status">{known === seen ? 'Tu as marqué toutes les cartes comme comprises.' : 'Tu as vu toutes les cartes. Reprends celles qui te posent encore problème.'}</p>
      {course && <Link className="btn-secondary" to={course.path + '?onglet=quiz'}>Quiz du cours <ArrowRight size={16} /></Link>}
    </div>}
    <div className="deck-tools">
      {!reviewOnly && missed.length > 0 && <button className="study-tool" onClick={() => restart(missed, true)}>Reprendre les cartes à revoir ({missed.length})</button>}
      {reviewOnly && <button className="study-tool" onClick={() => restart(cards)}>Retrouver toutes les cartes</button>}
      {deck.length > 1 && <button className="study-tool" onClick={shuffle}><Shuffle size={14} /> Mélanger</button>}
      <button className="study-tool" onClick={() => restart(cards)}><RotateCcw size={14} /> Revenir à la première carte</button>
      <SyncStatus />
    </div>
  </>;
}

export default function RevisionCards({ level, reviewOnly, requestedCourse, onCourseChange }) {
  const { ready, records } = useProgress();
  const courses = useMemo(() => courseIndex.filter(item => item.content && item.levelId === level), [level]);
  const selected = requestedCourse === 'tous' ? null : courses.find(course => course.id === requestedCourse) || courses[0];
  const cards = useMemo(() => deckFor(selected ? [selected] : courses), [courses, selected]);
  return <section className="revision-cards" aria-labelledby="deck-title">
    <h2 className="sr-only" id="deck-title">Les cartes du cours</h2>
    <label className="sr-only" htmlFor="revision-chapter">Cours à réviser</label>
    <select id="revision-chapter" className="input w-full min-w-0 max-w-full truncate" value={selected?.id || 'tous'} onChange={event => onCourseChange(event.target.value)}>
      <option value="tous">Tous les cours du niveau</option>
      {courses.map(course => {
        const saved = records['cards:' + course.id];
        const seen = saved?.seen?.length;
        return <option key={course.path} value={course.id}>{course.code} · {course.title}{seen ? ' · ' + seen + '/' + saved.total : ''}</option>;
      })}
    </select>
    {!ready ? <p role="status" className="mt-5 text-ink-600">Chargement des cartes…</p>
      : <CardDeck key={(selected?.id || 'tous') + reviewOnly} startReview={reviewOnly} course={selected} cards={cards} />}
  </section>;
}
