import React from 'react';
import { ChevronRight } from 'lucide-react';
import { percentageText } from '../data/percentage';

const metrics = [
  ['active', 'Ont travaillé'], ['reviewed', 'Cours revu'], ['drafting', 'Ont rédigé'],
  ['completed', 'Quiz fini'], ['rate', 'Réussite'], ['retry', 'À reprendre'],
];

export default function ChapterRoster({ chapters, count, onOpen }) {
  if (!chapters.length || !count) return <p className="progress-empty">
    {count ? 'Aucun chapitre travaillé dans cette sélection. Tu peux aussi afficher les chapitres sans activité.' : 'Aucun élève dans cette sélection.'}
  </p>;
  return <section aria-labelledby="chapter-results">
    <h3 id="chapter-results" className="font-display text-2xl">Travail par chapitre</h3>
    <p className="mt-1 mb-4 text-sm leading-6 text-ink-700" role="status">
      {chapters.length} chapitre{chapters.length > 1 ? 's' : ''} · {count} élève{count > 1 ? 's' : ''}. Ouvre un chapitre pour voir les résultats individuels.
    </p>
    <div className="class-roster chapter-roster">
      <div className="class-head" aria-hidden="true">
        <span>Chapitre</span>
        {metrics.map(([, title]) => <span key={title}>{title}</span>)}
      </div>
      {chapters.map(({ course, ...row }) =>
        <button key={course.id} className="class-row" type="button" onClick={() => onOpen(course.id)}>
          <span>
            <small>{course.levelTitle} · {course.code}</small>
            <b className="text-biogy-800">{course.title}</b>
          </span>
          {metrics.map(([key, title]) =>
            <span key={key} className={key === 'retry' && row.retry ? 'font-semibold text-accent-800' : ''}>
              <small>{title} </small>
              {key === 'rate' ? row.rate === null ? '—' :
                <span className="chapter-score">
                  <b title={row.correct + ' réponses justes sur ' + row.total}>{percentageText(row.rate)}</b>
                  <span aria-hidden="true"><i style={{ width: row.rate + '%' }} /></span>
                </span> : row[key]}
            </span>
          )}
          <ChevronRight className="shrink-0 text-biogy-700" size={17} aria-hidden="true" />
        </button>
      )}
    </div>
    <p className="mt-4 text-sm leading-6 text-ink-600">
      Les effectifs comptent chaque élève une seule fois par chapitre. « Cours revu » correspond à toutes les parties cochées ou au cours marqué comme revu.
      « Ont rédigé » indique au moins une réponse dans les activités guidées. La réussite porte sur les derniers quiz terminés.
      « À reprendre » compte les élèves ayant encore une erreur de quiz à corriger. Une reprise ne modifie pas la note.
    </p>
  </section>;
}
