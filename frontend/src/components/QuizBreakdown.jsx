import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadLesson } from '../data/lessonRegistry';
import { dateLabel, questionFollowUp } from '../data/progressSummary';
import { recallAt } from '../../../backend/learning/progress.mjs';
import QuizCorrection from './QuizCorrection';
import RichText from './lesson/RichText';
import TableViewport from './ui/TableViewport';

async function questionsFor(key) {
  const [kind, id] = key.split(':');
  if (kind === 'revision') return (await import('../data/revisionQuestions')).revisionQuestions[id];
  const lesson = await loadLesson(id);
  return lesson?.review.quiz;
}

function OptionGroups({ groups, item, onStudent }) {
  if (!groups?.length) return null;
  return <div className="option-groups">
    {groups.map(({ option, open, fixed }) => <div key={option ?? 'unknown'}>
      {option !== null && <p className="font-semibold text-accent-900">
        Choix de {open.length + fixed.length} élève{open.length + fixed.length > 1 ? 's' : ''} · <RichText text={item.choices?.[option]} />
      </p>}
      {item.hints?.[option] && <p className="mt-1 text-ink-700"><RichText text={item.hints[option]} /></p>}
      {[[open, 'À retravailler'], [fixed, 'Corrigé en reprise']].map(([students, label]) => students.length > 0 &&
        <div key={label} className="option-pupils">
          <strong>{label}</strong>
          {students.map(student => <button type="button" key={student._id}
            onClick={event => onStudent(student._id, event.currentTarget)}>
            <span className="sr-only">Voir le suivi de </span>{student.username}
            {student.recall?.tries > 0 && <span className="text-xs">{student.recall.passed ? ' · retrouvée plus tard' : ' · nouvelle erreur'}</span>}
          </button>)}
        </div>)}
    </div>)}
  </div>;
}

// Charger le texte du chapitre uniquement à la demande, y compris côté prof.
export default function QuizBreakdown({ row, students, onStudent }) {
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState(false);
  const collective = Boolean(students);
  const groups = useMemo(() => students && questionFollowUp(students, row.key), [students, row.key]);
  useEffect(() => {
    let active = true;
    questionsFor(row.key).then(items => {
      if (active && items) setQuestions(items);
      else if (active) setError(true);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [row.key]);

  if (error) return <p role="status">Le texte des questions est temporairement indisponible.</p>;
  if (!questions) return <p role="status">Ouverture des questions…</p>;
  const items = collective
    ? row.indices
    : [...new Set([...(row.missed || []), ...(row.firstMissed || [])])];
  return <div className="quiz-breakdown">
    {items.map(i => {
      const item = questions[i];
      if (!item) return null;
      const errors = row.errors?.get(i);
      const corrected = row.repairs?.get(i) || 0;
      const course = item.course ? '/apprendre/' + row.level + '/' + item.course : row.path.split('?')[0];
      const option = collective ? undefined : row.wrongOptions?.[i];
      const recall = !collective && row.recall?.[i];
      return <details key={i}>
        <summary>
          <span className="text-sm font-semibold text-ink-700">
            Question {i + 1} · {collective
              ? `${errors}/${row.count} en erreur · ${errors - corrected} à retravailler · ${corrected} correction${corrected > 1 ? 's' : ''} en reprise`
              : !row.missed.includes(i) ? 'Réussie au dernier essai' : row.corrected?.includes(i) ? 'Corrigée en reprise'
                : row.practiced?.includes(i) ? 'À retravailler après la reprise' : 'À reprendre'}
          </span>
          <span className="mt-1 block font-medium"><RichText text={item.question} /></span>
          {recall && <span className="mt-1 block text-sm text-biogy-800">
            {recall.passed ? 'Réponse retrouvée le ' + dateLabel(recall.at)
              : recall.tries ? 'Nouvelle erreur en révision différée le ' + dateLabel(recall.at)
                : 'Révision possible dès le ' + dateLabel(new Date(recallAt(recall)).toISOString())}
          </span>}
        </summary>
        <div className="pb-3 text-sm leading-6">
          {item.context && <p className="mb-2"><RichText text={item.context} /></p>}
          {item.table && <TableViewport className="mb-3" alternative={{ headings: item.table.headers, rows: item.table.rows }}>
            <table><thead><tr>{item.table.headers.map(h => <th className="pr-3 text-left" key={h}>{h}</th>)}</tr></thead>
              <tbody>{item.table.rows.map((r,j) => <tr key={j}>{r.map((v,k) => <td className="pr-3" key={k}>{v}</td>)}</tr>)}</tbody>
            </table>
          </TableViewport>}
          <QuizCorrection item={item} value={option} label="Choix au dernier essai" />
          {collective && <OptionGroups groups={groups.get(i)} item={item} onStudent={onStudent} />}
          <Link className="inline-flex min-h-11 items-center font-medium text-biogy-800 underline underline-offset-4"
            to={course + (item.studyPart ? '#partie-' + item.studyPart : '')} target="_blank" rel="noopener noreferrer">
            {item.studyPart ? 'Relire la partie ' + item.studyPart : 'Relire le cours'}<span className="sr-only"> (nouvel onglet)</span>
          </Link>
          {!collective && row.firstMissed && row.attempts > 1 && <p className="mt-2 text-ink-600">
            Au premier essai · {row.firstMissed.includes(i) ? 'erreur' : 'réponse juste'}
          </p>}
        </div>
      </details>;
    })}
  </div>;
}
