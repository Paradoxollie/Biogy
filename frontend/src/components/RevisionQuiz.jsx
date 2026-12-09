import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { readDecimal, revisionQuestions } from '../data/revisionQuestions';

export default function RevisionQuiz({ level }) {
  const allQuestions = revisionQuestions[level];
  const [round, setRound] = useState(allQuestions);
  const [answers, setAnswers] = useState([]);
  const [choice, setChoice] = useState(null);
  const [number, setNumber] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');
  const position = answers.length;
  const item = round[position];
  const titleRef = useRef(null);
  const focusOnChange = useRef(false);
  useEffect(() => {
    if (focusOnChange.current) titleRef.current?.focus();
    focusOnChange.current = false;
  }, [round, position]);

  function clearInput() {
    setChoice(null);
    setNumber('');
    setFeedback(null);
    setError('');
  }
  function check(event) {
    event.preventDefault();
    if (feedback !== null) return;
    const value = item.choices ? choice : readDecimal(number);
    if (value === null) {
      setError(item.choices ? 'Choisis une réponse pour la vérifier.' : 'Saisis un nombre, avec une virgule ou un point si nécessaire.');
      return;
    }
    setError('');
    setFeedback(value === (item.choices ? item.correct : item.expected));
  }
  function next() {
    focusOnChange.current = true;
    setAnswers([...answers, feedback]);
    clearInput();
  }
  function restart(items) {
    focusOnChange.current = true;
    setRound(items);
    setAnswers([]);
    clearInput();
  }

  if (!item) {
    const missed = round.filter((_, i) => !answers[i]);
    return (
      <section className="card p-6 sm:p-9" aria-labelledby="revision-result">
        <p className="eyebrow">Bilan de la série</p>
        <h2 id="revision-result" ref={titleRef} tabIndex={-1} className="mt-3 font-display text-3xl">{answers.length - missed.length} / {round.length} réponses justes</h2>
        {missed.length > 0 ? (
          <>
            <p className="mt-4 text-ink-700">Reprends ces questions après avoir relu leur explication.</p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-ink-800">{missed.map((q) => <li key={q.id}>{q.skill}</li>)}</ul>
          </>
        ) : <p className="mt-4 text-ink-700">Tu as résolu toutes les questions de cette série.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {missed.length > 0 && <button className="btn-primary" onClick={() => restart(missed)}><RotateCcw size={15} /> Reprendre mes erreurs</button>}
          <button className="btn-secondary" onClick={() => restart(allQuestions)}>Refaire la série complète</button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Entraînement corrigé" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-600">
        <span>Question {position + 1} sur {round.length}</span>
        <span>{level === 'premiere' ? 'Première' : 'Terminale'} STL</span>
      </div>
      <article className="card overflow-hidden">
        <header className="paper-grid border-b border-surface-line p-5 sm:p-8">
          <h2 ref={titleRef} tabIndex={-1} className="font-display text-3xl tracking-tight sm:text-4xl">{item.skill}</h2>
          <p className="mt-4 text-base leading-7 text-ink-800">{item.context}</p>
          {item.table && (
            <div className="mt-4 overflow-x-auto rounded-lg border border-surface-line">
              <table className="w-full border-collapse bg-white text-left text-sm">
                <caption className="sr-only">Données de l’exercice</caption>
                <thead className="bg-paper-200"><tr>{item.table.headers.map((cell) => <th key={cell} scope="col" className="px-2.5 py-2">{cell}</th>)}</tr></thead>
                <tbody>{item.table.rows.map(([heading, ...cells]) => (
                  <tr key={heading} className="border-t border-surface-line"><th scope="row" className="px-2.5 py-2">{heading}</th>
                    {cells.map((cell, index) => <td key={index} className="px-2.5 py-2 tabular-nums">{cell}</td>)}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </header>
        <div className="p-5 sm:p-8">
          <form onSubmit={check}>
            <fieldset disabled={feedback !== null}>
              <legend className="mb-4 text-lg font-semibold leading-snug">{item.question}</legend>
              {item.choices ? (
                <div className="grid gap-2">{item.choices.map((option, i) => (
                  <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm leading-6 ${choice === i ? 'border-biogy-600 bg-biogy-50' : 'border-surface-line'}`}>
                    <input type="radio" name="answer" checked={choice === i} onChange={() => { setChoice(i); setError(''); }} className="mt-1.5 shrink-0 accent-biogy-600" />
                    {option}
                  </label>
                ))}</div>
              ) : (
                <label className="block text-sm font-medium">Ta réponse en {item.unit}
                  <input type="text" inputMode="decimal" autoComplete="off" className="input mt-2 max-w-48" value={number} aria-invalid={Boolean(error)} aria-describedby={error ? 'revision-input-error' : undefined} onChange={(e) => { setNumber(e.target.value); setError(''); }} />
                </label>
              )}
            </fieldset>
            {error && <p id="revision-input-error" role="alert" className="mt-3 text-sm text-accent-800">{error}</p>}
            {feedback === null && <button type="submit" className="btn-primary mt-5">Vérifier ma réponse</button>}
          </form>
          {feedback !== null && (
            <>
              <div role="status" className={`mt-5 rounded-xl border-l-4 p-4 ${feedback ? 'border-biogy-600 bg-biogy-50' : 'border-accent-500 bg-accent-50'}`}>
                <p className="flex items-center gap-2 font-semibold">{feedback ? <><CheckCircle2 size={17} /> Réponse juste</> : 'À reprendre'}</p>
                {!feedback && item.choices && <p className="mt-2 leading-6 text-ink-800">{item.hints[choice]}</p>}
                <p className="mt-2 leading-6 text-ink-800">{item.explanation}</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button type="button" className="btn-primary" onClick={next}>{position + 1 === round.length ? 'Voir mon bilan' : 'Question suivante'} <ArrowRight size={16} /></button>
                <Link to={`/apprendre/${level}/${item.course}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-biogy-700 underline underline-offset-4"><BookOpen size={16} /> Relire le cours <span className="sr-only">(nouvel onglet)</span></Link>
              </div>
            </>
          )}
        </div>
      </article>
    </section>
  );
}
