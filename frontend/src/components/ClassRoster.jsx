import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronRight } from 'lucide-react';
import { dateLabel } from '../data/progressSummary';
import { classPage } from '../data/classOrder';
import { percentageText } from '../data/percentage';

const columns = [
  ['name', 'Pseudo', 'lagoon'],
  ['recent', 'Dernier travail', 'lagoon'],
  ['lessons', 'Cours vus', 'cobalt'],
  ['quizzes', 'Quiz finis', 'berry'],
  ['low', 'Réussite', 'lagoon'],
  ['tasks', 'Activités finies', 'orchard'],
  ['retry', 'À revoir', 'rust'],
];

function Pages({ slice, size, change, bottom }) {
  if (slice.count < 2) return null;
  return <nav className="roster-pager" aria-label={'Liste des élèves · ' + (bottom ? 'bas' : 'haut')}>
    <span role={bottom ? undefined : 'status'}>Élèves {slice.start + 1} à {slice.end} sur {size}</span>
    <div>
      <button type="button" className="study-tool" disabled={!slice.page} onClick={() => change(slice.page - 1)}>
        <ArrowLeft size={16} aria-hidden="true" />Précédente
      </button>
      <label>
        <span className="sr-only">Page des élèves</span>
        <select value={slice.page} onChange={event => change(Number(event.target.value))}>
          {Array.from({ length: slice.count }, (_, n) =>
            <option key={n} value={n}>{n + 1} / {slice.count}</option>)}
        </select>
      </label>
      <button type="button" className="study-tool" disabled={slice.page + 1 === slice.count} onClick={() => change(slice.page + 1)}>
        Suivante<ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  </nav>;
}

export default function ClassRoster({ students, order, sort, activeTask, onOpen, goBack }) {
  const [offset, setOffset] = useState(0);
  const title = useRef(null);
  useEffect(() => { setOffset(0); }, [order]);
  const slice = classPage(students, offset);
  const change = page => {
    setOffset(page);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  };
  return <>
    <div className="roster-intro">
      <div>
        <h3 ref={title} tabIndex={-1} className="font-display text-2xl">Liste des élèves</h3>
        <p className="text-sm leading-6 text-ink-700">Ouvre un pseudo pour voir son travail ou attribuer un groupe.</p>
      </div>
      <button type="button" className="study-tool" onClick={goBack}><ArrowUp size={15} aria-hidden="true" />Retour aux filtres</button>
    </div>
    <Pages slice={slice} size={students.length} change={change} />
    <div className="class-roster">
      <div className="class-head" role="group" aria-label="Trier la liste">
        {columns.map(([key, title, ink]) => {
          const active = order === key || (key === 'low' && order === 'high');
          const target = key === 'low' && order === 'low' ? 'high' : key;
          const Icon = order === 'low' || order === 'name' ? ArrowUp : ArrowDown;
          const direction = key === 'low' ? (target === 'low' ? ' croissante' : ' décroissante') : '';
          return <button key={key} type="button" data-topic={ink} aria-pressed={active}
            aria-label={'Trier par ' + title + direction} onClick={() => sort(target)}>
            {title}{active && <Icon aria-hidden="true" size={14} />}
          </button>;
        })}
      </div>
      {slice.rows.map(({ _id, username, group, work, summary: s }) => (
        <button type="button" key={_id} id={'pupil-' + _id} className="class-row" onClick={event => onOpen(_id, event.currentTarget)}>
          <span><b className="text-biogy-800">{username}</b>{group && <small>{group}</small>}{activeTask && work && <small>{work.count}/{work.steps.length} étapes</small>}</span>
          <span><small>Dernier travail</small>{dateLabel(s.latest?.updatedAt)}</span>
          <span data-topic="cobalt"><small>Cours vus</small>{s.courses}</span>
          <span data-topic="berry"><small>Quiz finis</small>{s.quizzes}</span>
          <span className="roster-score"><small>Réussite</small>
            {s.score === null ? <>—<span className="sr-only"> Aucun quiz terminé</span></> :
              <span title={s.correct + ' réponses justes sur ' + s.possible}>
                {percentageText(s.score)}<span className="sr-only"> · {s.correct} sur {s.possible}</span>
                <i aria-hidden="true" style={{ '--percent': s.score + '%' }} />
              </span>}
          </span>
          <span data-topic="orchard"><small>Activités finies</small>{s.done}</span>
          <span data-topic="rust"><small>À revoir</small>{s.retry.length > 0 ? <b className="roster-review">{s.retry.length}</b> : 0}</span>
          <ChevronRight className="shrink-0 text-biogy-700" size={17} aria-hidden="true" />
        </button>
      ))}
    </div>
    <Pages slice={slice} size={students.length} change={change} bottom />
    <p className="mt-4 max-w-4xl text-sm leading-6 text-ink-600">
      La réussite porte sur les derniers essais complets des quiz. Les activités incluent les TP envoyés. Les défis ont leur propre bilan.
      « À revoir » compte les ressources à retravailler. L’export concerne toute la sélection, même sur plusieurs pages.
    </p>
  </>;
}
