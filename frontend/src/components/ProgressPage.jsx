import React, { lazy, Suspense, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, CircleHelp, Printer, RefreshCw, Search, Target, ClipboardCheck, Sun, NotepadText, Layers, ListChecks, BookMarked, FileChartColumn, NotebookPen, ChartNoAxesCombined } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { percentageText } from '../data/percentage';
import { useClassUpdates, useProgress } from '../context/ProgressContext';
import { dateLabel, progressSummary, nextStudyStep, searchRecords, studyAction, taskProgress } from '../data/progressSummary';
import { practicePlan, recallCounts, recallPlan } from '../data/practicePlan';
import AssignedWork from './AssignedWork';
import JoinClass from './JoinClass';
import SharedDevice from './SharedDevice';
import QuestionReport from './QuestionReport';
import QuizBreakdown from './QuizBreakdown';
import SyncStatus from './SyncStatus';
import DailyLink, { DailyResults } from './DailyLink';
import './topic-colors.css';
import './progress.css';
import './progress-visuals.css';

const activityIcons = {
  course: [BookOpen, 'cobalt'], quiz: [CircleHelp, 'berry'], revision: [CircleHelp, 'berry'],
  daily: [Sun, 'umber'], workshop: [ChartNoAxesCombined, 'marine'], submission: [FileChartColumn, 'marine'],
  figure: [ChartNoAxesCombined, 'lagoon'], guide: [NotebookPen, 'orchard'], cards: [Layers, 'iris'],
  critique: [NotepadText, 'iris'], notebook: [BookMarked, 'orchard'], reading: [BookOpen, 'rust'],
  synthese: [NotebookPen, 'indigo'], bac: [NotepadText, 'marine'],
};
const filterColors = { retry: 'rust', pending: 'iris', courses: 'cobalt', quiz: 'berry', activities: 'orchard', daily: 'umber' };

const ProgressReport = lazy(() => import('./ProgressReport'));

export function LevelFilter({ level, onChange }) {
  return <div className="progress-level" role="group" aria-label="Niveau">
    {['', 'premiere', 'terminale'].map((value, i) => <button key={value} data-level={value} aria-pressed={value === level} onClick={() => onChange(value)}>
      {['Tous', 'Première', 'Terminale'][i]}
    </button>)}
  </div>;
}

function Result({ row }) {
  const [expanded, setExpanded] = useState(false);
  if (row.kind === 'daily' && row.days?.length) return <DailyResults row={row} />;
  if (!row.grade || row.kind === 'figure') return null;
  const recall = recallCounts([row]);
  return <details className="results-detail" onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary className="inline-flex cursor-pointer items-center gap-1 py-2 font-semibold text-biogy-800">
      <ChevronDown size={16} aria-hidden="true" />Détail des résultats
    </summary>
    <div className="mb-3 leading-6">
      <p>Premier essai <strong>{row.first}/{row.total}</strong> · Dernier <strong>{row.last}/{row.total}</strong> · Meilleur <strong>{row.best}/{row.total}</strong></p>
      {recall.tried > 0 && <p className="mt-2 text-biogy-800">Révision différée · <strong>{recall.passed}/{recall.tried}</strong> {recall.passed === 1 ? 'réponse retrouvée' : 'réponses retrouvées'} après au moins deux jours.</p>}
      {row.attempts > 1 && <figure className="scores-history">
        <figcaption className="mb-2 mt-4 font-medium">
          {row.attempts > 10 ? 'Les dix derniers essais complets' : 'Évolution des essais complets'}
        </figcaption>
        <ol>{row.history.map((round, i) => <li key={i}>
          <span>Essai {row.attempts - row.history.length + i + 1}</span>
          <time dateTime={round.at}>{dateLabel(round.at)}</time>
          <span aria-hidden="true"><i style={{ width: (100 * round.score / row.total) + '%' }} /></span>
          <b>{round.score}/{row.total}</b>
        </li>)}</ol>
      </figure>}
      {!!row.missed?.length && row.kind === 'workshop' &&
        <p>Correction consultée · {row.missed.map(i => i + 1).join(', ')}</p>}
      {!row.missed?.length && <p className="font-medium text-biogy-800">Série réussie sans erreur</p>}
      {expanded && row.kind !== 'workshop' && <QuizBreakdown row={row} />}
    </div>
  </details>;
}

const batch = 16;
export function ProgressDetails({ summary, username, group, scope, teacher = false, level = '' }) {
  const [filter, setFilter] = useState('all');
  const [report, setReport] = useState(false);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(batch);
  const listRef = useRef(null);
  const search = useRef(null);
  function showNext() {
    setLimit(current => current + batch);
    requestAnimationFrame(() => listRef.current?.children[limit]?.querySelector('a')?.focus());
  }
  const Heading = teacher ? 'h4' : 'h2';
  const { rows, retry, pending } = summary;
  const filters = [
    ['all', 'Tout', rows], ['retry', 'À revoir', retry], ['pending', 'En cours', pending],
    ['courses', 'Cours', rows.filter(x => x.kind === 'course')],
    ['quiz', 'Quiz', rows.filter(x => ['quiz', 'revision'].includes(x.kind))],
    ['activities', 'Activités et TP', rows.filter(x => !['quiz', 'revision', 'course', 'daily'].includes(x.kind))],
    ...(rows.some(row => row.kind === 'daily') ? [['daily', 'Défis', rows.filter(x => x.kind === 'daily')]] : []),
  ];
  const active = filters.find(([id]) => id === filter) || filters[0];
  const available = active[2];
  const entries = searchRecords(available, query);
  if (!rows.length && !teacher) return <section className="progress-start" aria-labelledby="start-progress">
    <div>
      <h2 className="font-display text-3xl leading-tight" id="start-progress">{level ? 'Commencer en ' + (level === 'premiere' ? 'Première' : 'Terminale') : 'Par où commencer ?'}</h2>
      <p className="mt-2 max-w-xl leading-7 text-ink-700">Choisis un cours ou lance un quiz. Tu retrouveras ici la suite de ton travail, tes résultats et les erreurs à reprendre.</p>
    </div>
    <div className="flex flex-wrap gap-3">
      <Link to={'/apprendre' + (level ? '/' + level : '')} className="btn-primary"><BookOpen size={16} />Choisir un cours</Link>
      <Link to={'/quiz' + (level ? '?niveau=' + level : '')} className="btn-secondary"><CircleHelp size={16} />Faire un quiz</Link>
    </div>
  </section>;
  return <section aria-label="Détail de la progression">
    <dl className="progress-metrics">
      <div data-topic="cobalt"><dt><BookOpen size={17} aria-hidden="true" />Cours consultés</dt><dd>{summary.courses}<span>{summary.reviewed} {summary.reviewed === 1 ? 'lu ou revu' : 'lus ou revus'}</span></dd></div>
      <div data-topic="berry"><dt><CircleHelp size={17} aria-hidden="true" />Quiz terminés</dt><dd>{summary.quizzes}<span>par série distincte</span></dd></div>
      <div data-topic="lagoon"><dt><Target size={17} aria-hidden="true" />Réponses justes</dt><dd>{percentageText(summary.score)}<span>{summary.possible > 0 ? summary.correct + ' sur ' + summary.possible + ' · derniers quiz' : 'derniers quiz complets'}</span></dd></div>
      <div data-topic="orchard"><dt><ClipboardCheck size={17} aria-hidden="true" />Activités terminées</dt><dd>{summary.done}<small> / {summary.activities}</small><span>parmi celles commencées</span></dd></div>
    </dl>
    <div className="progress-report-tools">
      <QuestionReport summary={summary} teacher={teacher} level={level} />
      {rows.length > 0 && <button className="study-tool" type="button" aria-haspopup="dialog" onClick={() => setReport(true)}>
        <Printer size={16} aria-hidden="true" />Bilan individuel
      </button>}
    </div>
    {report && rows.length > 0 && <Suspense fallback={<p role="status">Préparation du bilan…</p>}>
      <ProgressReport summary={summary} username={username} group={group}
        scope={scope || (level === 'premiere' ? 'Première' : level === 'terminale' ? 'Terminale' : '')} onClose={() => setReport(false)} />
    </Suspense>}
    <div className="progress-filters" role="group" aria-label="Filtrer le travail">
      {filters.map(([id, label, list]) => <button key={id} data-topic={filterColors[id]} onClick={() => { setFilter(id); setLimit(batch); }} aria-pressed={id === active[0]}>{label} <span>{list.length}</span></button>)}
    </div>
    {(rows.length > 8 || query) && <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1">
      <label className="relative min-w-0 flex-[1_1_18rem] sm:max-w-sm">
        <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
        <input type="search" aria-label="Rechercher dans les résultats" ref={search} value={query} className="input pl-10"
          placeholder="Chapitre, code ou activité" onChange={event => { setQuery(event.target.value); setLimit(batch); }} />
      </label>
      <span className="text-sm text-ink-700" role="status">{Math.min(limit, entries.length)} sur {entries.length} résultat{entries.length > 1 ? 's' : ''}</span>
      {query && <button className="study-tool" onClick={() => { setQuery(''); setLimit(batch); search.current?.focus(); }}>Effacer la recherche</button>}
    </div>}
    {!entries.length ? <div className="progress-empty">
      <Heading className="font-display text-2xl">{query ? 'Aucun résultat pour cette recherche dans la sélection.' : filter === 'retry' ? 'Aucune erreur à reprendre dans les derniers résultats.' : 'Aucun travail pour cette sélection.'}</Heading>
      {!teacher && !query && <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Link className="btn-primary" to="/apprendre"><BookOpen size={16} />Choisir un cours</Link>
        <Link className="btn-secondary" to="/quiz"><CircleHelp size={16} />Faire un quiz</Link>
      </div>}
    </div> : <ul ref={listRef}>
      {entries.slice(0, limit).map(row => {
        const { path, label } = teacher ? { path: row.teacherPath || row.path, label: row.kind === 'submission' ? 'Ouvrir la copie' : 'Ouvrir' } : studyAction(row);
        const newTab = teacher && row.kind !== 'submission';
        const destination = newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
        const [Icon, color] = activityIcons[row.kind] || [ListChecks, 'orchard'];
        return <li key={row.key} className="progress-row" data-topic={color}>
          <div>
            <p className="progress-category"><Icon size={16} aria-hidden="true" />{row.label}<span>· {row.levelLabel}</span></p>
            <Heading className="mt-1.5 font-display text-[1.35rem] font-medium leading-tight">
              <Link to={path} {...destination}>{row.title}{newTab && <span className="sr-only"> (nouvel onglet)</span>}</Link>
            </Heading>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className={row.retry ? 'font-semibold text-accent-800' : 'text-ink-700'}>{row.detail}</span>
              <time className="text-[13px] text-ink-500" dateTime={row.updatedAt}>{dateLabel(row.updatedAt)}</time>
            </p>
            <Result row={row} />
          </div>
          <Link to={path} {...destination} className="study-tool" aria-label={`${label} · ${row.title}${newTab ? ' (nouvel onglet)' : ''}`}>
            {label} <ChevronRight size={16} />
          </Link>
        </li>;
      })}
    </ul>}
    {entries.length > limit && <button className="btn-secondary mt-4" onClick={showNext}>
      <ChevronDown size={16} aria-hidden="true" />Afficher la suite · {entries.length - limit} {entries.length - limit === 1 ? 'résultat restant' : 'résultats restants'}
    </button>}
    <p className="mt-6 max-w-3xl text-sm leading-6 text-ink-600">
      Les lectures, les objectifs cochés, les cartes comprises, les séances du carnet et les parcours sont déclarés par l’élève.
      Une réponse rédigée indique qu’un texte a été saisi. Le taux de réussite porte sur le dernier essai complet de chaque quiz. Les reprises ciblées et les défis quotidiens sont comptés à part.
    </p>
  </section>;
}

export default function ProgressPage() {
  useClassUpdates();
  const { userInfo } = useAuth();
  const { hash } = useLocation();
  const { records, group, task, submissions, ready, sync } = useProgress();
  const [level, setLevel] = useState('');
  const summary = progressSummary({ records, submissions }, level);
  const assigned = taskProgress(task, records);
  const work = !level || level === assigned?.course.levelId ? assigned : null;
  const suggested = nextStudyStep(summary);
  const mix = practicePlan(summary, level);
  const recall = recallPlan(summary, level);
  const next = work && !work.finished ? null :
    mix.topics > 1 && !suggested?.pending && ['quiz', 'revision'].includes(suggested?.kind) && suggested.retry ?
      { path: mix.path, title: 'Reprendre mes erreurs', label: 'M’entraîner',
        hint: mix.queue.length + ' questions tirées de tes derniers quiz' } : suggested;
  return <div className="page progress-page">
    <div className="progress-heading">
      <div>
        <p className="eyebrow">{userInfo ? [userInfo.username, group].filter(Boolean).join(' · ') : 'Sans compte'}</p>
        <h1 className="mt-3 font-display text-display-lg">Ma progression</h1>
        <div className="mt-2 flex items-center gap-3"><SyncStatus />{userInfo && <button className="study-tool" onClick={sync}><RefreshCw size={14} />Actualiser</button>}</div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link className="btn-secondary" to="/formules"><Layers size={17}/> Mes formules</Link>
        {level !== 'premiere' && <Link className="btn-secondary" to="/bac/synthese"><NotebookPen size={17}/> Synthèse du bac</Link>}
        <LevelFilter level={level} onChange={setLevel} />
      </div>
    </div>
    {!userInfo && <p className="mt-4 rounded-card bg-biogy-50 p-4 text-sm leading-6 text-ink-700">
      Ton travail de visiteur reste sur cet appareil. Pour que ton enseignante voie tes prochaines séances,
      {' '}<Link to="/register" state={{ from: '/progression' }} className="font-semibold text-biogy-800 underline">crée un compte gratuit avec un pseudo</Link>.
    </p>}
    {!ready ? <p className="mt-8" role="status">Chargement de ta progression…</p> : <>
      {userInfo && userInfo.role !== 'admin' && <JoinClass key={userInfo._id + hash} token={userInfo.token} />}
      {work && <AssignedWork work={work} />}
      {recall.count > 0 && <Link to={recall.path} className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-biogy-300 bg-biogy-50 px-5 py-4 text-biogy-900 hover:bg-biogy-100">
        <span><span className="block font-semibold">Qu’ai-je retenu ?</span>
          <span className="mt-1 block text-sm">{recall.count === 1 ? 'Une question corrigée' : recall.count + ' questions corrigées'} il y a au moins deux jours.</span></span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold">Vérifier sans mes notes <ArrowRight size={16} /></span>
      </Link>}
      {next && <Link className="study-resume" to={next.path}>
        <span><span className="mb-2 block text-sm font-medium">{[next.levelLabel, next.hint].filter(Boolean).join(' · ')}</span>
          <span className="font-display text-[1.65rem] font-medium leading-tight">{next.title}</span></span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold">{next.label} <ArrowRight size={18} /></span>
      </Link>}
      {next?.kind !== 'daily' && <DailyLink level={level} expanded />}
      {(!work || summary.rows.length > 0) && <ProgressDetails summary={summary} username={userInfo?.username} group={group} key={level} level={level} />}
    </>}
    <nav className="mt-6 flex flex-wrap gap-3" aria-label="Accès à mon travail">
      <Link to="/apprendre?favoris=1" className="btn-secondary">Mes favoris</Link>
      {userInfo && <Link to="/mes-copies" className="btn-secondary"><Check size={16} />Mes TP envoyés</Link>}
      <Link to="/revisions" className="btn-secondary">Révisions</Link>
    </nav>
    <SharedDevice key={userInfo?._id || 'guest'} />
  </div>;
}
