import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, Download, KeyRound, ListChecks, QrCode, RefreshCw, Search, SlidersHorizontal, UsersRound } from 'lucide-react';
import { apiRequest } from '../services/request';
import { classSnapshot } from '../services/classSnapshot';
import { courseIndex, normalizeSearch } from '../data/courseIndex';
import { dateLabel, progressSummary, difficultQuizzes, classSummary, taskProgress } from '../data/progressSummary';
import { chapterSummaries, visibleChapters, chapterExport } from '../data/classChapters';
import { recallCounts } from '../data/practicePlan';
import ChapterRoster from './ChapterRoster';
import RecentWork from './RecentWork';
import QuizBreakdown from './QuizBreakdown';
import QuestionReport from './QuestionReport';
import ClassGroups from './ClassGroups';
import { ClassTasks, StudentTaskDetail, TaskEditor, TaskSummary } from './ClassTask';
import AccountAction from './AccountAction';
import { LevelFilter, ProgressDetails } from './ProgressPage';

const courses = courseIndex.filter(item => item.content);
const ClassInvitations = lazy(() => import('./ClassInvitations'));
function matchesProgress(summary, state, work) {
  if (state === 'task-done') return work?.finished;
  if (state === 'task-todo') return work && !work.finished;
  if (state === 'inactive') return !summary.rows.length;
  if (state === 'pending') return summary.pending.some(row => ['quiz', 'revision'].includes(row.kind));
  if (state === 'completed') return summary.quizzes > 0;
  if (state === 'retry') return summary.retry.length > 0;
  if (state === 'quiz-retry') return summary.retry.some(r => r.kind === 'quiz');
  if (state === 'recall') return recallCounts(summary.rows).retry > 0;
  if (state === 'written') return summary.rows.some(r => r.kind === 'guide' && r.marked?.length);
  if (state === 'reading') return summary.rows.some(r => r.kind === 'reading' && r.marked?.length);
  if (state === 'read') return summary.reviewed > 0;
  if (state === 'tp') return summary.rows.some(row => row.kind === 'submission');
  if (state === 'project') return summary.rows.some(row => row.kind === 'notebook' && row.marked?.length);
  return true;
}

function exportRows(students, selected) {
  const values = [['Pseudo', 'Groupe', 'Niveau', 'Type', 'Titre', 'Avancement', 'Premier', 'Dernier', 'Meilleur', 'Sur', 'Essais', 'Dernier travail (UTC)', 'Erreurs au premier essai', 'Erreurs au dernier essai', 'Corrigées en reprise',
    'Questions vérifiées après 48 h', 'Réponses retrouvées après 48 h', 'Nouvelles erreurs après 48 h',
    'Chapitre demandé', 'Étapes faites', 'Étapes restantes', 'Date souhaitée']];
  for (const { username, group, summary, work } of students) {
    const start = values.length;
    if (!summary.rows.length) values.push([username, group, selected?.levelTitle, '', selected?.title, 'Aucune activité']);
    for (const row of summary.rows) {
      const recall = recallCounts([row]);
      values.push([username, group, row.levelLabel, row.label, row.title, row.detail,
        row.first, row.last, row.best, row.grade ? row.total : null, row.attempts, row.updatedAt, row.firstMissed?.map(i => i + 1).join(', '),
        row.missed?.map(i => i + 1).join(', '), row.corrected?.map(i => i + 1).join(', '),
        ...(row.recall ? [recall.tried, recall.passed, recall.retry] : [])]);
    }
    if (work) for (let i = start; i < values.length; i++) {
      values[i].length = values[0].length - 4;
      values[i].push(work.course.title, work.count + '/' + work.steps.length, work.remaining.join(', '), work.due);
    }
  }
  downloadCsv(values, 'suivi');
}

function downloadCsv(values, label) {
  const cell = value => '"' + String(value ?? '').replace(/^(\s*[=+@-])/, "'$1").replaceAll('"', '""') + '"';
  const csv = values.map(line => values[0].map((_, i) => cell(line[i])).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `biogy-${label}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ClassOverview({ students, lesson }) {
  const stats = classSummary(students);
  if (!stats.count) return null;
  const recall = recallCounts(students.flatMap(student => student.summary.rows));
  const measures = [
    ['Ont travaillé', stats.active],
    ['Ont tenté un quiz', stats.started],
    ['Ont fini un quiz', stats.completed],
  ];
  return <section className="class-overview" aria-label="Participation dans la sélection">
    <div>
      <h3 className="font-display text-[1.4rem] leading-tight">{lesson ? lesson.title : 'Participation'}</h3>
      <p className="mt-1 text-sm leading-6 text-ink-700" role="status">{stats.count} élève{stats.count > 1 ? 's' : ''} · {stats.notStarted} sans activité enregistrée</p>
    </div>
    <dl>{measures.map(([title, number]) => <div key={title}>
      <dt>{title}</dt><dd><span aria-hidden="true"><i style={{ width: (100 * number / stats.count) + '%' }} /></span>
        <span>{number}/{stats.count}</span></dd>
    </div>)}</dl>
    {stats.repeats > 0 && <p className="class-change">
      Sur {stats.repeats === 1 ? 'la série refaite' : `les ${stats.repeats} séries refaites`}, le taux de réussite passe de <b>{stats.firstRate} %</b> au premier essai à <b>{stats.lastRate} %</b> au dernier essai complet.
    </p>}
    {recall.tried > 0 && <p className="class-change">
      Révision différée · <b>{recall.passed}/{recall.tried}</b> {recall.passed === 1 ? 'réponse retrouvée' : 'réponses retrouvées'} au moins 48 h après une correction. Chaque question vérifiée compte une fois par élève, au dernier passage.
    </p>}
  </section>;
}

function QuizTopic({ row, students, onStudent }) {
  const [expanded, setExpanded] = useState(false);
  return <li>
    <Link to={row.path} target="_blank" rel="noopener noreferrer" className="font-medium text-biogy-800 hover:underline">{row.title} · {row.levelLabel}<span className="sr-only"> (nouvel onglet)</span></Link>
    <span>{row.rate} % · {row.count} élève{row.count > 1 ? 's' : ''}</span>
    <button type="button" className="min-h-10 text-left font-semibold text-accent-900 underline underline-offset-4"
      aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? 'Masquer les questions' : row.toReview
        ? `Question ${row.hardest[0] + 1} · ${row.toReview} à revoir` : 'Voir les erreurs corrigées'}
    </button>
    {expanded && <QuizBreakdown students={students} onStudent={onStudent} row={row} />}
  </li>;
}

function Topics({ quizzes, students, onStudent }) {
  const [all, setAll] = useState(false);
  const limit = 3;
  const list = all ? quizzes : quizzes.slice(0, limit);
  return <details className="class-topics" open>
    <summary>{quizzes[0].toReview ? 'Quiz à reprendre en classe' : 'Erreurs corrigées en reprise'} · {quizzes.length}</summary>
    <p className="mt-2 text-sm leading-6 text-ink-700">Dernier essai complet de chaque élève. Les questions qui restent à retravailler passent en premier. Ouvre une question pour voir les réponses choisies et les pseudos concernés.</p>
    <ul>{list.map(q => <QuizTopic key={q.key} row={q} students={students} onStudent={onStudent} />)}</ul>
    {quizzes.length > limit && <button className="study-tool" aria-expanded={all} onClick={() => setAll(!all)}>
      {all ? 'Réduire la liste' : 'Voir les ' + quizzes.length + ' quiz'}
    </button>}
  </details>;
}

function StudentDetail({ student, groups, onBack, onSave, token, onUnauthorized, level, selected }) {
  const [reset, setReset] = useState(false);
  const [value, setValue] = useState(student.group);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const title = useRef(null);
  useEffect(() => { title.current?.focus(); }, []);
  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const result = await apiRequest('/progress/class/' + student._id, {
        method: 'PUT', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ group: value }),
      });
      setValue(result.group);
      onSave(result.group);
      setMessage(result.group ? 'Groupe enregistré.' : 'Élève sans groupe.');
    } catch (error) { setMessage(error.message); }
    finally { setSaving(false); }
  }
  return <section>
    <button className="study-tool" onClick={onBack}><ArrowLeft size={16} />Retour à la classe</button>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
      <h3 ref={title} tabIndex={-1} className="min-w-0 break-words font-display text-4xl">{student.username}</h3>
      <button type="button" className="study-tool" onClick={() => setReset(true)}><KeyRound size={16} />Code perdu</button>
    </div>
    {reset && <AccountAction account={{ _id: student._id, username: student.username, studyGroup: student.group }}
      action="reset" onUnauthorized={onUnauthorized} onClose={() => setReset(false)} />}
    <form onSubmit={save} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="min-w-0 text-sm font-medium">Groupe de classe
        <input className="input mt-1" list="available-groups" placeholder="Par exemple, 1 STL A" maxLength={40} value={value} onChange={e => setValue(e.target.value)} />
      </label>
      <datalist id="available-groups">{groups.map(group => <option key={group} value={group} />)}</datalist>
      <button disabled={saving || value === student.group} className="btn-secondary">Enregistrer</button>
      <p className="py-2 text-sm" role="status">{message}</p>
    </form>
    <StudentTaskDetail work={student.work} />
    <ProgressDetails summary={student.summary} username={student.username} group={student.group}
      level={level} scope={selected && [selected.levelTitle, selected.code, selected.title].join(' · ')} teacher />
  </section>;
}

export default function TeacherProgress({ userInfo, onUnauthorized, initial = {}, onFilters }) {
  const [students, setStudents] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [assignment, setAssignment] = useState(null);
  const [studentId, setStudentId] = useState(initial.studentId || '');
  const origin = useRef(null);
  function showStudent(id, button) {
    origin.current = button;
    setStudentId(id);
  }
  function returnToClass() {
    setStudentId('');
    requestAnimationFrame(() => {
      const target = origin.current?.getClientRects().length ? origin.current :
        document.getElementById('pupil-' + studentId) || document.querySelector('#chapter-tracking');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  }
  const [query, setQuery] = useState(initial.query || '');
  const [group, setGroup] = useState(initial.group || '');
  const [level, setLevel] = useState(initial.level || '');
  const [chapter, setChapter] = useState(initial.chapter || '');
  const [byChapter, setByChapter] = useState(Boolean(initial.byChapter));
  const [chapterOrder, setChapterOrder] = useState(initial.chapterOrder || 'retry');
  const [showAll, setShowAll] = useState(Boolean(initial.showAll));
  const [status, setStatus] = useState(initial.status || '');
  const [live, setLive] = useState(Boolean(initial.live));
  const [organising, setOrganising] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [openGroups, setOpenGroups] = useState([]);
  const [notice, setNotice] = useState('');
  const selected = courses.find(c => c.id === chapter);
  const [order, setOrder] = useState(initial.order || 'recent');
  const [moreOptions, setMoreOptions] = useState(Boolean(initial.status || initial.level));
  const jumpButton = useRef(null);
  const results = useRef(null);
  useEffect(() => {
    onFilters?.({ studentId, query, group, level, chapter, status, order, live, byChapter, chapterOrder, showAll });
  }, [studentId, query, group, level, chapter, status, order, live, byChapter, chapterOrder, showAll, onFilters]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [stamp, setStamp] = useState(null);
  const version = useRef(0);
  const snapshot = useRef(null);
  const load = useCallback(async (background = false) => {
    const id = ++version.current;
    if (!background) setLoading(true);
    try {
      const data = await classSnapshot(userInfo.token, background ? snapshot.current : null);
      if (id !== version.current) return;
      if (!data.unchanged) {
        snapshot.current = data;
        setStudents(data.students);
        setTasks(data.tasks || []);
        setOpenGroups(data.openGroups || []);
      }
      setError('');
      setStamp(new Date().toISOString());
    } catch (err) {
      if (id !== version.current) return;
      if (err.status === 401) onUnauthorized();
      else setError(err.message);
    } finally { if (id === version.current) setLoading(false); }
  }, [userInfo.token, onUnauthorized]);
  useEffect(() => { load(); return () => { version.current++; }; }, [load]);
  useEffect(() => {
    if (!live || loading || organising || assignment || inviting) return;
    const refresh = () => { if (!document.hidden && navigator.onLine) load(true); };
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [live, loading, organising, assignment, inviting, load]);
  const groups = [...new Set([...(students || []).map(s => s.group).filter(Boolean), ...openGroups])].sort();
  const all = useMemo(() => {
    const byGroup = new Map(tasks.map(t => [t.group, t]));
    return (students || []).map(s => ({
      ...s, work: taskProgress(byGroup.get(s.group), s.records), summary: progressSummary(s, level, selected),
    }));
  }, [students, tasks, level, selected]);
  const activeTask = taskProgress(tasks.find(t => t.group === group && t.lesson === chapter));
  const state = !activeTask && status.startsWith('task-') ? '' : status;
  const current = all.find(s => s._id === studentId);
  const showFilters = level || chapter || query || group || state;
  const filtered = all.filter(s => (!group || (group === '*' ? !s.group : s.group === group)) &&
    normalizeSearch(s.username).includes(normalizeSearch(query)) && matchesProgress(s.summary, state, s.work))
    .sort((a, b) => {
      if (order === 'recent') return (b.summary.latest?.updatedAt || '').localeCompare(a.summary.latest?.updatedAt || '');
      if (order === 'inactive') return a.summary.rows.length - b.summary.rows.length;
      if (order === 'retry') return b.summary.retry.length - a.summary.retry.length;
      return a.username.localeCompare(b.username, 'fr', { numeric: true });
    });
  const quizzes = byChapter ? [] : difficultQuizzes(filtered.map(s => s.summary));
  const chapters = byChapter ? visibleChapters(chapterSummaries(filtered, level), chapterOrder, showAll) : [];
  const visibleCount = byChapter ? chapters.length : filtered.length;
  const optionsCount = (byChapter ? [level, showAll, chapterOrder !== 'retry'] : [level, state, order !== 'recent']).filter(Boolean).length;
  function jumpTo(target) {
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }
  function showChapters() {
    setChapter('');
    setStatus('');
    setByChapter(true);
    setNotice('');
  }
  function openChapter(id) {
    setByChapter(false);
    setChapter(id);
    setStatus('');
    requestAnimationFrame(() => document.getElementById('chapter-tracking')?.focus());
  }
  function changeChapter(id) {
    setChapter(id);
    if ((id && status === 'tp') || status.startsWith('task-') || (status === 'project' && id && id !== 'l1-projet')) setStatus('');
  }
  function invalidateSnapshot() {
    version.current++;
    snapshot.current = null;
    setLoading(false);
  }
  function followTask(task) {
    setByChapter(false);
    setChapter(task.lesson);
    setGroup(task.group);
    setLevel('');
    setQuery('');
    setStatus('');
    requestAnimationFrame(() => document.getElementById('chapter-tracking')?.focus());
  }
  function saveTask(name, task) {
    invalidateSnapshot();
    setTasks(list => list.filter(t => t.group !== name).concat(task || []));
    setAssignment(null);
    if (task) followTask(task);
    else if (status.startsWith('task-')) setStatus('');
    setNotice(task ? 'Consigne enregistrée pour ' + name + '.' : 'Consigne retirée pour ' + name + '. Les résultats sont conservés.');
  }
  function saveGroups(ids, value) {
    invalidateSnapshot();
    if (status.startsWith('task-')) setStatus('');
    setStudents(list => list.map(s => ids.includes(s._id) ? { ...s, group: value } : s));
    setGroup(value || '*');
    setOrganising(false);
    const plural = ids.length > 1 ? 's' : '';
    setNotice(ids.length + ' élève' + plural + (value ? ' dans le groupe « ' + value + ' ».' : ' retiré' + plural + ' du groupe.'));
  }
  return <section className="class-tracking" data-expanded={moreOptions || !!current} aria-labelledby="tracking-title">
    <div className="progress-heading">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-3xl" id="tracking-title">Suivi des élèves</h2>
          {students && !current && <button className="study-tool class-toggle" type="button" aria-expanded={moreOptions}
            onClick={() => setMoreOptions(v => !v)}>
            <SlidersHorizontal size={15} aria-hidden="true" />
            {moreOptions ? 'Réduire' : 'Filtres et tri'}{!moreOptions && optionsCount > 0 && ' (' + optionsCount + ')'}
          </button>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 text-sm text-ink-600">
          {stamp && <span>Mis à jour le {dateLabel(stamp)}</span>}
          <button type="button" className="study-tool" disabled={loading} onClick={() => load()}><RefreshCw size={14} />{loading ? 'Chargement…' : 'Actualiser'}</button>
          <label className="class-extra flex min-h-11 cursor-pointer items-center gap-2 font-medium">
            <input type="checkbox" className="h-4 w-4 accent-biogy-700" checked={live} onChange={event => {
              setLive(event.target.checked);
              if (event.target.checked && !loading) load(true);
            }} />Actualiser toutes les 30 s
          </label>
        </div>
      </div>
      <LevelFilter level={level} onChange={next => {
        setLevel(next);
        if (next && next !== selected?.levelId) setChapter('');
        if ((next === 'terminale' && status === 'tp') || (next === 'premiere' && status === 'project') ||
            (next && next !== selected?.levelId && status.startsWith('task-'))) setStatus('');
      }} />
    </div>
    {students && <div className="chapter-picker">
      {!current && <div className="progress-level" role="group" aria-label="Vue des résultats">
        <button type="button" aria-pressed={!byChapter} onClick={() => setByChapter(false)}>Par élève</button>
        <button type="button" aria-pressed={byChapter} onClick={showChapters}>Par chapitre</button>
      </div>}
      {byChapter ? <>
        <label htmlFor="chapter-order" className="sr-only">Ordre des chapitres</label>
        <select id="chapter-order" className="input min-w-0 class-extra" value={chapterOrder} onChange={event => setChapterOrder(event.target.value)}>
          <option value="retry">Le plus d’élèves en difficulté</option>
          <option value="score">Réussite croissante</option>
          <option value="activity">Les plus travaillés</option>
          <option value="recent">Les plus récents</option>
          <option value="catalog">Ordre des cours</option>
        </select>
        <label className="class-extra flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" className="h-4 w-4 accent-biogy-700" checked={showAll} onChange={event => setShowAll(event.target.checked)} />
          Inclure les chapitres sans activité
        </label>
      </> : <>
      <label htmlFor="chapter-tracking" className="sr-only">Chapitre</label>
      <select className="input min-w-0" id="chapter-tracking" value={chapter} onChange={event => changeChapter(event.target.value)}>
        <option value="">Tous les chapitres et activités</option>
        {['premiere','terminale'].filter(id => !level || level === id).map(id => (
          <optgroup key={id} label={id === 'premiere' ? 'Première' : 'Terminale'}>
            {courses.filter(c => c.levelId === id).map(c => <option key={c.id} value={c.id}>{c.code} · {c.title}</option>)}
          </optgroup>
        ))}
      </select>
      {selected && <button className="study-tool" onClick={() => changeChapter('')}>Tout afficher</button>}
      </>}
    </div>}
    {error && <p role="alert" className="notice my-4">{error}</p>}
    {current && <StudentDetail key={current._id} student={current} token={userInfo.token} groups={groups} onUnauthorized={onUnauthorized}
      level={level} selected={selected}
      onSave={value => {
        invalidateSnapshot();
        setStudents(list => list.map(s => s._id === current._id ? { ...s, group: value } : s));
        if (group && group !== value) { setGroup(''); if (status.startsWith('task-')) setStatus(''); }
      }}
      onBack={returnToClass} />}
    {students && <div hidden={Boolean(current)}>
        <div className="class-filters">
          <label className="relative min-w-0">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" aria-hidden="true" />
            <input type="search" aria-label="Rechercher un pseudo" className="input pl-10" placeholder="Pseudo" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <select className="input min-w-0" aria-label="Filtrer par groupe" value={group} onChange={e => {
            setGroup(e.target.value);
            if (status.startsWith('task-')) setStatus('');
          }}>
            <option value="">Tous les groupes</option><option value="*">Sans groupe</option>
            {groups.map(name => <option key={name}>{name}</option>)}
          </select>
          {!byChapter && <>
          <select className="input min-w-0 class-extra" value={state} aria-label="Travail des élèves" onChange={e => setStatus(e.target.value)}>
            <option value="">Tous les élèves</option>
            {activeTask && <>
              <option value="task-todo">Consigne à terminer</option>
              <option value="task-done">Consigne terminée</option>
            </>}
            <option value="inactive">Sans activité</option>
            <option value="pending">Quiz en cours</option>
            <option value="completed">Quiz terminé</option>
            <option value="retry">À revoir</option>
            <option value="quiz-retry">Erreur de quiz à reprendre</option>
            <option value="recall">Nouvelle erreur en révision différée</option>
            <option value="written">Réponse guidée rédigée</option>
            <option value="reading">Fiche de lecture commencée</option>
            <option value="read">Cours revu</option>
            {!chapter && level !== 'terminale' && <option value="tp">TP envoyé</option>}
            {(!chapter || chapter === 'l1-projet') && level !== 'premiere' && <option value="project">Séance de projet validée</option>}
          </select>
          <select className="input min-w-0 class-extra" value={order} aria-label="Ordre des élèves" onChange={e => setOrder(e.target.value)}>
            <option value="recent">Plus récents</option><option value="inactive">Sans activité d’abord</option><option value="retry">Le plus à revoir</option><option value="name">Par pseudo</option>
          </select>
          </>}
        </div>
        <div className="class-actions">
          <div className="flex flex-wrap items-center gap-x-4 text-sm">
            <span className={visibleCount && filtered.length ? 'sr-only' : 'font-medium'} role="status">{filtered.length} sur {all.length} élève{all.length > 1 ? 's' : ''}</span>
            {!!visibleCount && !!filtered.length && <button type="button" className="study-tool roster-jump"
              onClick={() => jumpTo(results.current)} ref={jumpButton}>
              <ArrowDown size={16} aria-hidden="true" />{visibleCount === 1 ? (byChapter ? 'Voir le chapitre' : 'Voir l’élève') :
                `Voir les ${visibleCount} ${byChapter ? 'chapitres' : 'élèves'}`}
            </button>}
            {showFilters && <button className="study-tool" onClick={() => {
              setLevel(''); setChapter(''); setQuery(''); setGroup(''); setStatus(''); setNotice('');
            }}>Effacer les filtres</button>}
          </div>
          <button className="btn-primary" aria-haspopup="dialog" disabled={loading || (!students.length && !groups.length)} onClick={() => {
            setNotice('');
            setAssignment({ group: group === '*' ? '' : group, lesson: chapter });
          }}><ListChecks size={17} />Donner du travail</button>
          <button className="btn-secondary" disabled={loading} aria-haspopup="dialog" onClick={() => setInviting(true)}>
            <QrCode size={16} />Inviter ma classe
          </button>
          <button className="btn-secondary" disabled={loading || !filtered.length} aria-haspopup="dialog"
            onClick={() => { setNotice(''); setOrganising(true); }}><UsersRound size={16} /><span><span className="max-sm:sr-only">Organiser les </span>groupes</span></button>
          <button className="btn-secondary" disabled={!filtered.length || (byChapter && !chapters.length)}
            onClick={() => byChapter ? downloadCsv(chapterExport(chapters, filtered.length), 'chapitres') : exportRows(filtered, selected)}>
            <Download size={15} />{byChapter ? 'Exporter les chapitres' : 'Exporter en CSV'}
          </button>
        </div>
        {inviting && <Suspense fallback={<p role="status">Ouverture des invitations…</p>}>
          <ClassInvitations groups={groups} initial={group === '*' ? '' : group} token={userInfo.token}
            onUpdate={load} onClose={() => setInviting(false)} onUnauthorized={onUnauthorized} />
        </Suspense>}
        {assignment && <TaskEditor groups={groups} tasks={tasks} students={students} initial={assignment} token={userInfo.token}
          onSaved={saveTask} onClose={() => setAssignment(null)} onUnauthorized={onUnauthorized}
          onOrganise={() => { setAssignment(null); if (!filtered.length) { setQuery(''); setStatus(''); setGroup(''); } setOrganising(true); }} />}
        {organising && <ClassGroups students={filtered} groups={groups} token={userInfo.token} onDismiss={() => setOrganising(false)} onSaved={saveGroups} />}
        {notice && <p className="mt-2 text-sm font-medium text-biogy-800" role="status">{notice}</p>}
        <ClassTasks tasks={tasks} students={all} group={group} openGroups={openGroups} onSelect={followTask} onEdit={setAssignment} />
        {activeTask && !!filtered.length && <TaskSummary work={activeTask} students={filtered} />}
        <ClassOverview students={filtered} lesson={selected} />
        <RecentWork students={filtered} stamp={stamp} onStudent={showStudent} download={downloadCsv} />
        <QuestionReport students={filtered} onStudent={showStudent} teacher download={downloadCsv} />
        {!byChapter && !!quizzes.length && <Topics quizzes={quizzes} students={filtered} onStudent={showStudent} />}
        <div className="class-results" ref={results} tabIndex={-1}>
        {byChapter ? <ChapterRoster chapters={chapters} count={filtered.length} onOpen={openChapter} /> : <>
        {!!filtered.length && <div className="roster-intro">
          <div>
            <h3 className="font-display text-2xl">Liste des élèves</h3>
            <p className="text-sm leading-6 text-ink-700">Ouvre un pseudo pour voir le détail du travail ou attribuer un groupe.</p>
          </div>
          <button className="study-tool" onClick={() => jumpTo(jumpButton.current)}><ArrowUp size={15} aria-hidden="true" />Retour aux filtres</button>
        </div>}
        {filtered.length ? <div className="class-roster">
          <div className="class-head" aria-hidden="true"><span>Pseudo</span><span>Dernier travail</span><span>Cours vus</span><span>Quiz finis</span><span>Réussite</span><span>Activités finies</span><span>À revoir</span></div>
          {filtered.map(({ _id, username, group: classroom, work, summary: s }) => (
            <button type="button" key={_id} id={'pupil-' + _id} className="class-row" onClick={event => showStudent(_id, event.currentTarget)}>
              <span><b className="text-biogy-800">{username}</b>{classroom && <small>{classroom}</small>}{activeTask && work && <small>{work.count}/{work.steps.length} étapes</small>}</span>
              <span><small>Dernier travail</small>{dateLabel(s.latest?.updatedAt)}</span>
              <span><small>Cours vus</small>{s.courses}</span>
              <span><small>Quiz finis</small>{s.quizzes}</span>
              <span className="font-semibold"><small>Réussite</small>{s.score === null ? '—' : s.score + ' %'}</span>
              <span><small>Activités finies</small>{s.done}</span>
              <span className={s.retry.length ? 'font-semibold text-accent-800' : ''}><small>À revoir</small>{s.retry.length}</span>
              <ChevronRight className="shrink-0 text-biogy-700" size={17} aria-hidden="true" />
            </button>
          ))}
        </div> : <p className="progress-empty">{students.length ? 'Aucun pseudo pour ces filtres.' : 'Les élèves apparaîtront ici dès leur inscription gratuite.'}</p>}
        <p className="mt-4 text-sm leading-6 text-ink-600">La réussite correspond au nombre de réponses justes sur le total des questions des derniers quiz terminés. Les activités comprennent les figures, copies commentées, ateliers, cartes, parcours, autoévaluations, réponses guidées, fiches de lecture, carnets de projet, dossiers du bac et TP envoyés.</p>
        </>}
        {visibleCount > 6 && !!filtered.length && <button className="study-tool mt-3" onClick={() => jumpTo(jumpButton.current)}><ArrowUp size={15} aria-hidden="true" />Retour aux filtres</button>}
        </div>
      </div>}
  </section>;
}
