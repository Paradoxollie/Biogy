import React, { useState } from 'react';
import { ArrowRight, Clock3, Download } from 'lucide-react';
import { dateLabel } from '../data/progressSummary';
import { localMinute, recentExport, recentStart, recentWork } from '../data/recentWork';
import './recent-work.css';

const numberLabel = (n, title) => n + ' ' + title + (n > 1 ? 's' : '');

function Desk({ students, stamp, onStudent, download }) {
  const [mode, setMode] = useState('today');
  const [custom, setCustom] = useState(() => localMinute(recentStart('hour', stamp)));
  const [showQuiet, setShowQuiet] = useState(false);
  const start = recentStart(mode, stamp, custom);
  const data = start === null ? null : recentWork(students, start, stamp);
  const selected = showQuiet ? data?.quiet : data?.working;
  return <div className="recent-body">
    <div className="recent-period">
      <label>Afficher le travail
        <select className="input" value={mode} onChange={event => setMode(event.target.value)}>
          <option value="hour">De la dernière heure</option>
          <option value="today">Depuis minuit</option>
          <option value="week">Depuis lundi</option>
          <option value="custom">Depuis une date précise</option>
        </select>
      </label>
      {mode === 'custom' && <label>Début de la séance
        <input type="datetime-local" className="input" value={custom} required max={localMinute(stamp)}
          onChange={event => setCustom(event.target.value)} />
      </label>}
      <p className="text-sm leading-6 text-ink-700">Dernière mise à jour le {dateLabel(stamp)}<br />Heure de cet appareil</p>
    </div>
    {!data ? <p role="alert" className="mt-4 text-accent-800">Choisis un début antérieur à la dernière mise à jour.</p> : <>
      <p role="status" className="mt-4 leading-6">
        <b>{data.working.length}/{students.length} {students.length === 1 ? 'élève' : 'élèves'}</b> avec une activité · {numberLabel(data.resources, 'ressource')} · {data.completed} {data.completed > 1 ? 'séries de quiz terminées' : 'série de quiz terminée'}
      </p>
      <p className="mt-1 max-w-3xl leading-6 text-ink-700">
        Chaque ressource apparaît à sa dernière mise à jour. Le score de séance porte sur le dernier essai complet de la période. Les autres repères indiquent l’état actuel du travail. Une synchronisation tardive peut décaler la date.
      </p>
      <div className="recent-controls">
        <div className="progress-level" role="group" aria-label="Activité de la séance">
          <button type="button" aria-pressed={!showQuiet} onClick={() => setShowQuiet(false)}>Avec activité · {data.working.length}</button>
          <button type="button" aria-pressed={showQuiet} onClick={() => setShowQuiet(true)}>Sans activité · {data.quiet.length}</button>
        </div>
        {!!selected.length && <button className="study-tool" onClick={() => download(recentExport(selected, start, stamp), 'seance')}>
          <Download size={15} aria-hidden="true" />Exporter cette liste
        </button>}
      </div>
      {!selected.length && <p className="text-ink-700">{showQuiet ? 'Chaque élève de la sélection a une activité enregistrée dans cette période.' :
        'Aucune activité enregistrée pour cette période et ces filtres.'}</p>}
      <ul className={'recent-list' + (showQuiet ? ' recent-quiet' : '')}>
        {selected.map(student => <li key={student._id}>
          <div className="min-w-0">
            <button type="button" onClick={event => onStudent(student._id, event.currentTarget)}>
              <span><span className="sr-only">Ouvrir la fiche de </span>{student.username}</span><ArrowRight size={14} aria-hidden="true" />
            </button>
            {student.group && <p className="text-[13px] text-ink-700">{student.group}</p>}
          </div>
          {!showQuiet && <details>
            <summary>{numberLabel(student.rows.length, 'ressource')} · {dateLabel(student.latest)}</summary>
            <ul>{student.rows.map(row => <li key={row.key}>
              <time dateTime={row.updatedAt}>{dateLabel(row.updatedAt)}</time>
              <span><b>{row.label}</b> · {row.title}</span>
              <span>{row.attemptsHere ? 'Score de séance · ' + row.scoreHere + '/' + row.total :
                ['quiz','revision'].includes(row.kind) ? (row.pending ? 'En cours · ' + row.pending.count + '/' + row.total : 'Reprise ou révision') : row.detail}</span>
            </li>)}</ul>
          </details>}
        </li>)}
      </ul>
    </>}
  </div>;
}

export default function RecentWork(props) {
  const [open, setOpen] = useState(false);
  if (!props.stamp || !props.students.length) return null;
  return <details className="recent-work" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><Clock3 size={16} aria-hidden="true" />Travail de la séance</summary>
    {open && <Desk {...props} />}
  </details>;
}
