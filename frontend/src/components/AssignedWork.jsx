import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Check, ChevronRight } from 'lucide-react';
import { taskDate } from '../data/progressSummary';
import './assigned-work.css';

export default function AssignedWork({ work }) {
  return <section id="travail" className="assigned-work" aria-labelledby="assignment-title">
    <div className="assignment-head">
      <div>
        <p className="flex items-center gap-2 text-sm font-medium text-biogy-800"><BookOpenCheck size={18} />Travail de la classe</p>
        <h2 className="mt-2 font-display text-[1.65rem] font-medium leading-tight" id="assignment-title">{work.course.title}</h2>
        <p className="mt-1 text-sm text-ink-700">{work.course.levelTitle} · {work.course.code} · {taskDate(work.due)}</p>
      </div>
      <p className="assignment-count" role="status">{work.finished ? <><Check size={16} />Travail terminé</> :
        <>{work.count}/{work.steps.length} {work.steps.length === 1 ? 'étape' : 'étapes'}</>}</p>
    </div>
    <ol>
      {work.steps.map((step, index) => {
        const next = step === work.next;
        const waiting = step.id === 'retry' && !work.steps.find(s => s.id === 'quiz')?.done;
        const Element = waiting ? 'div' : Link;
        return <li key={step.id}>
          <Element {...(waiting ? {} : { to: step.path })} className={'assignment-step' + (next ? ' is-next' : '')}>
            <span className={'assignment-number' + (step.done ? ' is-done' : '')} aria-hidden="true">{step.done ? <Check size={16} /> : index + 1}</span>
            <span><span className="sr-only">{step.done ? 'Terminé. ' : next ? 'Prochaine étape. ' : ''}</span>
              <b className="font-semibold">{step.title}</b><span className="assignment-detail">{step.detail}</span></span>
            {!waiting && (next ? <ArrowRight size={19} /> : <ChevronRight size={17} />)}
          </Element>
        </li>;
      })}
    </ol>
    <p className="mt-3 text-sm leading-6 text-ink-700">{work.finished ? 'Tu as terminé toutes les étapes demandées. Tu peux continuer à t’entraîner.' :
      work.next.id === 'course' && !work.part ? 'Après chaque partie, choisis « Marquer cette partie comme lue ». Si tu as déjà tout lu, utilise la coche en haut du cours.' : work.next.help}</p>
  </section>;
}
