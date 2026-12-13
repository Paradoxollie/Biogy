import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardList, Clock3, Expand, GraduationCap, ListChecks, CircleHelp, Check, Target, SlidersHorizontal, BookA, MessagesSquare } from 'lucide-react';
import RichText, { Paragraphs, TermContext } from './RichText';
import { termKey } from '../../data/glossary';
import { curriculumLink } from '../../data/curriculumLink';
import LessonGlossary from './LessonGlossary';
import InteractiveFigure from './InteractiveFigure';
import { Block, LessonFigure } from './blocks';
import LessonIllustration from './LessonIllustration';
import GuidedActivity, { countActivityFigures } from './GuidedActivity';
import Review, { reviewSections } from './Review';
import QuizSession from '../QuizSession';
import { useProgress } from '../../context/ProgressContext';
import CompletedStep from '../CompletedStep';
import { catalog } from '../../services/progress';
import { taskProgress, readingPath } from '../../data/progressSummary';

/* -----------------------------------------------------------------------------
   Sommaire latéral : suit la section en cours de lecture
----------------------------------------------------------------------------- */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const elements = ids.map(id => document.getElementById(id)).filter(Boolean);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.max(168, window.innerHeight * .3);
      const current = elements.filter(node => node.getBoundingClientRect().top <= line).at(-1);
      setActive(current?.id || ids[0]);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ids.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

function Sommaire({ items, label, lesson, marked }) {
  const { search } = useLocation();
  const interactive = lesson?.course.parts.some(part => part.blocks.some(block => ['explore', 'scale', 'lineModel'].includes(block.type)));
  const shortcuts = <>{[
    ...(interactive ? [['#figure-interactive', SlidersHorizontal, 'Figure interactive']] : []),
    ['#copie-commentee', ClipboardList, 'Corriger une copie'],
  ].map(([hash, Icon, text]) => <Link key={hash} to={{ search, hash }}
    className="flex min-h-11 items-center gap-2 border-t border-surface-line py-2 text-sm font-medium text-biogy-800 hover:underline"
    onClick={event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      const panel = event.currentTarget.closest('.lesson-mobile-plan');
      if (panel) panel.open = false;
    }}><Icon size={16} aria-hidden="true" />{text}</Link>)}
    {lesson && <Link to={'/forum?cours=' + lesson.id} className="flex min-h-11 items-center gap-2 border-t border-surface-line py-2 text-sm font-medium text-biogy-800 hover:underline">
      <MessagesSquare size={16} aria-hidden="true" />Questions sur ce cours
    </Link>}
  </>;
  const active = useActiveSection(items.map((item) => item.id));
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === active));
  return (
    <>
    <details className="no-print lesson-mobile-plan lg:hidden">
      <summary className="cursor-pointer font-semibold text-ink-800">{lesson ? 'Plan et objectifs' : label}</summary>
      <nav aria-label={label} className="my-2">
        <ol className="divide-y divide-ink-900/10">
          {items.map((item, index) => <li key={item.id}>
            <Link className="flex min-h-11 items-center gap-2 py-2 text-sm text-biogy-800" to={{ search, hash: `#${item.id}` }}
              onClick={event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.currentTarget.closest('details').open = false;
              }}>
              {item.title}{marked?.includes(index) && <Check size={16} aria-label="Lue" />}
            </Link>
          </li>)}
        </ol>
      </nav>
      {lesson && <>{shortcuts}<LessonIntro lesson={lesson} /></>}
    </details>
    <nav aria-label={label} className="no-print sticky top-40 hidden max-h-[calc(100dvh-11rem)] overflow-y-auto lg:block">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-500">{label}</p>
      {marked?.length > 0 && <p className="mt-2 text-sm font-medium text-biogy-700">{marked.length}/{items.length} {marked.length === 1 ? 'partie lue' : 'parties lues'}</p>}
      <div className="relative mt-4">
        <span className="absolute left-[7px] top-1 h-[calc(100%-8px)] w-px bg-ink-900/10" aria-hidden="true" />
        <span
          className="absolute left-[7px] top-1 w-px bg-biogy-600 transition-[height] duration-300"
          style={{ height: `${((activeIndex + 1) / items.length) * 100}%` }}
          aria-hidden="true"
        />
        <ol className="space-y-1">
          {items.map((item, index) => {
            const current = item.id === active;
            return (
              <li key={item.id}>
                <Link
                  to={{ search, hash: `#${item.id}` }}
                  className={`group flex gap-3 rounded-md py-1.5 pr-2 text-[13.5px] leading-snug transition-colors ${current ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'}`}
                  aria-current={current ? 'location' : undefined}
                >
                  <span className={`relative mt-[3px] flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border transition-colors ${index <= activeIndex ? 'border-biogy-600 bg-biogy-600' : 'border-ink-900/25 bg-paper'}`}>
                    {current ? <span className="h-1.5 w-1.5 rounded-full bg-paper" /> : null}
                  </span>
                  <span className={current ? 'font-medium' : ''}>{item.title}</span>
                  {marked?.includes(index) && <Check className="mt-0.5 shrink-0 text-biogy-700" size={16} aria-label="Lue" />}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      {lesson && <div className="mt-3">{shortcuts}</div>}
      {lesson && <details className="border-t border-surface-line">
        <summary className="cursor-pointer py-3 text-sm font-semibold">Objectifs et prérequis</summary>
        <LessonIntro lesson={lesson} />
      </details>}
    </nav>
    </>
  );
}

/* -----------------------------------------------------------------------------
   Introduction : accroche, objectifs, prérequis
----------------------------------------------------------------------------- */
function LessonIntro({ lesson }) {
  const { objectives, prerequisites, duration, program } = lesson;
  const reference = curriculumLink(lesson.id);
  return <div className="space-y-4 pb-5 text-sm leading-6 text-ink-700">
    {duration && <p className="flex items-start gap-2"><Clock3 size={15} className="mt-1 shrink-0" />{duration}</p>}
    <div>
      <p className="flex items-center gap-2 font-semibold text-ink-900"><Target size={15} />Objectifs</p>
      <ul className="mt-1 list-disc space-y-1.5 pl-4 marker:text-biogy-600">
        {objectives?.map((objective, i) => <li key={i}><RichText text={objective} /></li>)}
      </ul>
    </div>
    {prerequisites?.length > 0 && <div>
      <p className="font-semibold text-ink-900">Avant de commencer</p>
      <ul className="mt-1 list-disc space-y-1.5 pl-4">{prerequisites.map((item, i) => <li key={i}><RichText text={item} /></li>)}</ul>
    </div>}
    {(program?.length > 0 || reference) && <details>
      <summary className="cursor-pointer font-semibold text-ink-900">Lien avec le programme</summary>
      {program?.map((item, i) => <p className="mt-2" key={i}><RichText text={item} /></p>)}
      {reference && <a className="mt-2 inline-block py-1 font-medium text-biogy-800 underline underline-offset-4"
        href={reference.url} target="_blank" rel="noopener noreferrer" title={reference.title}>
        Éduscol · {reference.code}, p. {reference.page} (PDF)<span className="sr-only">, nouvel onglet</span>
      </a>}
    </details>}
  </div>;
}

function Hook({ lesson, onOpenImage }) {
  const { hook } = lesson;
  if (!hook?.question) return null;
  const image = hook.image;
  const footer = [image?.provenance, hook.credit].filter(Boolean).join(' · ');
  return <div className={`lesson-hook ${image ? 'has-photo' : ''}`}>
    <div>
      <p className="font-display text-[1.42rem] italic leading-snug text-biogy-800 sm:text-[1.6rem]"><RichText text={hook.question} /></p>
      {hook.text && <Paragraphs text={hook.text} className="mt-2 leading-7 text-ink-700" />}
    </div>
    {image ? <figure>
      <button type="button" className="lesson-print-figure" onClick={() => onOpenImage({ src: image.src, alt: image.alt, title: hook.caption, footer, sourceUrl: image.url })}
        aria-label={`Agrandir l’illustration · ${image.alt}`}>
        <img src={image.small || image.src} alt={image.alt} width={image.width} height={image.height} decoding="async" />
        <span className="no-print"><Expand size={14} /></span>
      </button>
      {footer || hook.caption ? <figcaption>{[hook.caption, footer].filter(Boolean).join(' · ')}</figcaption> : null}
    </figure> : <LessonIllustration id={lesson.id} />}
  </div>;
}

/* -----------------------------------------------------------------------------
   Vue principale
----------------------------------------------------------------------------- */
const empty = [];
export default function LessonView({ lesson, storageId, onOpenImage }) {
  const parts = lesson.course?.parts || empty;
  const activities = lesson.guided?.activities || empty;
  const review = lesson.review || {};
  const reviewItems = reviewSections(review);

  const tabs = [
    parts.length && { id: 'cours', label: 'Le cours', short: 'Cours', icon: GraduationCap },
    activities.length && { id: 'guide', label: 'Activités guidées', short: 'Activités', icon: ClipboardList },
    reviewItems.length && { id: 'bilan', label: 'Fiche bilan', short: 'Bilan', icon: ListChecks },
    review.quiz?.length && { id: 'quiz', label: 'Quiz', short: 'Quiz', icon: CircleHelp },
  ].filter(Boolean);

  const [searchParams, setSearchParams] = useSearchParams();
  const { hash } = useLocation();
  const requested = hash === '#qcm' ? 'quiz' : searchParams.get('onglet');
  const activeTab = tabs.some((tab) => tab.id === requested) ? requested : tabs[0]?.id;
  const { records, track, task } = useProgress();
  const work = task?.lesson === lesson.id ? taskProgress(task, records) : null;
  const reading = work?.steps.find(s => s.id === 'course');
  const writing = work?.steps.find(s => s.id === 'guide');
  const dossier = catalog['reading:' + lesson.id];
  const courseKey = 'course:' + lesson.id;
  const marked = records[courseKey]?.marked || [];
  const quizRecord = records['quiz:' + lesson.id];
  useEffect(() => {
    if (activeTab === 'cours') track({ key: courseKey, open: true });
  }, [courseKey, track, activeTab]);
  const tabsRef = useRef(null);
  const [lookup, setLookup] = useState(null);
  const terms = useMemo(() => new Map(review.vocabulary?.map(({ term }) =>
    [termKey(term), () => setLookup(term)])), [review.vocabulary]);

  const setTab = (id, scroll = false) => {
    const next = new URLSearchParams(searchParams);
    next.set('onglet', id);
    next.delete('reprise');
    setSearchParams(next, { replace: true, preventScrollReset: true });
    if (scroll || tabsRef.current?.getBoundingClientRect().top < 88) {
      requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    }
  };

  const onTabKey = (event, index) => {
    let target;
    if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = tabs.length - 1;
    if (target === undefined) return;
    event.preventDefault();
    setTab(tabs[target].id);
    document.getElementById(`lesson-tab-${tabs[target].id}`)?.focus();
  };

  // Numérotation continue des figures (cours puis travail guidé) et des questions.
  const numbering = useMemo(() => {
    let figure = 1;
    const partFigures = parts.map((part) => {
      const starts = [];
      (part.blocks || []).forEach((block) => { starts.push(block.type === 'figure' ? figure++ : null); });
      return starts;
    });
    let question = 1;
    const activityStarts = activities.map((activity) => {
      const start = { figure, question };
      figure += countActivityFigures(activity);
      question += activity.questions?.length || 0;
      return start;
    });
    return { partFigures, activityStarts };
  }, [parts, activities]);

  const sommaire = {
    cours: parts.map((part, index) => ({ id: `partie-${index + 1}`, title: `${index + 1}. ${part.title}` })),
    guide: activities.map((activity, index) => ({ id: `activite-${index + 1}`, title: `Activité ${index + 1} · ${activity.title}` })),
    bilan: reviewItems,
  };

  const nextTab = tabs[tabs.findIndex((tab) => tab.id === activeTab) + 1];

  return (
    <div>
      <div ref={tabsRef} className="mt-2 sm:mt-4" />
      <div className="lesson-tabs sticky top-[70px] z-20 flex w-full items-center border-b border-surface-line bg-paper py-2">
        <div className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1" role="tablist" aria-label="Parties de la leçon">
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              id={`lesson-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`lesson-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onKeyDown={(event) => onTabKey(event, index)}
              onClick={() => setTab(tab.id)}
              className={`relative inline-flex flex-1 items-center justify-center min-h-11 gap-1.5 rounded-card px-1 py-2 text-[13px] font-semibold sm:gap-2 sm:flex-none sm:px-4 sm:text-sm ${selected ? 'bg-ink-900 text-paper' : 'text-ink-600 hover:text-ink-900'}`}
            >
              <Icon size={16} className="relative hidden sm:inline" aria-hidden="true" />
              <span className="relative hidden sm:inline">{tab.label}{tab.id === 'quiz' && ` · ${review.quiz.length}`}</span>
              <span className="relative sm:hidden">{tab.short}</span>
            </button>
          );
        })}
        </div>
        {activeTab !== 'quiz' && terms.size > 0 && <button className="glossary-button" type="button" aria-label="Lexique" title="Lexique"
          onClick={() => setLookup('')} aria-haspopup="dialog"><BookA size={18} /><span className="hidden min-[760px]:inline">Lexique</span></button>}
      </div>
      {lookup !== null && <LessonGlossary lesson={lesson} initial={lookup} onClose={() => setLookup(null)} />}

      {tabs.filter(tab => tab.id !== activeTab).map(tab => (
        <div key={tab.id} hidden role="tabpanel" id={`lesson-panel-${tab.id}`} aria-labelledby={`lesson-tab-${tab.id}`} />
      ))}
      <div className="lesson-grid mt-3 grid items-start gap-4 lg:mt-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
        {activeTab === 'quiz' ? (
          <div className="no-print hidden text-sm text-ink-600 lg:block">
            <h2 className="font-display text-2xl text-ink-900">Quiz du cours</h2>
            <p className="mt-2 leading-6">{review.quiz.length} questions. Vérifie chaque réponse, puis reprends tes erreurs.</p>
            {quizRecord?.attempts > 0 && <p className="mt-3 font-semibold text-biogy-800">Dernier score · {quizRecord.last}/{quizRecord.total}</p>}
          </div>
        ) : <Sommaire key={activeTab} lesson={activeTab === 'cours' ? lesson : null} marked={activeTab === 'cours' ? marked : null} items={sommaire[activeTab] || []} label={activeTab === 'cours' ? 'Plan du cours' : activeTab === 'guide' ? 'Activités' : 'Bilan'} />}

        <div className="min-w-0">
          {activeTab === 'cours' && (
            <TermContext.Provider value={terms}>
            <div id="lesson-panel-cours" role="tabpanel" aria-labelledby="lesson-tab-cours" className="max-w-3xl space-y-10 sm:space-y-14">
              <Hook lesson={lesson} onOpenImage={onOpenImage} />
              {lesson.course.intro ? <Paragraphs text={lesson.course.intro} className="text-[17px] leading-[1.8] text-ink-700" /> : null}
              {parts.map((part, partIndex) => (
                <section key={partIndex} id={`partie-${partIndex + 1}`} data-jump={hash === '#partie-' + (partIndex + 1) || undefined} className="scroll-mt-[4.5rem]" tabIndex={-1}>
                  <header className="part-heading border-b border-ink-900/15 pb-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-biogy-700">
                      Partie {partIndex + 1}
                      {work?.part === partIndex + 1 && <span className="no-print"> · Travail de la classe</span>}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-[450] leading-[1.12] tracking-tight text-ink-900">
                      <span className="mark-pencil-static">{part.title}</span>
                    </h2>
                  </header>
                  {part.intro ? <Paragraphs text={part.intro} className="mt-5 text-[17px] italic leading-[1.8] text-ink-700" /> : null}
                  {(part.blocks || []).map((block, blockIndex) => {
                    if (['explore', 'scale', 'lineModel'].includes(block.type)) return <InteractiveFigure key={blockIndex} block={block} lessonId={lesson.id}
                      assigned={work?.steps.some(step => step.id === 'figure')} next={work && <CompletedStep work={work} />} />;
                    return <Block key={blockIndex} block={block} lessonId={lesson.id} location={'Partie ' + (partIndex + 1)}
                      figureNumber={numbering.partFigures[partIndex][blockIndex]} onOpenImage={onOpenImage} />;
                  })}
                  <button type="button" className="no-print btn-secondary mt-6" aria-pressed={marked.includes(partIndex)}
                    onClick={() => track({ key: courseKey, index: partIndex, checked: !marked.includes(partIndex) })}>
                    <Check size={16} aria-hidden="true" />{marked.includes(partIndex) ? 'Partie lue' : 'Marquer cette partie comme lue'}
                  </button>
                  {reading?.done && (work.part || parts.length) === partIndex + 1 && <CompletedStep work={work} />}
                </section>
              ))}
              {dossier && <aside id="fiche-lecture" tabIndex={-1} className="no-print border-y border-surface-line py-5">
                <p className="eyebrow">Fiche de lecture · {dossier.source}</p>
                <h2 className="mt-2 font-display text-2xl">{dossier.title}</h2>
                <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-biogy-800 hover:underline" to={readingPath(lesson.id)}>
                  Ouvrir le dossier et les trois questions <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </aside>}
            </div>
            </TermContext.Provider>
          )}

          {activeTab === 'guide' && (
            <div id="lesson-panel-guide" role="tabpanel" aria-labelledby="lesson-tab-guide" className="space-y-16">
              {lesson.guided.intro ? (
                <div className="flex max-w-3xl gap-3 rounded-frame border border-ink-900/10 bg-paper-50 p-5">
                  <BookOpen size={20} className="mt-0.5 shrink-0 text-biogy-700" />
                  <Paragraphs text={lesson.guided.intro} className="text-[15.5px] leading-7 text-ink-700 [&+p]:mt-2" />
                </div>
              ) : null}
              {activities.map((activity, index) => (
                <GuidedActivity
                  key={index}
                  activity={activity}
                  index={index}
                  lessonId={storageId}
                  figureStart={numbering.activityStarts[index].figure}
                  questionStart={numbering.activityStarts[index].question}
                  onOpenImage={onOpenImage}
                  assigned={work?.activity === index + 1}
                >
                  {writing?.done && (work.activity || activities.length) === index + 1 && <CompletedStep work={work} />}
                </GuidedActivity>
              ))}
            </div>
          )}

          {activeTab === 'quiz' && (
            <div id="lesson-panel-quiz" role="tabpanel" aria-labelledby="lesson-tab-quiz" className="max-w-3xl">
              <div id="qcm" className="scroll-mt-28" />
              <QuizSession items={review.quiz} progressKey={`quiz:${lesson.id}`} coursePath={`/apprendre/${storageId}`} />
            </div>
          )}

          {activeTab === 'bilan' && (
            <div id="lesson-panel-bilan" role="tabpanel" aria-labelledby="lesson-tab-bilan" className="max-w-4xl">
              <Review review={review} lessonId={storageId} />
            </div>
          )}

          {nextTab ? (
            <div className="no-print mt-16 flex justify-end border-t border-ink-900/10 pt-6">
              <button type="button" onClick={() => setTab(nextTab.id, true)} className="btn-primary px-6">
                Suite · {nextTab.label} <ArrowRight size={16} className="btn-arrow" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export { LessonFigure };
