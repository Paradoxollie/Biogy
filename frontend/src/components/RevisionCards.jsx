import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw, Shuffle } from 'lucide-react';
import { courseIndex } from '../data/courseIndex';
import { loadLesson } from '../data/lessonRegistry';
import { Paragraphs } from './lesson/RichText';

function cardsFor(course, content) {
  const words = content?.review?.vocabulary || content?.vocabulary || [];
  const exercises = content?.review?.exercises || content?.practice || [];
  return [
    ...words.map((word, i) => ({ id: `${course.path}:v${i}`, question: word.term, answer: word.definition, type: 'Vocabulaire', course })),
    ...exercises.map((q, i) => ({ id: `${course.path}:q${i}`, question: q.statement || q.question, answer: q.answer || q.expected, type: 'Exercice', course })),
  ].filter((card) => card.question && card.answer);
}

function CardDeck({ cards }) {
  const [deck, setDeck] = useState(cards);
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState({});
  const [reviewOnly, setReviewOnly] = useState(false);
  const card = deck[position];
  const missed = cards.filter((entry) => ratings[entry.id] === false);
  const known = cards.filter((entry) => ratings[entry.id] === true).length;
  const move = (step) => {
    setPosition((i) => (i + step + deck.length) % deck.length);
    setRevealed(false);
  };
  function restart(next, subset = false) {
    setDeck(next);
    setPosition(0);
    setRevealed(false);
    setReviewOnly(subset);
  }
  function rate(understood) {
    setRatings({ ...ratings, [card.id]: understood });
    if (reviewOnly) {
      const remaining = deck.filter((entry) => entry.id !== card.id);
      if (!understood) remaining.push(card);
      restart(remaining, true);
    } else {
      move(1);
    }
  }
  function shuffle() {
    const next = [...deck];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    restart(next, reviewOnly);
  }
  if (!cards.length) return <p className="mt-4 text-ink-700">Ce cours ne contient pas encore de cartes.</p>;
  return (
    <div className="mt-4">
      <p className="mb-3 text-sm text-ink-600" role="status">{known} sur {cards.length} comprises · {missed.length} à revoir</p>
      {card ? (
        <article className="rounded-frame border border-surface-line bg-paper-50 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="tag">{card.type}</span>
            <span className="text-sm text-ink-600">{reviewOnly ? 'À revoir' : 'Carte'} {position + 1} / {deck.length}</span>
          </div>
          <p className="mt-4 text-sm text-ink-600">{card.course.code} · {card.course.title}</p>
          <h3 className="sr-only">Question</h3>
          <div aria-live="polite" aria-atomic="true" className="mt-3 space-y-2 font-display text-2xl leading-snug">
            <Paragraphs text={card.question} />
          </div>
          {revealed ? (
            <>
              <div role="status" className="mt-5 space-y-2 rounded-xl border-l-4 border-biogy-600 bg-biogy-50 p-4 text-ink-800">
                <h3 className="font-semibold">Réponse du cours</h3>
                <Paragraphs text={card.answer} className="leading-7" />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="btn-secondary" onClick={() => rate(false)}>À revoir</button>
                <button className="btn-primary" onClick={() => rate(true)}>J’ai compris <ArrowRight size={15} /></button>
              </div>
            </>
          ) : <button className="btn-primary mt-5" onClick={() => setRevealed(true)}>Retourner la carte</button>}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-surface-line pt-4">
            {deck.length > 1 && <button className="btn-secondary h-11 w-11 p-0" onClick={() => move(-1)} aria-label="Carte précédente"><ArrowLeft size={16} /></button>}
            <Link to={card.course.path} target="_blank" rel="noopener noreferrer" className="mr-auto inline-flex items-center gap-2 text-sm text-biogy-700 underline underline-offset-4"><BookOpen size={16} /> Cours et documents <span className="sr-only">(nouvel onglet)</span></Link>
            {deck.length > 1 && <button className="btn-secondary h-11 w-11 p-0" onClick={() => move(1)} aria-label="Carte suivante"><ArrowRight size={16} /></button>}
          </div>
        </article>
      ) : <p className="rounded-xl bg-biogy-50 p-4 text-biogy-900" role="status">Tu as repris toutes les cartes que tu avais signalées.</p>}
      {known === cards.length && card && <p className="mt-4 text-biogy-800" role="status">Tu as marqué toutes les cartes comme comprises.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {!reviewOnly && missed.length > 0 && <button className="btn-secondary" onClick={() => restart(missed, true)}>Reprendre les cartes à revoir ({missed.length})</button>}
        {reviewOnly && <button className="btn-secondary" onClick={() => restart(cards)}>Retrouver toutes les cartes</button>}
        {deck.length > 1 && <button className="btn-ghost" onClick={shuffle}><Shuffle size={14} /> Mélanger</button>}
        <button className="btn-ghost" onClick={() => { setRatings({}); restart(cards); }}><RotateCcw size={14} /> Recommencer</button>
      </div>
    </div>
  );
}

export default function RevisionCards({ level, requestedCourse, onCourseChange }) {
  const courses = useMemo(() => courseIndex.filter((item) => item.content && item.levelId === level), [level]);
  const selectedCourse = courses.find((course) => course.id === requestedCourse) || courses[0];
  const chapter = requestedCourse === 'tous' ? '' : selectedCourse?.path || '';
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setResult(null);
    const selected = courses.filter((course) => !chapter || course.path === chapter);
    Promise.all(selected.map(async (course) => {
      const content = course.content.lazy ? await loadLesson(course.content.id) : course.content;
      return cardsFor(course, content);
    })).then((groups) => { if (active) setResult({ chapter, cards: groups.flat() }); })
      .catch(() => { if (active) setResult({ chapter, error: true }); });
    return () => { active = false; };
  }, [chapter, courses, attempt]);
  return (
    <section className="card min-w-0 p-5 sm:p-8">
      <h2 className="font-display text-3xl">Les cartes du cours</h2>
      <p className="mt-2 text-ink-700">Formule ta réponse avant de retourner la carte. Tu pourras reprendre celles que tu as marquées « À revoir ».</p>
      <label className="mt-5 block text-sm font-medium" htmlFor="revision-chapter">Cours à réviser</label>
      <select id="revision-chapter" className="input mt-2 w-full min-w-0" value={chapter ? selectedCourse.id : 'tous'} onChange={(e) => onCourseChange(e.target.value)}>
        <option value="tous">Tous les cours du niveau</option>
        {courses.map((course) => <option key={course.path} value={course.id}>{course.code} · {course.title}</option>)}
      </select>
      {result?.chapter !== chapter ? <p role="status" className="mt-5 text-ink-600">Chargement des cartes…</p> : result.error ? (
        <div className="mt-4"><p role="alert">Les cartes n’ont pas pu être chargées.</p><button className="btn-secondary mt-2" onClick={() => setAttempt((n) => n + 1)}>Réessayer</button></div>
      ) : <CardDeck key={chapter} cards={result.cards} />}
    </section>
  );
}
