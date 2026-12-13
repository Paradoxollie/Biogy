import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, RotateCcw } from 'lucide-react';
import { workshopAttempt } from '../data/workshopAttempt';
import { seriesUpdate } from '../data/sessionUpdate';
import { isCorrectWorkshopAnswer, workshops } from '../data/workshops';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import SyncStatus from './SyncStatus';
import { useProgress } from '../context/ProgressContext';
import { newAttempt } from '../services/progress';
import { useAuth } from '../context/AuthContext';
import NotFoundPage from './NotFoundPage';
import { FibreScale, PlotAnswer } from './WorkshopDiagrams';
import TableViewport from './ui/TableViewport';
import PlantObservation from './PlantObservation';

const format = (value) => typeof value === 'number' ? value.toLocaleString('fr-FR') : value;

function DataTable({ document }) {
  return (
    <TableViewport label={document.title} alternative={{ headings: document.columns, rows: document.rows, format }}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{document.title}</caption>
        <thead className="bg-paper-200">
          <tr>{document.columns.map((column) => <th scope="col" key={column} className="px-3 py-3 align-bottom font-semibold">{column}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-surface-line">
          {document.rows.map(([first, ...values]) => (
            <tr key={first}>
              <th scope="row" className="px-3 py-3 font-medium">{format(first)}</th>
              {values.map((value, i) => <td key={i} className="px-3 py-3 font-mono">{format(value)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </TableViewport>
  );
}

function DataChart({ document }) {
  const { rows, chart } = document;
  const x = (n) => 51 + 327 * (n - rows[0][0]) / (rows[rows.length - 1][0] - rows[0][0]);
  const y = (n) => 162 - 123 * (n - chart.ticks[0]) / (chart.ticks[chart.ticks.length - 1] - chart.ticks[0]);
  return (
    <svg viewBox="0 0 404 216" role="img" aria-label={`${document.title}. Les valeurs exactes sont accessibles dans le tableau sous la courbe.`} className="block h-auto w-full text-ink-700">
      <text x="12" y="20" fill="currentColor" fontSize="13">{chart.y}</text>
      {chart.ticks.map((tick) => (
        <g key={tick}>
          <line x1="51" x2="378" y1={y(tick)} y2={y(tick)} stroke="rgb(var(--ink-200))" />
          <text x="43" y={y(tick) + 4} textAnchor="end" fill="currentColor" fontSize="12">{format(tick)}</text>
        </g>
      ))}
      <path d="M51 39V162H378" fill="none" stroke="currentColor" />
      <polyline points={rows.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="none" stroke="rgb(var(--biogy-700))" strokeWidth="2.5" />
      {rows.map(([a, b]) => (
        <g key={a}>
          <circle cx={x(a)} cy={y(b)} r="3.7" fill="rgb(var(--paper-50))" stroke="rgb(var(--biogy-700))" strokeWidth="2" />
          <text x={x(a)} y="181" textAnchor="middle" fill="currentColor" fontSize="12">{format(a)}</text>
        </g>
      ))}
      <text x="215" y="206" fill="currentColor" textAnchor="middle" fontSize="13">{chart.x}</text>
    </svg>
  );
}

function WorkshopDocument({ workshop }) {
  const doc = workshop.document;
  return (
    <section aria-labelledby="document-title" className="card h-fit min-w-0 overflow-hidden">
      <div className="border-b border-surface-line bg-paper-50 px-5 py-5 sm:px-7">
        <p className="eyebrow">Données de l’exercice</p>
        <h2 id="document-title" className="mt-2 font-display text-2xl">{doc.title}</h2>
      </div>
      <div className="px-3 py-5 sm:px-6">
        {doc.scale && <div className="mb-4"><FibreScale scale={doc.scale} /></div>}
        {doc.chart ? (
          <>
            <DataChart document={doc} />
            <details className="mt-3 border-t border-surface-line">
              <summary className="cursor-pointer rounded-frame px-2 py-3 text-sm font-semibold">Lire les valeurs en tableau</summary>
              <DataTable document={doc} />
            </details>
          </>
        ) : <DataTable document={doc} />}
      </div>
    </section>
  );
}

function Workshop({ workshop, storageKey }) {
  const level = useLocation().state?.labLevel;
  const workshopList = '/laboratoire' + (['premiere', 'terminale'].includes(level) ? '?niveau=' + level : '') + '#atelier-' + workshop.id;
  const { records, track } = useProgress();
  const record = records['workshop:' + workshop.id];
  const [attempt, setAttempt] = useState(() => workshopAttempt(workshop, readStorage(storageKey), record, newAttempt));
  const [storageAvailable, setStorageAvailable] = useState(true);
  const heading = useRef(null);
  const moved = useRef(false);
  const { entries, index } = attempt;
  const question = workshop.questions[index];
  const current = entries[index];
  const resolved = current?.status === 'correct' || current?.status === 'reviewed';
  const canCheck = question?.plot ? /^\d+\|\d+$/.test(current.value) : Boolean(current?.value.trim());
  const correctCount = entries.filter(entry => entry.status === 'correct').length;
  const reviewedCount = entries.filter(entry => entry.status === 'reviewed').length;
  const levelWorkshops = workshops.filter(item => item.level === workshop.level);
  const nextWorkshop = levelWorkshops[levelWorkshops.indexOf(workshop) + 1];
  const answers = entries.slice(0, correctCount + reviewedCount).map((entry, i) => {
    if (entry.status === 'reviewed') return null;
    return workshop.questions[i].plot ? entry.value : Number(entry.value.trim().replace(',', '.'));
  });
  const updated = seriesUpdate(record, {
    attempt: attempt.id, round: attempt.after, answers,
    mistakes: entries.flatMap((entry, i) => entry.status === 'reviewed' ? [i] : []),
  });

  useEffect(() => {
    setStorageAvailable(writeStorage(storageKey, { entries, id: attempt.id, after: attempt.after }));
  }, [storageKey, entries, attempt.id, attempt.after]);

  useEffect(() => {
    if (moved.current) {
      heading.current?.focus();
      moved.current = false;
    }
  }, [index]);

  function updateEntry(update) {
    if (update.status === 'correct' || update.status === 'reviewed') {
      const answers = entries.slice(0, index + 1).map((entry, i) => {
        const status = i === index ? update.status : entry.status;
        if (status === 'reviewed') return null;
        return workshop.questions[i].plot ? entry.value : Number(entry.value.trim().replace(',', '.'));
      });
      track({ key: 'workshop:' + workshop.id, attempt: attempt.id, answers });
    }
    setAttempt(previous => ({
      ...previous,
      entries: previous.entries.map((entry, i) => i === previous.index ? { ...entry, ...update } : entry),
    }));
  }

  function moveTo(i) {
    moved.current = true;
    setAttempt(previous => ({ ...previous, index: i }));
  }

  function restart() {
    moved.current = true;
    setAttempt({ id: newAttempt(), after: record?.history?.at(-1)?.id, index: 0, entries: workshop.questions.map(() => ({ value: '', status: 'new' })) });
  }

  function check(event) {
    event.preventDefault();
    if (!canCheck || resolved) return;
    updateEntry({ status: isCorrectWorkshopAnswer(question, current.value) ? 'correct' : 'retry' });
  }

  return (
    <div className="page pb-16 pt-7 sm:pt-10">
      <Link to={workshopList} className="inline-flex items-center gap-2 text-sm font-medium text-ink-600 hover:text-ink-900"><ArrowLeft size={16} /> Laboratoire</Link>
      <header className="mt-7 max-w-3xl">
        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-600">
          <span className="pill-biogy">{workshop.level} STL</span>
          <span>{workshop.skill}</span>
          <span className="inline-flex items-center gap-1"><Clock3 size={15} />{workshop.duration}</span>
        </div>
        <h1 className="mt-4 font-display text-display-lg">{workshop.title}</h1>
        <p className="mt-4 leading-7 text-ink-700">{workshop.situation}</p>
      </header>

      <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
        <WorkshopDocument workshop={workshop} />
        <section className="card min-w-0 p-5 sm:p-7" aria-label="Entraînement">
          {updated ? <div>
            <h2 className="font-display text-2xl"><span role="status">Ton atelier a avancé dans une autre fenêtre</span></h2>
            <button type="button" className="btn-primary mt-4" onClick={() => {
              moved.current = true;
              setAttempt(workshopAttempt(workshop, null, record, newAttempt));
            }}>{updated === 'pending' ? 'Reprendre à la question ' + (record.pending.count + 1) : 'Retrouver mon bilan'}</button>
          </div> : question ? (
            <>
              <p className="eyebrow">Question {index + 1} sur {entries.length}</p>
              <h2 id="workshop-prompt" ref={heading} tabIndex={-1} className="mt-3 scroll-mt-24 font-display text-2xl leading-tight">{question.prompt}</h2>
              <form className="mt-5" onSubmit={check}>
                {question.plot ? <PlotAnswer plot={question.plot} value={current.value} disabled={resolved} onChange={value => updateEntry({ value })} /> : question.options ? (
                  <fieldset disabled={resolved} aria-labelledby="workshop-prompt" className="grid gap-2">
                    {question.options.map((option, i) => (
                      <label key={option} className={`flex items-start gap-3 rounded-frame border p-3 text-sm leading-6 ${current.value === String(i) ? 'border-biogy-700 bg-biogy-50' : 'border-surface-line'}`}>
                        <input type="radio" name={`answer-${index}`} value={i} className="mt-1.5 shrink-0" checked={current.value === String(i)} onChange={event => updateEntry({ value: event.target.value })} />
                        {option}
                      </label>
                    ))}
                  </fieldset>
                ) : (
                  <label className="block text-sm font-medium">
                    Réponse en {question.unit}
                    <input type="text" inputMode="decimal" autoComplete="off" disabled={resolved} value={current.value} onChange={event => updateEntry({ value: event.target.value })} className="mt-2 block w-full max-w-72 rounded-frame border border-ink-300 bg-paper-50 px-4 py-3 font-mono text-lg" />
                  </label>
                )}
                {!resolved && <button className="btn-primary mt-4" disabled={!canCheck}>Vérifier ma réponse</button>}
              </form>

              <div aria-live="polite">
                {current.status !== 'new' && (
                  <div className={`mt-5 rounded-frame border-l-[3px] p-4 text-sm leading-6 ${current.status === 'retry' ? 'border-accent-500 bg-accent-50' : 'border-biogy-600 bg-biogy-50'}`}>
                    <p className="font-semibold">{current.status === 'retry' ? 'Encore un essai' : current.status === 'correct' ? 'Réponse correcte' : 'Correction consultée'}</p>
                    <p className="mt-1">{current.status === 'retry' ? question.hint : question.explanation}</p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {index > 0 && <button type="button" className="btn-secondary" onClick={() => moveTo(index - 1)}><ArrowLeft size={15} /> Précédente</button>}
                {current.status === 'retry' && <button type="button" className="btn-secondary" onClick={() => updateEntry({ status: 'reviewed' })}>Voir la correction</button>}
                {resolved && <button type="button" className="btn-primary" onClick={() => moveTo(index + 1)}>{index + 1 === entries.length ? 'Voir mon bilan' : 'Question suivante'} <ArrowRight size={15} /></button>}
              </div>
            </>
          ) : (
            <>
              <p className="eyebrow">Bilan de l’atelier</p>
              <h2 ref={heading} tabIndex={-1} className="mt-3 scroll-mt-24 font-display text-3xl">Entraînement terminé</h2>
              <p className="mt-4 flex items-center gap-2 text-sm font-semibold"><CheckCircle2 size={18} /> {correctCount} réponse{correctCount > 1 ? 's' : ''} trouvée{correctCount > 1 ? 's' : ''} sur {entries.length}</p>
              {reviewedCount > 0 && <p className="mt-2 text-sm text-ink-600">{reviewedCount} correction{reviewedCount > 1 ? 's consultées' : ' consultée'} après un essai.</p>}
              {record?.attempts > 1 && <p className="mt-2 text-sm text-ink-700">
                Premier essai {record.first}/{entries.length} · Meilleur {record.best}/{entries.length} · {record.attempts} essais
              </p>}
              {reviewedCount > 0 && <button className="study-tool mt-3" onClick={() => moveTo(entries.findIndex(entry => entry.status === 'reviewed'))}>
                Revoir la première correction <ArrowRight size={15} />
              </button>}
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="btn-secondary" onClick={() => moveTo(0)}>Relire les questions</button>
                <button className="btn-secondary" onClick={restart}><RotateCcw size={15} />Recommencer</button>
              </div>
              <Link to={nextWorkshop ? `/laboratoire/entrainement/${nextWorkshop.id}` : workshopList} className="btn-primary mt-4">{nextWorkshop ? 'Atelier suivant' : 'Retrouver les ateliers'} <ArrowRight size={16} /></Link>
            </>
          )}
          <div className="mt-4"><SyncStatus /></div>
          {!storageAvailable && <p className="mt-4 text-sm text-ink-600">Ton navigateur ne peut pas enregistrer tes réponses. Tu peux terminer l’atelier sur cette page.</p>}
        </section>
      </div>
      {workshop.id === 'barre-echelle' && <PlantObservation />}
      <Link to={workshop.course.path} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-biogy-700 hover:underline"><BookOpen size={17} />Revoir le cours · {workshop.course.title}</Link>
    </div>
  );
}

export default function WorkshopPage() {
  const { userInfo } = useAuth();
  const { workshopId } = useParams();
  const { ready } = useProgress();
  const workshop = workshops.find(item => item.id === workshopId);
  const storageKey = studentStorageKey(userInfo, `biogy:atelier:v1:${workshopId}`);
  if (!ready) return <p className="page py-12" role="status">Recherche du dernier exercice…</p>;
  return workshop ? <Workshop key={storageKey || workshopId} workshop={workshop} storageKey={storageKey} /> : <NotFoundPage />;
}
