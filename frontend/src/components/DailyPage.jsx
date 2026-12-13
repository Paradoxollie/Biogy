import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { dailyPlan, dayOffset, parisDay } from '../../../backend/learning/daily.mjs';
import { useProgress } from '../context/ProgressContext';
import { courseIndex } from '../data/courseIndex';
import { loadLesson } from '../data/lessonRegistry';
import { Round } from './QuizSession';
import { preferredLevel, WeekStrip } from './DailyLink';
import SyncStatus from './SyncStatus';

const date = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });

async function questions(level, day) {
  return Promise.all(dailyPlan(level, day).map(async ({ lesson, index }) => {
    const source = courseIndex.find(entry => entry.id === lesson);
    const item = (await loadLesson(lesson)).review.quiz[index];
    if (!source || !item) throw new Error('Question indisponible');
    return { ...item, coursePath: source.path, topic: source.code + ' · ' + source.title };
  }));
}

// Adapter le seul défi en cours à l’affichage du quiz. Aucun autre essai ni
// correction ne modifie les notes des chapitres ou le premier score du jour.
function currentRound(record, items) {
  if (!record?.result) return record;
  const { id, answers } = record.result;
  const missed = items.flatMap((item, index) => answers[index] === item.answer ? [] : [index]);
  return { ...record, history: [{ id }], last: items.length - missed.length, missed,
    wrongOptions: Object.fromEntries(missed.map(index => [index, answers[index]])) };
}

function Challenge({ level }) {
  const { records } = useProgress();
  const key = 'daily:' + level;
  const record = records[key];
  const [day, setDay] = useState(parisDay);
  const [today, setToday] = useState(day);
  const [items, setItems] = useState(null);
  const [reload, setReload] = useState(0);
  const [version, setVersion] = useState(0);
  const [failed, setFailed] = useState(false);
  const heading = useRef(null);
  const thisDay = record?.day === day ? record : null;
  const outdated = day < dayOffset(today, -1) || record?.day > day;
  useEffect(() => {
    let active = true;
    setFailed(false);
    setItems(null);
    questions(level, day).then(rows => { if (active) setItems(rows); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [level, day, reload]);
  useEffect(() => {
    const checkDate = () => {
      const current = parisDay();
      setToday(current);
      if (!thisDay?.pending && current !== day) setDay(current);
    };
    const timer = setInterval(checkDate, 60000);
    window.addEventListener('focus', checkDate);
    return () => { clearInterval(timer); window.removeEventListener('focus', checkDate); };
  }, [day, thisDay]);
  const refresh = () => {
    setVersion(n => n + 1);
    heading.current.focus();
  };
  return <>
    <div className="daily-date" ref={heading} tabIndex={-1}>
      <div>
        <h2>{date.format(new Date(day))}</h2>
        <p>Trois questions. Seul ton premier score du jour est enregistré.</p>
      </div>
      <WeekStrip today={today} record={record} />
    </div>
    {today !== day && <p className="notice mb-3">
      {outdated ? 'Cette séance est terminée.' : 'Tu peux finir le défi d’hier avant de commencer celui du jour.'}
      <button type="button" className="study-tool" onClick={() => setDay(today)}>Passer au défi du jour <ArrowRight size={15} /></button>
    </p>}
    {failed ? <div role="alert" className="notice">
      Impossible de charger les questions.
      <button className="btn-secondary ml-3" onClick={() => setReload(n => n + 1)}>Réessayer</button>
    </div> : !items ? <p role="status">Préparation des questions…</p> : !outdated &&
      <Round key={day + '-' + version} items={items} progressKey={key} initial={currentRound(thisDay, items)}
        daily={{ day }} refresh={refresh} />}
    <div className="daily-mobile-history">
      <h2>Mes sept derniers jours</h2>
      <WeekStrip today={today} record={record} />
    </div>
    <div className="daily-links">
      <h2>Les chapitres du défi</h2>
      {items?.map(item => <Link key={item.coursePath} to={item.coursePath + '?onglet=quiz'}>
        <span>{item.topic}</span><b>Quiz complet <ArrowRight size={15} /></b>
      </Link>)}
    </div>
  </>;
}

export default function DailyPage() {
  const [params, setParams] = useSearchParams();
  const { records, task, ready } = useProgress();
  const level = preferredLevel(params.get('niveau'), records, task);
  return <div className="page daily-page">
    <div className="daily-toolbar mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
      <Link to={'/quiz?niveau=' + level} className="study-tool"><ArrowLeft size={16} />Tous les quiz</Link>
      <SyncStatus compact />
    </div>
    <div className="daily-heading">
      <h1 className="font-display text-display-md">Défi du <em className="accent-italic">jour</em></h1>
      <div role="group" aria-label="Niveau du défi">
        {['premiere', 'terminale'].map((value, i) => <button key={value} data-level={value}
          onClick={() => setParams({ niveau: value }, { replace: true })} aria-pressed={value === level}>
          {i === 0 ? 'Première' : 'Terminale'}
        </button>)}
      </div>
    </div>
    {ready ? <Challenge key={level} level={level} /> : <p role="status">Chargement de ta progression…</p>}
  </div>;
}
