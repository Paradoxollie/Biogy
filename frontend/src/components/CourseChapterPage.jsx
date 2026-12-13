import React, { lazy, Suspense, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { ChevronRight as FaAngleRight, BookOpen as FaBookOpen, CircleHelp } from 'lucide-react';

import {
  getCourseChapter,
  getCourseLesson,
  resolveCourseSelection,
} from '../data/stlCurriculum';

import { courseIndex } from '../data/courseIndex';
import { identifyTopic } from '../data/studyTopics';
import { forCourse } from '../../../backend/learning/formulas.mjs';
import './topic-colors.css';
import StudyToolbar from './StudyToolbar';
import LazyLesson from './lesson/LazyLesson';
import './lesson/lesson.css';
import { workshopIndex } from '../data/workshopIndex';

const ChapterContent = lazy(() => import('./LegacyChapter'));
const ImageLightbox = lazy(() => import('./lesson/ImageLightbox'));

const LEVEL_STYLES = {
  premiere: {
    pill: 'pill-biogy',
    accent: 'text-biogy-700',
    dot: 'bg-biogy-500',
  },
  terminale: {
    pill: 'pill-ink',
    accent: 'text-ink-800',
    dot: 'bg-ink-600',
  },
};

// -----------------------------------------------------------------------------
function ChapterLessons({ level, chapter }) {
  if (!chapter.lessons?.length) return null;
  return (
    <section className="mt-8" aria-labelledby="lessons-heading">
      <h2 id="lessons-heading" className="font-display text-xl text-ink-900">Au sommaire</h2>
      <ul className="mt-3 divide-y divide-surface-line border-y border-surface-line">
        {chapter.lessons.map((lesson) => {
          const path = `/apprendre/${level.id}/${chapter.id}/${lesson.id}`;
          return <li key={lesson.id} className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
            <div className="max-w-3xl">
              <h3 className="font-semibold leading-snug text-ink-900">
                <span className="mr-3 font-mono text-sm font-medium text-biogy-700">{lesson.code}</span>
                {lesson.content ? <Link className="link-draw" to={path}>{lesson.title}</Link> : lesson.title}
              </h3>
              {lesson.summary && <p className="mt-1.5 text-sm leading-6 text-ink-600">{lesson.summary}</p>}
            </div>
            {lesson.content ? <div className="no-print flex shrink-0 gap-2">
              <Link className="btn-primary" to={path} aria-label={'Cours · ' + lesson.title}><FaBookOpen size={16} />Cours</Link>
              <Link className="btn-secondary" to={path + '?onglet=quiz'} aria-label={'Quiz · ' + lesson.title}><CircleHelp size={16} />Quiz</Link>
            </div> : <span className="text-sm text-ink-600">À venir</span>}
          </li>;
        })}
      </ul>
    </section>
  );
}

function ChapterOutline({ chapter }) {
  const hasLessons = Boolean(chapter.lessons?.length);
  return (
    <div className="mt-10 space-y-6">
      <section className="card p-6 md:p-8">
        <p className="section-eyebrow">Structure du chapitre</p>
        <h2 className="mt-3 font-display text-xl text-ink-900">{chapter.title}</h2>
        <p className="mt-3 text-ink-600 leading-relaxed">{chapter.summary}</p>
        {chapter.skills?.length ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {chapter.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-pill border border-surface-line bg-surface px-3 py-1 text-xs font-medium text-ink-700"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      <section className="card-flat p-6 md:p-8">
        <h2 className="font-display text-lg text-ink-900">
          {hasLessons ? 'Organisation du chapitre' : 'Cours complet'}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          {hasLessons
            ? "Ce chapitre officiel regroupe plusieurs sous-parties. Ouvre celle qui t'intéresse ci-dessus pour travailler le contenu détaillé."
            : "Cette page est créée pour garder une structure claire par chapitre. Le cours détaillé sera ajouté dans le même format que les chapitres déjà rédigés."}
        </p>
      </section>
    </div>
  );
}

function CourseChapterPage() {
  const { levelId, chapterId, lessonId } = useParams();
  const { search, hash } = useLocation();
  const [activeImage, setActiveImage] = useState(null);
  const resolved = resolveCourseSelection(levelId, chapterId, lessonId, { search, hash });

  if (resolved.redirected) {
    const target = resolved.lessonId
      ? `/apprendre/${resolved.levelId}/${resolved.chapterId}/${resolved.lessonId}`
      : `/apprendre/${resolved.levelId}/${resolved.chapterId}`;
    return <Navigate to={{ pathname: target, search, hash }} replace />;
  }

  const result = getCourseChapter(resolved.levelId, resolved.chapterId);
  if (!result) return <Navigate to="/apprendre" replace />;

  const { level, chapter } = result;
  const style = LEVEL_STYLES[level.id] || LEVEL_STYLES.premiere;
  const lesson =
    getCourseLesson(level.id, chapter.id, resolved.lessonId) ||
    (!resolved.lessonId && chapter.lessons?.length === 1 ? chapter.lessons[0] : null);
  if (resolved.lessonId && !lesson) return <Navigate to={`/apprendre/${level.id}/${chapter.id}`} replace />;
  const contentItem = lesson || (chapter.content ? chapter : null);
  const entry = courseIndex.find(item => item.id === contentItem?.id && item.content);
  const topic = entry && identifyTopic(entry);
  const formulaCount = entry && forCourse(entry.id).length;
  const chapterPath = `/apprendre/${level.id}/${chapter.id}`;
  const coursePath = lesson ? `${chapterPath}/${lesson.id}` : chapterPath;
  const workshops = workshopIndex.filter((workshop) => workshop.course.path === coursePath);
  const tab = hash === '#qcm' ? 'quiz' : new URLSearchParams(search).get('onglet');
  const quizTab = tab === 'quiz';
  const printTitle = quizTab ? 'Quiz' : tab === 'guide' ? 'Activités guidées' : tab === 'bilan' ? 'Fiche bilan' : 'Cours';
  const nextLesson = lesson && chapter.lessons[chapter.lessons.indexOf(lesson) + 1];

  return (
    <div className="page lesson-reader pb-8" data-topic={topic?.color}>
      <div className="lesson-context">
      <nav className="no-print flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-ink-500" aria-label="Fil d’Ariane">
        <Link to={quizTab ? '/quiz' : '/apprendre'} className="link-draw hover:text-ink-900">{quizTab ? 'Quiz' : 'Cours'}</Link>
        <span className="text-ink-300">/</span>
        <Link to={quizTab ? '/quiz?niveau=' + level.id : '/apprendre/' + level.id} className="link-draw hover:text-ink-900">{level.title}</Link>
        <span className="text-ink-300">/</span>
        {lesson && chapter.lessons.length > 1 ? <Link to={chapterPath} className="link-draw">{chapter.code}</Link> : <span>{chapter.code}</span>}
        {lesson ? (
          <>
            <span className="text-ink-300">/</span>
            <span className="text-ink-800">{lesson.code}</span>
          </>
        ) : null}
      </nav>
      {contentItem?.content && <StudyToolbar id={contentItem.id} path={coursePath} title={contentItem.title} levelTitle={level.title} />}
      </div>
      <header className="lesson-heading">
        {topic && <Link className="lesson-topic-return no-print" to={(quizTab ? '/quiz?niveau=' + level.id + '&theme=' : '/apprendre/' + level.id + '?theme=') + topic.id}>
          {topic.label}
        </Link>}
        <div className="print-heading hidden print:flex">
          <span>{level.title} · {lesson?.code || chapter.code}</span>
          <span><span className="print-title">{printTitle}</span><span className="print-case-title hidden">Copie à corriger</span><span className="print-figure-title hidden">Lecture de figure</span><span className="print-key"> · Corrigé</span></span>
        </div>
        <h1 className="font-display font-medium leading-[1.12] tracking-tight text-ink-900">{lesson?.title || chapter.title}</h1>
        {(!contentItem || !tab || tab === 'cours') &&
          (lesson?.summary || chapter.summary) && <p className="mt-1.5 max-w-3xl leading-7 text-ink-700">{lesson?.summary || chapter.summary}</p>}
        {tab !== 'bilan' && <div className="print-identity hidden print:flex" data-case-only={!quizTab && tab !== 'guide' || undefined}>
          <span>Pseudo</span><span>Classe</span><span>Date</span>
        </div>}
      </header>

      {!!formulaCount && !quizTab && <Link to={'/formules?cours=' + entry.id} className="lesson-formulas no-print">
        <span aria-hidden="true">ƒ</span> {formulaCount === 1 ? 'La formule du cours' : 'Les formules du cours (' + formulaCount + ')'} <FaAngleRight size={15}/>
      </Link>}

      {!lesson && <ChapterLessons level={level} chapter={chapter} />}

      {contentItem?.content?.version === 2 ? (
        <LazyLesson key={contentItem.id} id={contentItem.content.id} storageId={`${level.id}/${chapter.id}${lesson ? `/${lesson.id}` : ''}`} onOpenImage={setActiveImage} />
      ) : contentItem?.content ? (
        <ChapterContent key={contentItem.id} chapter={contentItem} style={style} onOpenImage={setActiveImage} />
      ) : !chapter.lessons?.length ? (
        <ChapterOutline chapter={chapter} />
      ) : null}

      {workshops.map((workshop) => (
        <Link key={workshop.id} to={`/laboratoire/entrainement/${workshop.id}`} className="no-print group mt-5 flex items-center justify-between gap-4 rounded-frame border border-biogy-600/25 bg-biogy-50 px-5 py-4">
          <span><span className="block text-xs font-medium text-biogy-800">Atelier associé · {workshop.duration}</span><span className="mt-1 block font-semibold text-ink-900">{workshop.title}</span></span>
          <FaAngleRight aria-hidden="true" className="text-biogy-700" />
        </Link>
      ))}

      {contentItem?.content && <nav aria-label="Poursuivre la lecture" className="no-print mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ink-900/15 pt-5">
        <Link to={lesson && chapter.lessons.length > 1 ? chapterPath : `/apprendre/${level.id}`} className="btn-secondary"><FaAngleRight className="rotate-180" />{lesson && chapter.lessons.length > 1 ? 'Sommaire du chapitre' : `Sommaire de ${level.title}`}</Link>
        <Link to={`/revisions?niveau=${level.id}&mode=cartes&cours=${contentItem.id}`} className="btn-secondary">Réviser avec les cartes de ce cours</Link>
        {nextLesson?.content && <Link to={`${chapterPath}/${nextLesson.id}`} className="text-sm font-semibold text-biogy-800">Leçon suivante · {nextLesson.title} →</Link>}
      </nav>}

      {activeImage && <Suspense fallback={<p role="status">Ouverture de l’image…</p>}>
        <ImageLightbox image={activeImage} onClose={() => setActiveImage(null)} />
      </Suspense>}
    </div>
  );
}

export default CourseChapterPage;
