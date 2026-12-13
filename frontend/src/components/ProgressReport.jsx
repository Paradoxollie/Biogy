import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { typesFor } from '../data/questionTypes';
import { percentageText } from '../data/percentage';
import { recallCounts } from '../data/practicePlan';
import { nextStudyStep } from '../data/progressSummary';
import { courseIndex } from '../data/courseIndex';
import './progress-report.css';

const courses = new Map(courseIndex.filter(c => c.content).map(c => [c.id, c.code]));
const day = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' });

function label(row) {
  const code = courses.get(row.key.split(':')[1]);
  return [code || row.levelLabel, row.title].join(' · ');
}

function completedAt(row) {
  const date = row.history?.at(-1)?.at;
  return Number.isFinite(Date.parse(date)) ? date : row.updatedAt;
}

function QuizResults({ summary, rows }) {
  const types = typesFor([{ summary }]);
  const recall = recallCounts(rows);
  return <>
    <h3>Résultats par type de question</h3>
    <table>
      <thead><tr>
        <th scope="col">Sur les derniers essais complets</th>
        <th scope="col">Justes</th><th scope="col">Corrigées ensuite</th><th scope="col">À revoir</th>
      </tr></thead>
      <tbody>{types.map(t => <tr key={t.id}>
        <th scope="row">{t.title}</th><td>{t.correct}/{t.total}</td><td>{t.fixed}</td><td>{t.remaining}</td>
      </tr>)}</tbody>
    </table>
    <p className="report-note">Une reprise permet de corriger une erreur et conserve le résultat du quiz.
      {recall.tried > 0 && <> Après 48 h ou plus, {recall.passed}/{recall.tried} {recall.passed === 1 ? 'réponse retrouvée' : 'réponses retrouvées'} lors de la dernière vérification de chaque question.</>}
    </p>
    <h3>{rows.length > 3 ? 'Trois derniers quiz terminés' : 'Quiz terminés'}</h3>
    <table>
      <thead><tr><th scope="col">Série</th><th scope="col">Premier</th><th scope="col">Dernier</th><th scope="col">Meilleur</th></tr></thead>
      <tbody>{rows.slice(0, 3).map(row => <tr key={row.key}>
        <th scope="row">{label(row)}<small>{shortDate.format(new Date(completedAt(row)))} · {row.attempts} {row.attempts > 1 ? 'essais' : 'essai'}</small></th>
        <td>{row.first}/{row.total}</td><td>{row.last}/{row.total}</td><td>{row.best}/{row.total}</td>
      </tr>)}</tbody>
    </table>
  </>;
}

function ActionPlan({ rows, summary }) {
  const pending = rows.filter(r => r.remaining.length && !r.pending).sort((a, b) => b.remaining.length - a.remaining.length);
  const type = typesFor([{ summary }]).filter(t => t.available).sort((a, b) => b.available - a.available)[0];
  const next = nextStudyStep(summary);
  if (pending.length) return <>
    <h3>À reprendre en priorité</h3>
    {pending.slice(0, 2).map(row => <p key={row.key} className="report-task">
      <b>{label(row)}</b> · {row.remaining.map(i => 'Q' + (i + 1)).join(', ')}
    </p>)}
    {type && <p className="report-tip">{type.tip}</p>}
  </>;
  return <>
    <h3>Pour la prochaine séance</h3>
    {next ? <p className="report-task"><b>{next.label} · {next.title}</b><br />{next.hint}</p> :
      <p className="report-task">Choisis une notion travaillée et explique-la sans tes notes. Appuie ton explication sur un exemple précis du cours.</p>}
  </>;
}

function Report({ summary, username, group, scope, date }) {
  const quizzes = summary.rows.filter(row => row.grade && ['quiz', 'revision'].includes(row.kind))
    .sort((a, b) => completedAt(b).localeCompare(completedAt(a)));
  const dense = (username?.length || 0) + (group?.length || 0) > 46 ||
    (quizzes.length >= 3 && quizzes.slice(0, 3).some(row => row.title.length > 78));
  return <article className="progress-paper" data-dense={dense}>
    <div className="report-top"><b>Biogy</b><span>STL · Biotechnologies</span><time>{day.format(date)}</time></div>
    <div className="report-name">
      <h2>Bilan individuel</h2>
      <p><b>{username || 'Travail sans compte'}</b>{group && <span> · {group}</span>}</p>
    </div>
    <p>{scope || 'Première et Terminale'} · Dernier travail le {day.format(new Date(summary.latest.updatedAt))}</p>
    <dl>
      <div><dt>Cours consultés</dt><dd>{summary.courses}</dd></div>
      <div><dt>Activités finies</dt><dd>{summary.done} / {summary.activities}</dd></div>
      <div><dt>Quiz terminés</dt><dd>{summary.quizzes}</dd></div>
      <div><dt>Réponses justes</dt><dd>{percentageText(summary.score)}</dd></div>
    </dl>
    {quizzes.length ? <QuizResults summary={summary} rows={quizzes} /> : <>
      <h3>Travaux récents</h3>
      <ul>{summary.rows.slice(0, 4).map(row => <li key={row.key} className="report-task">
        <b>{row.label} · {row.title}</b><br />{row.detail}
      </li>)}</ul>
      <p className="report-note">Les résultats apparaissent dès qu’un quiz est terminé.</p>
    </>}
    <ActionPlan rows={quizzes} summary={summary} />
    <h3>Objectif à fixer ensemble</h3>
    <div className="report-lines" aria-hidden="true"><div /><div /></div>
    <p className="report-note">Les lectures sont déclarées par l’élève. Les activités terminées sont rapportées aux activités commencées. Le pourcentage repose sur les derniers essais complets de chaque quiz. Ces repères servent à préparer le travail suivant.</p>
  </article>;
}

export default function ProgressReport({ onClose, ...props }) {
  const box = useRef(null);
  const title = useRef(null);
  // L’aperçu conserve la même sélection pendant une actualisation automatique.
  const snapshot = useRef({ ...props, date: new Date() });
  useEffect(() => {
    const modal = box.current;
    const origin = document.activeElement;
    modal.showModal();
    title.current.focus({ preventScroll: true });
    document.body.classList.add('printing-progress');
    return () => {
      document.body.classList.remove('printing-progress');
      modal.close();
      if (origin?.isConnected) origin.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(<>
    <dialog ref={box} className="report-preview no-print" aria-labelledby="report-title" onCancel={onClose}
      onClick={event => { if (event.target === box.current) onClose(); }}>
      <div>
        <div className="report-actions">
          <h2 id="report-title" ref={title} tabIndex={-1} className="font-display text-2xl outline-none">Aperçu du bilan</h2>
          <button type="button" className="btn-primary" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Imprimer</button>
          <button type="button" className="btn-secondary" aria-label="Fermer l’aperçu" onClick={onClose}><X size={17} /></button>
        </div>
        <Report {...snapshot.current} />
      </div>
    </dialog>
    <div className="report-print"><Report {...snapshot.current} /></div>
  </>, document.body);
}
