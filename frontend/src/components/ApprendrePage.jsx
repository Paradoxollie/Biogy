import React from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, GraduationCap } from 'lucide-react';
import { getCourseLevels, getCourseReferencesForLevel } from '../data/stlCurriculum';
import { learningPathIndex, learningPathUrl } from '../data/learningPathIndex';
import { progressSummary } from '../data/progressSummary';
import { practicePlan, recallPlan } from '../data/practicePlan';
import { useProgress } from '../context/ProgressContext';
import CourseSearch from './CourseSearch';
import DailyLink from './DailyLink';
import './library.css';

const levels = getCourseLevels();

function PracticeLink({ level }) {
  const { records, ready } = useProgress();
  if (!ready) return null;
  const summary = progressSummary({ records }, level);
  const plan = practicePlan(summary, level);
  const recall = recallPlan(summary, level);
  return <>
  {recall.count > 0 && <Link to={recall.path} className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-biogy-800 underline underline-offset-4">
    Qu’ai-je retenu ? · {recall.count} {recall.count === 1 ? 'question à vérifier' : 'questions à vérifier'} <ArrowRight size={16} />
  </Link>}
  {plan.count > 0 && <Link to={plan.path} className="practice-link mb-6 flex flex-wrap items-center justify-between gap-3 rounded-frame bg-biogy-50 px-5 py-4 text-biogy-900 hover:bg-biogy-100">
    <span>
      <b className="font-semibold">{plan.count === 1 ? 'Une erreur à reprendre' : plan.count + ' erreurs à reprendre'}</b>
      <span className="mt-1 block text-sm text-ink-700">{plan.topics > 1 ? 'Une séance qui mélange les questions de plusieurs quiz.' : 'Revois seulement les questions que tu as manquées.'}</span>
    </span>
    <span className="inline-flex items-center gap-2 text-sm font-semibold">Revoir {plan.queue.length === 1 ? 'la question' : plan.queue.length + ' questions'} <ArrowRight size={16} /></span>
  </Link>}
  </>;
}

export default function ApprendrePage({ quiz = false }) {
  const { levelId } = useParams();
  const [params] = useSearchParams();
  const selected = levels.find(level => level.id === (levelId || params.get('niveau')));
  if (levelId && !selected) return <Navigate to="/apprendre" replace />;
  const heading = selected ? selected.title : 'STL';
  const visible = selected ? [selected] : levels;
  const references = [...new Set(visible.flatMap(getCourseReferencesForLevel))];
  return <div className="page library">
    <header className="library-heading">
      <div>
        <h1 className="font-display text-display-lg">{quiz ? 'Quiz' : 'Cours'} <em className="accent-italic">{heading}</em></h1>
        <p className="mt-1 leading-6 text-ink-600">
          {quiz ? 'Choisis un quiz, reprends une série en cours ou corrige tes erreurs.' : 'Choisis un thème ou cherche directement une notion.'}
        </p>
      </div>
      {quiz ? <DailyLink level={selected?.id} /> : selected?.id === 'terminale' ? <Link to="/bac/synthese" className="btn-secondary"><GraduationCap size={17} /><span className="hidden sm:inline">Synthèse et bac blanc</span><span className="sm:hidden">Synthèse</span></Link>
        : <Link to="/progression" className="btn-secondary">
          <span className="hidden sm:inline">Ma progression</span><span className="sm:hidden">Progression</span> <ArrowRight size={16} />
        </Link>}
    </header>

    {quiz && <PracticeLink level={selected?.id || ''} />}
    <CourseSearch quiz={quiz} selected={selected} levels={levels} />

    <section className="mt-12 border-t border-surface-line pt-7" aria-labelledby="guided-paths">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="guided-paths" className="font-display text-3xl">Travailler une méthode</h2>
        {quiz && <div className="flex flex-wrap gap-3">
          <Link className="btn-secondary" to={'/revisions?niveau=' + (selected?.id || 'premiere')}>Révisions par méthode <ArrowRight size={16} /></Link>
          {selected?.id !== 'premiere' && <Link className="btn-secondary" to="/bac/synthese">Synthèse et bac blanc <GraduationCap size={16} /></Link>}
        </div>}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {learningPathIndex.map((path) => (
          <article key={path.id} className="card p-5">
            <h3 className="font-display text-2xl">{path.title}</h3>
            <p className="mt-1 text-sm leading-6 text-ink-700">{path.need}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {visible.map((level) => <Link key={level.id} className="btn-secondary text-sm" to={learningPathUrl(level.id, path.id)} aria-label={`${path.title} en ${level.title}`}>{level.shortTitle}<ArrowRight size={14} /></Link>)}
            </div>
          </article>
        ))}
      </div>
    </section>
    {!!references.length && <details className="mt-7 border-y border-surface-line">
      <summary className="cursor-pointer py-4 font-semibold">Programmes et ressources de référence</summary>
      <ul className="grid gap-2 pb-4 md:grid-cols-2">
        {references.map(ref => <li key={ref.id}>
          <a href={ref.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 text-sm text-biogy-800 hover:underline">
            {ref.source} · {ref.title}<ArrowUpRight size={15} className="shrink-0" /><span className="sr-only">(nouvel onglet)</span>
          </a>
        </li>)}
      </ul>
    </details>}
  </div>;
}
