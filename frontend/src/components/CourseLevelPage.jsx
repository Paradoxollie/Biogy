import React from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, GraduationCap } from 'lucide-react';
import { getCourseLevel, getCourseReferencesForLevel } from '../data/stlCurriculum';
import { FocusImage } from './ui/motion';
import { LEVEL_VISUALS } from '../data/visuals';

const LEVEL_LEAD = {
  premiere: 'Retrouve les notions de biochimie-biologie et les méthodes de biotechnologies vues en classe.',
  terminale: 'Relie les mécanismes du vivant aux résultats de laboratoire et prépare ton projet technologique.',
};

const SECTION_LABELS = {
  'biotechnologies-transversal': 'Travail au laboratoire',
  'biotechnologies-fondamentaux': 'Techniques de biotechnologies',
  'biochimie-biologie-thematiques': 'Nutrition et reproduction',
  'biochimie-biologie-transversaux': 'Cellules, molécules et méthodes',
  'partie-s': 'Mécanismes du vivant',
  'partie-t': 'Technologies',
  'partie-l': 'Laboratoire et projet',
};

function ChapterRow({ levelId, chapter }) {
  const lessons = chapter.lessons || [];
  const written = lessons.filter((lesson) => lesson.content).length;
  const hasContent = Boolean(chapter.content || written);
  return (
    <li>
      <Link to={`/apprendre/${levelId}/${chapter.id}`}
        className="group grid grid-cols-[2.4rem_minmax(0,1fr)_1rem] items-start gap-3 border-b border-surface-line px-1 py-4 transition-colors hover:bg-paper-50 sm:grid-cols-[3.5rem_minmax(0,1fr)_1.2rem] sm:gap-4 sm:px-4">
        <span className="mt-0.5 flex min-h-7 items-center justify-center rounded border border-ink-900/15 bg-paper-50 px-1 font-mono text-xs font-medium text-ink-700">{chapter.code}</span>
        <span>
          <span className="block font-display text-[1.4rem] leading-tight text-ink-900 group-hover:text-biogy-700">{chapter.title}</span>
          {chapter.summary && <span className="mt-1.5 block text-sm leading-6 text-ink-600">{chapter.summary}</span>}
          {lessons.length > 1 && written > 0 && (
            <span className="mt-2 block text-xs font-medium text-biogy-700">
              {written < lessons.length ? `${written} sur ${lessons.length}` : written} leçon{written > 1 ? 's' : ''} disponible{written > 1 ? 's' : ''}
            </span>
          )}
          {!hasContent && <span className="pill-neutral mt-2">En préparation</span>}
        </span>
        <ArrowRight size={16} aria-hidden="true" className="mt-1 text-biogy-700" />
      </Link>
    </li>
  );
}

function CourseLevelPage() {
  const { levelId } = useParams();
  const [params, setParams] = useSearchParams();
  const level = getCourseLevel(levelId);
  if (!level) return <Navigate to="/apprendre" replace />;

  const references = getCourseReferencesForLevel(level);
  const selected = level.sections.find((section) => section.id === params.get('theme'));
  const sections = selected ? [selected] : level.sections;
  const chapterCount = sections.reduce((total, section) => total + section.chapters.length, 0);

  function chooseSection(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('theme', id);
    else next.delete('theme');
    setParams(next, { preventScrollReset: true });
  }

  return (
    <div className="page pb-12 pt-6 md:pb-16 md:pt-8">
      <Link to="/apprendre" className="group inline-flex min-h-11 items-center gap-2 text-sm text-ink-700">
        <ArrowLeft size={16} aria-hidden="true" /><span className="link-draw">Tous les cours</span>
      </Link>
      <header className="mt-3 grid items-center gap-4 border-y border-ink-900/15 py-5 sm:grid-cols-[1fr_30%] sm:gap-8">
        <div>
          <p className="eyebrow">Sommaire des cours</p>
          <h1 className="mt-3 font-display text-display-xl text-ink-900"><span className="accent-italic">{level.shortTitle}</span> STL</h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-7 text-ink-700">{LEVEL_LEAD[level.id] || level.intro}</p>
          {level.id === 'terminale' && (
            <Link to="/bac" className="btn-secondary mt-4">
              <GraduationCap size={17} aria-hidden="true" />Dossiers d’entraînement au bac<ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
        <FocusImage image={LEVEL_VISUALS[level.id]} className="hidden aspect-[2/1] rounded-frame sm:block" parallax={0} priority sizes="(min-width: 640px) 25vw, 1px" />
      </header>

      <fieldset className="mt-6 min-w-0">
        <legend className="text-sm font-semibold text-ink-800">Filtrer les chapitres par thème</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {[{ id: '', title: 'Tous les thèmes' }, ...level.sections].map(({ id, title }) => {
            const active = (selected?.id || '') === id;
            return (
              <button
                type="button" key={id} aria-pressed={active} onClick={() => chooseSection(id)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-pill border px-3.5 py-2 text-left text-sm font-medium leading-tight transition-colors ${active
                  ? 'border-ink-900 bg-ink-900 text-paper'
                  : 'border-surface-line bg-white text-ink-700 hover:border-biogy-700 hover:text-biogy-700'}`}
              >
                {active && <Check size={15} aria-hidden="true" className="shrink-0" />}
                {SECTION_LABELS[id] || title}
              </button>
            );
          })}
        </div>
      </fieldset>

      <p className="mt-6 text-sm text-ink-600" role="status" aria-atomic="true">
        {chapterCount} chapitre{chapterCount > 1 ? 's' : ''}{selected ? ` · ${SECTION_LABELS[selected.id] || selected.title}` : ' au sommaire'}
      </p>
      <div className="mt-4 space-y-8 md:space-y-12">
        {sections.map((section) => (
          <section key={section.id} aria-labelledby={`section-${section.id}`} className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:gap-10">
            <h2 id={`section-${section.id}`} className="border-t-2 border-biogy-700 pt-3 font-display text-[1.65rem] leading-tight text-ink-900 lg:sticky lg:top-24 lg:pt-4 lg:text-[1.9rem]">{section.title}</h2>
            <ul className="border-t border-surface-line">
              {section.chapters.map((chapter) => <ChapterRow key={chapter.id} levelId={level.id} chapter={chapter} />)}
            </ul>
          </section>
        ))}
      </div>

      {references?.length > 0 && (
        <details className="mt-10 rounded-card border border-surface-line bg-white px-4 sm:px-6">
          <summary className="cursor-pointer py-4 text-sm font-semibold text-ink-800">Programmes et ressources de référence</summary>
          <ul className="grid gap-2 border-t border-surface-line py-4 md:grid-cols-2">
            {references.map((reference) => (
              <li key={reference.id}>
                <a href={reference.url} target="_blank" rel="noopener noreferrer"
                  className="group flex min-h-11 items-start justify-between gap-2 rounded-card p-2 text-sm text-ink-700 hover:bg-paper-50">
                  <span><span className="font-medium">{reference.source}</span> · {reference.title}<span className="sr-only"> (nouvel onglet)</span></span>
                  <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-biogy-700" />
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default CourseLevelPage;
