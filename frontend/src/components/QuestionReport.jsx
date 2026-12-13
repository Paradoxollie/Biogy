import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import { practicePath } from '../data/practicePlan';
import { typesFor, typeExport } from '../data/questionTypes';
import './question-report.css';

function Band({ type, teacher, collective, level, onStudent }) {
  const { title, total, correct, remaining, fixed, available, compared, first, last } = type;
  return <details className="question-band">
    <summary>
      <span className="font-semibold">{title}</span>
      <span className="question-bar" aria-hidden="true">
        <i style={{ width: correct / total * 100 + '%' }} />
        <i style={{ width: fixed / total * 100 + '%' }} />
      </span>
      <span className="question-score">{correct}/{total} <span>{correct > 1 ? 'justes' : 'juste'}</span></span>
      <span className="question-rest">{fixed > 0 && <span>{fixed} en reprise · </span>}{remaining} à revoir</span>
    </summary>
    <div className="question-info">
      {collective && <p>{type.students} {type.students === 1 ? 'élève a répondu' : 'élèves ont répondu'} à ce type de question.</p>}
      {compared > 0 && <p>Sur {compared === 1 ? 'la question refaite' : 'les ' + compared + ' questions refaites'} ·
        {' '}<b>{first}/{compared}</b> au premier essai, <b>{last}/{compared}</b> au dernier essai complet.</p>}
      {collective && !!type.review.length && <>
        <p className="font-medium">Élèves concernés et nombre de questions à reprendre</p>
        <div className="flex flex-wrap gap-2">
          {type.review.map(({ _id, username, count }) => <button key={_id} type="button" className="btn-secondary"
            onClick={event => onStudent(_id, event.currentTarget)}>
            <span className="sr-only">Voir le suivi de </span>{username} · {count}<ArrowRight size={14} />
          </button>)}
        </div>
      </>}
      {!teacher && <>
        <p>{type.tip}</p>
        {available > 0 && <Link to={practicePath(level, type.id)} className="btn-primary">
          {available === 1 ? 'Reprendre cette erreur' : 'Reprendre ces erreurs'} <ArrowRight size={15} />
        </Link>}
        {available < remaining && <p>Termine les quiz en cours pour accéder à toutes les reprises.</p>}
      </>}
      {!collective && teacher && <p>Conseil à proposer à l’élève · {type.tip}</p>}
      {!remaining && <p>Toutes les réponses sont justes ou ont été corrigées en reprise.</p>}
    </div>
  </details>;
}

export default function QuestionReport({ summary, students, level, teacher = false, onStudent, download }) {
  const rows = typesFor(students || [{ summary }]);
  if (!rows.length) return null;
  return <details className="question-report">
    <summary>Résultats par type de question</summary>
    <p className="my-3 max-w-3xl leading-6 text-ink-700">
      Chaque question des derniers quiz terminés compte une fois{students ? ' par élève' : ''}. Les corrections en reprise restent séparées du score.
      {' '}{students ? 'Ouvre une ligne pour voir les pseudos concernés.' : teacher ? 'Ouvre une ligne pour voir le détail.' : 'Ouvre une ligne pour cibler ta révision.'}
    </p>
    <div className="question-key" aria-hidden="true"><span>Justes</span><span>Corrigées en reprise</span><span>À revoir</span></div>
    {rows.map(type => <Band key={type.id} type={type} teacher={teacher} collective={Boolean(students)} level={level} onStudent={onStudent} />)}
    {download && <button className="study-tool mt-3" type="button" onClick={() => download(typeExport(rows), 'questions')}>
      <Download size={15} />Exporter ce bilan sans les pseudos
    </button>}
  </details>;
}
