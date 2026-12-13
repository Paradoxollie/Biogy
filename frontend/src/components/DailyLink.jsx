import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { parisDay, dayOffset } from '../../../backend/learning/daily.mjs';
import { useProgress } from '../context/ProgressContext';
import { catalog } from '../services/progress';
import './daily.css';

const weekday = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'short' });
const shortDate = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
export function preferredLevel(level, records, task) {
  if (['premiere', 'terminale'].includes(level)) return level;
  const assigned = catalog['course:' + task?.lesson]?.level;
  if (assigned) return assigned;
  let latest = '';
  let suggested = 'premiere';
  for (const [key, record] of Object.entries(records)) {
    if (catalog[key] && record.updatedAt > latest) {
      latest = record.updatedAt;
      suggested = catalog[key].level;
    }
  }
  return suggested;
}

export function WeekStrip({ record, today, title = 'Les sept derniers jours' }) {
  const values = Array.from({ length: 7 }, (_, i) => dayOffset(today, i - 6));
  return <ol className="daily-week" aria-label={title}>
    {values.map(day => {
      const completed = record?.days?.find(d => d.day === day);
      const started = record?.day === day && record.pending;
      return <li key={day} data-state={completed ? 'finished' : started ? 'pending' : day === today ? 'today' : ''}>
        <time dateTime={day} aria-current={day === today ? 'date' : undefined}>
          <span aria-hidden="true">{weekday.format(new Date(day)).slice(0, 3)}</span>
          <span className="sr-only">{shortDate.format(new Date(day))}</span>
        </time>
        <span>{completed ? completed.score + '/' + record.total : <>
          <span aria-hidden="true">{started ? '…' : Number(day.slice(-2))}</span>
          <span className="sr-only">{started ? 'En cours' : 'Pas de défi terminé'}</span>
        </>}</span>
      </li>;
    })}
  </ol>;
}

export function DailyResults({ row }) {
  return <details className="results-detail">
    <summary className="cursor-pointer py-2 font-semibold text-biogy-800">Détail des défis</summary>
    <p className="my-1 text-sm leading-6 text-ink-600">Premier résultat de chaque défi terminé, jusqu’aux 28 derniers.</p>
    <ul className="daily-days">{[...row.days].reverse().map(entry =>
      <li key={entry.day}><time dateTime={entry.day}>{shortDate.format(new Date(entry.day))}</time>
        <b>{entry.score}/{row.total}</b></li>)}</ul>
  </details>;
}

export default function DailyLink({ level, expanded = false }) {
  const { records, task } = useProgress();
  const choice = preferredLevel(level, records, task);
  const title = choice === 'premiere' ? 'Première' : 'Terminale';
  const record = records['daily:' + choice];
  const today = parisDay();
  const progress = today === record?.day ? record : null;
  const done = progress?.days?.find(entry => entry.day === today);
  return <Link to={'/quiz/defi?niveau=' + choice} className={expanded ? 'daily-call daily-wide' : 'daily-call'}>
    <span className="daily-sun" aria-hidden="true">
      {done ? <Check size={19} /> : <svg viewBox="0 0 42 42" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round">
        <circle cx="21" cy="21" r="9" fill="#fed585" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 2 ? 'M21 7v1' : 'M21 3v5'} transform={'rotate(' + i * 30 + ' 21 21)'} />)}
      </svg>}
    </span>
    <span>
      <b>Défi du jour</b>
      <small>{expanded && title + ' · '}{done ? 'Terminé · ' + done.score + '/3' : progress?.pending ? 'Question ' + (progress.pending.count + 1) + '/3' : '3 questions'}</small>
    </span>
    {expanded && <WeekStrip record={record} today={today} />}
    <ArrowRight size={17} aria-hidden="true" />
  </Link>;
}
