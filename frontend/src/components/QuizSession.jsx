import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, CheckCircle2, RefreshCw, RotateCcw, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress, useTrack } from '../context/ProgressContext';
import { newAttempt } from '../services/progress';
import { readDecimal } from '../data/revisionQuestions';
import { seriesUpdate } from '../data/sessionUpdate';
import { changedQuestion } from '../data/practicePlan';
import RichText from './lesson/RichText';
import TableViewport from './ui/TableViewport';
import QuizCorrection from './QuizCorrection';
import SyncStatus from './SyncStatus';
import './quiz.css';

const expected = item => item.choices ? (item.answer ?? item.correct) : item.expected;
const isCorrect = (item, value) => Math.abs(expected(item) - value) < 1e-9;

function choicesFor(item) {
  const order = item?.choices?.map((_, i) => i) || [];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function QuestionData({ item }) {
  return <>
    {item.context && <p className="mb-4 leading-7 text-ink-700"><RichText text={item.context} /></p>}
    {item.table && <TableViewport className="mb-5 rounded-card border border-surface-line"
      alternative={{ headings: item.table.headers, rows: item.table.rows }}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Données de l’exercice</caption>
        <thead className="bg-paper-200"><tr>{item.table.headers.map(cell => <th key={cell} scope="col" className="p-3">{cell}</th>)}</tr></thead>
        <tbody>{item.table.rows.map(([heading, ...cells]) => (
          <tr key={heading} className="border-t border-surface-line"><th scope="row" className="p-3">{heading}</th>
            {cells.map((cell, index) => <td key={index} className="p-3 tabular-nums">{cell}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </TableViewport>}
  </>;
}

export function Round({ items, progressKey, coursePath, level, initial, reviewOnly, refresh, mixed, daily }) {
  const track = useTrack();
  const delayed = mixed?.delayed;
  const [replay, setReplay] = useState(false);
  const [attempt, setAttempt] = useState(() => initial?.pending?.id || (daily && initial?.result?.id) || newAttempt());
  const [pastMistakes, setPastMistakes] = useState(() => (initial?.missed || []).filter(i => !initial.corrected?.includes(i)));
  const [practice, setPractice] = useState(() => Boolean(mixed || (reviewOnly && !initial?.pending && pastMistakes.length)));
  const [indices, setIndices] = useState(() => practice && !mixed ? pastMistakes : items.map((_, i) => i));
  const [answers, setAnswers] = useState(() => initial?.pending?.answers || (daily && initial?.result?.answers) || []);
  const [choice, setChoice] = useState(null);
  const [number, setNumber] = useState('');
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [round, setRound] = useState(() => initial?.history?.at(-1)?.id);
  const feedback = useRef(null);
  const top = useRef(null);
  const heading = useRef(null);
  const focusOnChange = useRef(false);
  const position = answers.length - Number(verified);
  const index = indices[position];
  const item = items[index];
  // Mélanger à chaque nouvelle série, même si sa première question reste la même.
  const orders = useMemo(() => ({ attempt, choices: items.map(choicesFor) }), [items, attempt]);
  const order = orders.choices[index];
  const missed = indices.slice(0, answers.length).filter((i, n) => !isCorrect(items[i], answers[n]));
  const relink = (question) => (question.coursePath || coursePath || `/apprendre/${level}/${question.course}`) +
    (question.studyPart ? '#partie-' + question.studyPart : '');
  useEffect(() => {
    if (!verified || !feedback.current) return;
    feedback.current.focus({ preventScroll: true });
    const { top: y, bottom } = feedback.current.getBoundingClientRect();
    if (bottom > window.innerHeight - 18 || y < 145) {
      feedback.current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [verified]);
  useEffect(() => {
    if (focusOnChange.current) {
      heading.current?.focus({ preventScroll: true });
      const target = top.current || heading.current;
      if (target && (target.getBoundingClientRect().top < 135 || target.getBoundingClientRect().top > 260)) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    focusOnChange.current = false;
  }, [position, attempt]);

  function check(event) {
    event.preventDefault();
    if (verified) return;
    const value = item.choices ? choice : readDecimal(number);
    if (value === null) {
      setError(item.choices ? 'Choisis une réponse pour la vérifier.' : 'Saisis un nombre, avec une virgule ou un point si nécessaire.');
      return;
    }
    const next = [...answers, value];
    setError('');
    setAnswers(next);
    setVerified(true);
    if (daily) {
      if (!replay) track({ key: progressKey, day: daily.day, attempt, answers: next });
      return;
    }
    if (practice) {
      if (mixed) {
        const origin = item.origin;
        track({ key: origin.key, round: origin.round, index: origin.index, value,
          ...(delayed && { recall: origin.recall }) });
      } else if (round) track({ key: progressKey, round, index, value });
      if (isCorrect(item, value)) setPastMistakes(old => old.filter(i => i !== index));
    } else {
      track({ key: progressKey, attempt, answers: next });
      if (next.length === items.length) {
        setRound(attempt);
        setPastMistakes(indices.filter((i, n) => !isCorrect(items[i], next[n])));
      }
    }
  }
  function next() {
    focusOnChange.current = true;
    setChoice(null);
    setNumber('');
    setVerified(false);
    setError('');
  }
  function restart(subset) {
    if (daily) setReplay(true);
    setPractice(Boolean(subset));
    setIndices(subset || items.map((_, i) => i));
    setAttempt(newAttempt());
    setAnswers([]);
    next();
  }

  if (mixed && indices.slice(answers.length).some(i => changedQuestion(mixed.records, items[i].origin))) {
    return <section className="quiz-paper quiz-panel">
      <h2 className="font-display text-2xl">Tes résultats ont changé</h2>
      <p className="my-4 leading-7">Une série a été reprise sur un autre écran. Actualise les questions pour poursuivre ta séance.</p>
      <button className="btn-primary" onClick={refresh}>Actualiser les questions</button>
    </section>;
  }
  const updated = !replay && seriesUpdate(initial, { attempt, round, answers, practice, indices, mistakes: missed });
  if (updated) return <section className="quiz-paper">
    <div className="quiz-panel">
      <h2 className="font-display text-2xl"><span role="status">Ta série a avancé dans une autre fenêtre</span></h2>
      <p className="my-3 leading-7 text-ink-700">{updated === 'pending'
        ? `${initial.pending.count} réponse${initial.pending.count === 1 ? '' : 's'} sur ${initial.total} déjà enregistrée${initial.pending.count === 1 ? '' : 's'}. Reprends à la première question sans réponse.`
        : updated === 'corrected' ? 'Tu as déjà corrigé une de ces erreurs. Retrouve la liste actualisée dans ta progression.'
          : `Ta dernière série complète est enregistrée. Tu as obtenu ${initial.last}/${initial.total}.`}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={refresh}>{updated === 'pending'
          ? 'Reprendre à la question ' + (initial.pending.count + 1) : daily ? 'Voir mon bilan' : 'Nouvelle série'}</button>
        <Link className="btn-secondary" to="/progression">Ma progression</Link>
      </div>
    </div>
  </section>;

  if (!item) {
    const score = answers.length - missed.length;
    return <section className="quiz-paper" aria-labelledby="revision-result">
      <div className="quiz-panel">
        <p className="eyebrow">{daily ? replay ? 'Entraînement libre' : 'Défi terminé' : delayed ? 'Révision différée' : practice ? 'Reprise des erreurs' : 'Bilan de la série'}</p>
        <h2 id="revision-result" ref={heading} tabIndex={-1} className="mt-4 scroll-mt-44 font-display text-display-md">{score} / {indices.length} {score === 1 ? 'réponse juste' : 'réponses justes'}</h2>
        {daily && <p className="daily-finish">{replay ? 'Ton premier score du jour reste inchangé.' : 'Demain, trois nouvelles questions t’attendent. Ton score du jour reste séparé des quiz de cours.'}</p>}
        <p className="mt-2 leading-7 text-ink-700">{delayed
          ? missed.length ? 'Relis les explications. Les questions manquées te seront proposées à nouveau dans deux jours.'
            : 'Tu as retrouvé chaque réponse plusieurs jours après la correction. Essaie maintenant de justifier tes choix sans aide.'
          : missed.length
          ? 'Relis les explications, puis reprends seulement les questions qui t’ont posé problème.'
          : mixed ? 'Tu as retrouvé les bonnes réponses. Reprends ces notions un autre jour pour vérifier que tu les as retenues.'
            : practice ? 'Tu as corrigé toutes ces erreurs. Essaie la série complète un peu plus tard.' : 'Toutes tes réponses sont justes. Essaie maintenant d’expliquer la méthode sans tes notes.'}</p>
        {practice && !daily && <p className="mt-2 text-sm text-ink-600">{delayed ? 'Ces réponses apparaissent à part dans ta progression.' : 'Les corrections apparaissent dans ta progression.'} Ton score sur la série complète reste inchangé.</p>}
        {practice && !daily && !delayed && score > 0 && <p className="mt-2 text-sm leading-6 text-biogy-800">Dans deux jours, tu retrouveras les questions corrigées dans « Ma progression » pour vérifier ce que tu as retenu.</p>}
        {(daily ? indices : missed).map(i => <details key={i} className="mt-4 border-t border-surface-line pt-4">
          <summary className="cursor-pointer font-semibold leading-6">
            {daily && <span className={missed.includes(i) ? 'text-accent-800' : 'text-biogy-800'}>{missed.includes(i) ? 'À reprendre' : 'Juste'} · </span>}
            <RichText text={items[i].skill || items[i].question} />
          </summary>
          <div className="mt-3"><QuestionData item={items[i]} /></div>
          {items[i].skill && <p className="mb-2"><RichText text={items[i].question} /></p>}
          <QuizCorrection item={items[i]} value={answers[indices.indexOf(i)]} correct={!missed.includes(i)} label="Ta réponse" />
          <Link to={relink(items[i])} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-biogy-800 underline"><BookOpen size={15} /> Relire le cours</Link>
        </details>)}
        <div className="mt-6 flex flex-wrap gap-3">
          {!delayed && missed.length > 0 && <button className="btn-primary" onClick={() => restart(missed)}><RotateCcw size={15} />Reprendre mes erreurs</button>}
          {!mixed && <button className="btn-secondary" onClick={() => restart()}>{daily ? 'Refaire pour m’entraîner' : 'Refaire la série complète'}</button>}
          {mixed && mixed.remaining > (delayed ? 0 : missed.length) && <button className="btn-secondary" onClick={refresh}>Continuer l’entraînement ({mixed.remaining} à revoir)</button>}
          <Link to="/progression" className="btn-ghost">Ma progression <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>;
  }
  const correct = verified && isCorrect(item, answers[position]);
  return <section aria-label="Entraînement corrigé" className="quiz-paper">
    <div className="quiz-top scroll-mt-36" ref={top}>
      <p className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        <span>{delayed ? 'Révision' : practice ? 'Reprise' : 'Question'} {position + 1} sur {indices.length}</span>
        <span className="text-biogy-800">{answers.length - missed.length} {answers.length - missed.length === 1 ? 'réussite' : 'réussites'}</span>
      </p>
      <ol className="quiz-steps">{indices.map((i, n) => {
        const status = n >= answers.length ? (n === position ? 'current' : 'empty') : isCorrect(items[i], answers[n]) ? 'right' : 'wrong';
        return <li key={i} data-state={status}><span className="sr-only">{n + 1} · {({ current: 'en cours', empty: 'à faire', right: 'juste', wrong: 'à reprendre' })[status]}</span></li>;
      })}</ol>
    </div>
    <div className="quiz-panel">
      {!daily && !practice && position === 0 && !verified && pastMistakes.length > 0 && <button type="button" className="mb-4 flex min-h-10 items-center gap-2 text-left text-sm font-semibold text-biogy-800 underline underline-offset-4" onClick={() => restart(pastMistakes)}>
        <RefreshCw size={15} />Revoir mes erreurs de la dernière série ({pastMistakes.length})
      </button>}
      {mixed && <p className="mb-3 text-sm font-medium text-biogy-800">
        {item.origin.title} · Question {item.origin.index + 1}
      </p>}
      {daily && <p className="mb-2 text-sm font-medium text-biogy-800">{item.topic}{replay ? ' · Entraînement libre' : ''}</p>}
      {practice && !mixed && !daily && <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-600">
        <p>Question {index + 1} de la série initiale · score conservé</p>
        <button type="button" className="min-h-10 font-semibold text-biogy-800 underline" onClick={() => restart()}>Refaire toute la série</button>
      </div>}
      {item.skill && <p className="mb-3 text-sm font-semibold text-biogy-800">{item.skill}</p>}
      <QuestionData item={item} />
      <form onSubmit={check}>
        <fieldset disabled={verified} className="min-w-0">
          <legend className="w-full">
            <span ref={heading} tabIndex={-1} className="block scroll-mt-44 text-balance font-display text-[1.55rem] font-medium leading-tight text-ink-900 sm:text-[1.85rem]"><RichText text={item.question} /></span>
          </legend>
          {item.choices ? <div className="mt-5 grid gap-2.5">
            {order.map((i, n) => {
              const right = verified && expected(item) === i;
              const wrong = verified && choice === i && !right;
              return <label key={i} className="quiz-option" data-state={right ? 'right' : wrong ? 'wrong' : choice === i ? 'selected' : 'idle'}>
                <input type="radio" name="answer" className="sr-only" checked={choice === i} onChange={() => { setChoice(i); setError(''); }} />
                <span aria-hidden="true" className="quiz-letter">{right ? <Check size={18} /> : wrong ? <X size={18} /> : String.fromCharCode(65 + n)}</span>
                <span><RichText text={item.choices[i]} /></span>
              </label>;
            })}
          </div> : <label className="mt-5 block text-sm font-medium">Ta réponse en {item.unit}
            <input type="text" inputMode="decimal" autoComplete="off" className="input mt-2 max-w-48" value={number} aria-invalid={Boolean(error)} aria-describedby={error ? 'revision-input-error' : undefined} onChange={event => { setNumber(event.target.value); setError(''); }} />
          </label>}
        </fieldset>
        {error && <p id="revision-input-error" role="alert" className="mt-3 text-sm text-accent-800">{error}</p>}
        {!verified && <button type="submit" className="btn-primary mt-5">Vérifier ma réponse <ArrowRight size={16} /></button>}
      </form>
      {verified && <div ref={feedback} tabIndex={-1} className="scroll-my-6 scroll-mt-40 outline-none">
        <div role="status" className={`quiz-feedback mt-5 rounded-card border-l-4 p-4 ${correct ? 'border-biogy-600 bg-biogy-50' : 'border-accent-500 bg-accent-50'}`}>
          <p className="flex items-center gap-2 font-semibold">{correct ? <><CheckCircle2 size={17} />Réponse juste</> : 'À reprendre'}</p>
          <QuizCorrection item={item} value={answers[position]} correct={correct} />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1">
          <button type="button" className="btn-primary" onClick={next}>{position + 1 === indices.length ? 'Voir mon bilan' : 'Question suivante'} <ArrowRight size={16} /></button>
          <Link to={relink(item)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-biogy-700 underline underline-offset-4"><BookOpen size={16} />{item.studyPart ? 'Relire la partie ' + item.studyPart : 'Relire le cours'}<span className="sr-only">(nouvel onglet)</span></Link>
        </div>
      </div>}
    </div>
  </section>;
}

function QuizWorksheet({ questions }) {
  // Garder ensemble les dernières questions quand la série dépasse une page.
  const cut = Math.ceil(questions.length / 2);
  const groups = questions.length <= 10 && questions.every(q => q.choices && !q.table)
    ? [questions.slice(0, cut), questions.slice(cut)] : [questions];
  return groups.map((items, i) => (
    <ol key={i} start={i === 0 ? 1 : cut + 1} className={`quiz-worksheet hidden list-decimal pl-6 print:block ${i ? 'break-inside-avoid' : ''}`}>
      {items.map((item, index) => <li key={index} className="break-inside-avoid">
        <QuestionData item={item} /><strong><RichText text={item.question} /></strong>
        <div className="quiz-worksheet-choices">{item.choices?.map((choice, n) =>
          <p key={choice}><span>{String.fromCharCode(65 + n)}</span><RichText text={choice} /></p>
        ) || <p className="mt-4">…………………… {item.unit}</p>}</div>
        <div className="print-key">
          <p className="font-semibold"><RichText text={item.choices ? String.fromCharCode(65 + expected(item)) + ' · ' + item.choices[expected(item)] : String(item.expected).replace('.', ',') + ' ' + item.unit} /></p>
          <p><RichText text={item.explanation} /></p>
          {item.studyPart && <p className="text-sm italic">À relire · Partie {item.studyPart}</p>}
        </div>
      </li>)}
    </ol>
  ));
}

export default function QuizSession(props) {
  const { records, ready } = useProgress();
  const { userInfo } = useAuth();
  const { search } = useLocation();
  const [stamp, setStamp] = useState(0);
  const reviewOnly = new URLSearchParams(search).get('reprise') === '1';
  const initial = records[props.progressKey];
  return <div className="min-w-0">
    <div className="no-print">
      {!ready ? <p role="status">Recherche de ta dernière séance…</p>
        : <Round {...props} reviewOnly={reviewOnly && !stamp} refresh={() => setStamp(n => n + 1)}
          key={`${userInfo?._id || 'guest'}:${props.progressKey}:${reviewOnly}:${stamp}`} initial={initial?.total === props.items.length ? initial : null} />}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-600">
        <SyncStatus />
        {initial?.attempts > 0 && <span>Meilleur score · {initial.best}/{initial.total}</span>}
      </div>
    </div>
    <QuizWorksheet questions={props.items} />
  </div>;
}
