import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getCourseLevels } from '../data/stlCurriculum';
import CourseSearch from './CourseSearch';
import StudyDashboard from './StudyDashboard';
import { FocusImage } from './ui/motion';
import { LEVEL_VISUALS } from '../data/visuals';
import { learningPathIndex, learningPathUrl } from '../data/learningPathIndex';

const LEVEL_COPY = {
  premiere: 'Nutrition, reproduction, biomolécules et premières mesures au laboratoire.',
  terminale: 'Enzymes, immunité, technologies d’analyse et conduite d’un projet.',
};

function ApprendrePage() {
  const levels = getCourseLevels();
  return (
    <div className="page pb-12 pt-8 md:pb-16 md:pt-12">
      <header className="border-b border-ink-900/15 pb-6">
        <p className="eyebrow">Apprendre</p>
        <h1 className="mt-4 font-display text-display-xl text-ink-900">Les cours de <span className="accent-italic">STL</span></h1>
        <p className="mt-3 max-w-2xl text-[17px] leading-7 text-ink-700">
          Ouvre le sommaire de ta classe ou recherche directement la notion que tu veux travailler.
        </p>
      </header>

      <nav className="mt-6 grid gap-3 md:grid-cols-2 md:gap-5" aria-label="Sommaires par niveau">
        {levels.map((level) => (
          <Link key={level.id} to={`/apprendre/${level.id}`} className="card group grid grid-cols-[5.5rem_1fr_auto] items-stretch overflow-hidden transition-colors hover:border-biogy-700 sm:grid-cols-[8rem_1fr_auto]">
            <FocusImage image={LEVEL_VISUALS[level.id]} className="min-h-28" parallax={0} priority sizes="128px" />
            <div className="self-center py-4 pl-4 sm:py-5 sm:pl-5">
              <h2 className="font-display text-[1.65rem] leading-tight text-ink-900 sm:text-3xl">{level.title}</h2>
              <p className="mt-1.5 text-sm leading-5 text-ink-600">{LEVEL_COPY[level.id] || level.intro}</p>
            </div>
            <ArrowRight size={18} aria-hidden="true" className="mx-3 self-center text-biogy-700 sm:mx-5" />
          </Link>
        ))}
      </nav>

      <CourseSearch />
      <section className="mt-8 border-t border-surface-line pt-6" aria-labelledby="guided-paths">
        <h2 id="guided-paths" className="font-display text-3xl text-ink-900">Travailler une méthode</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {learningPathIndex.map((path) => (
            <article key={path.id} className="card p-5">
              <h3 className="font-display text-xl text-ink-900">{path.title}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-700">{path.need}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {levels.map((level) => <Link key={level.id} className="btn-secondary text-sm" to={learningPathUrl(level.id, path.id)} aria-label={`${path.title} en ${level.title}`}>{level.shortTitle}<ArrowRight size={14} aria-hidden="true" /></Link>)}
              </div>
            </article>
          ))}
        </div>
      </section>
      <div className="mt-6 empty:hidden"><StudyDashboard /></div>
    </div>
  );
}

export default ApprendrePage;
