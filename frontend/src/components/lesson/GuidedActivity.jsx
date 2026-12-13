import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Check, CheckCircle2, Lightbulb, PenLine, X } from 'lucide-react';
import RichText, { Paragraphs } from './RichText';
import { Block, LessonFigure } from './blocks';
import { readStorage, studentStorageKey, writeStorage } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';
import './guided-activity.css';

function useDraft(storageKey) {
  const [value, setValue] = useState(() => {
    const restored = readStorage(storageKey, '');
    return typeof restored === 'string' ? restored : '';
  });
  const [saved, setSaved] = useState(true);
  const update = (next) => {
    setValue(next);
    setSaved(writeStorage(storageKey, next || null));
  };
  return [value, update, saved];
}

function Question({ question, number, storageKey, lessonId, showDocuments }) {
  const { track, records } = useProgress();
  const key = 'guide:' + lessonId.split('/').at(-1);
  const completed = records[key]?.marked?.includes(number - 1);
  const fieldId = useId();
  const field = useRef(null);
  const [open, setOpen] = useState(null);
  const [draft, setDraft, saved] = useDraft(storageKey);
  const [writing, setWriting] = useState(Boolean(draft));
  const toggle = (panel) => setOpen((current) => (current === panel ? null : panel));
  return (
    <li id={`question-${number}`} tabIndex={-1} className="scroll-mt-40 border-t border-ink-900/10 py-5 first:border-t-0">
      <div className="guide-question flex gap-4">
        <div className="guide-question-meta">
          <span className="mt-0.5 shrink-0 font-mono text-[13px] font-medium text-biogy-700">Q{number}</span>
          {completed && <span className="no-print guide-written"><Check size={14} aria-hidden="true" /> Rédigée</span>}
          {showDocuments && <button className="no-print" type="button" aria-haspopup="dialog"
            aria-label={'Revoir les documents de la question ' + number} onClick={() => showDocuments(number)}>
            <BookOpen size={15} aria-hidden="true" />Documents
          </button>}
        </div>
        <div className="min-w-0 flex-1">
          <p id={fieldId + '-prompt'} className="text-[16.5px] leading-7 text-ink-900"><RichText text={question.text} /></p>
          {completed && !draft && <p className="no-print mt-2 text-sm text-biogy-800">Réponse déjà rédigée. Le texte est resté sur l’appareil utilisé.</p>}
          <div className="guide-actions no-print mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (!writing) requestAnimationFrame(() => field.current?.focus());
                setWriting(!writing);
              }}
              aria-expanded={writing}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill border px-3 text-[13px] font-medium transition-colors ${writing ? 'border-ink-900 bg-ink-900 text-paper' : 'border-ink-900/15 text-ink-700 hover:border-ink-900/40'}`}
            >
              <PenLine size={14} /> {draft ? 'Ma réponse' : 'Répondre ici'}
            </button>
            {question.hint ? (
              <button
                type="button"
                onClick={() => toggle('hint')}
                aria-expanded={open === 'hint'}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill border px-3 text-[13px] font-medium transition-colors ${open === 'hint' ? 'border-accent-500 bg-accent-50 text-accent-800' : 'border-ink-900/15 text-ink-700 hover:border-accent-500'}`}
              >
                <Lightbulb size={14} /> Coup de pouce
              </button>
            ) : null}
            {question.answer ? (
              <button
                type="button"
                onClick={() => toggle('answer')}
                aria-expanded={open === 'answer'}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill border px-3 text-[13px] font-medium transition-colors ${open === 'answer' ? 'border-biogy-600 bg-biogy-50 text-biogy-800' : 'border-ink-900/15 text-ink-700 hover:border-biogy-600'}`}
              >
                <CheckCircle2 size={14} /> Correction
              </button>
            ) : null}
          </div>
          <p className="print-draft hidden whitespace-pre-wrap">{draft}</p>
          <div className="print-space hidden" aria-hidden="true" />
          {question.answer && <div className="print-key">
            <Paragraphs text={question.answer} />
          </div>}
          {writing && (
            <div key="draft" className="lesson-disclosure no-print">
              <label className="sr-only" htmlFor={fieldId}>Ma réponse à la question {number}</label>
              <textarea
                id={fieldId}
                ref={field}
                aria-describedby={fieldId + '-prompt'}
                value={draft}
                onChange={event => {
                  const value = event.target.value;
                  if (Boolean(draft.trim()) !== Boolean(value.trim())) track({ key, index: number - 1, checked: Boolean(value.trim()) });
                  setDraft(value);
                }}
                rows={3}
                placeholder="Écris ta réponse…"
                className="paper-lined-bg mt-3 block w-full resize-y rounded-frame border border-ink-900/15 bg-white px-4 py-3 text-base leading-6 text-ink-900 placeholder:text-ink-400 focus:border-biogy-600"
              />
              <p className="mt-1 text-xs text-ink-600" role="status">{saved ? 'Brouillon conservé sur cet appareil.' : 'Enregistrement indisponible. Copie ton texte avant de quitter.'}</p>
            </div>
          )}
          {open === 'hint' && (
            <div key="hint" className="lesson-disclosure no-print">
              <p className="mt-3 rounded-frame border-l-[3px] border-accent-500 bg-accent-50/70 px-4 py-3 text-[15px] leading-7 text-ink-800">
                <RichText text={question.hint} />
              </p>
            </div>
          )}
          {open === 'answer' && (
            <div key="answer" className="lesson-disclosure no-print">
              <div className="mt-3 rounded-frame border-l-[3px] border-biogy-600 bg-biogy-50/70 px-4 py-3 text-[15px] leading-7 text-ink-800">
                <p className="mb-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-biogy-800">Proposition de correction</p>
                <Paragraphs text={question.answer} className="[&+p]:mt-2" />
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function LessonDocument({ document, figureNumber, location, onOpenImage }) {
  return (
    <article className="min-w-0 rounded-frame border border-ink-900/10 bg-white shadow-soft">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-900/10 px-5 py-3">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="tag">{document.label || 'Document'}</span>
          {document.title ? <span className="font-display text-lg text-ink-900"><RichText text={document.title} /></span> : null}
        </p>
        {document.source ? <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">{document.source}</span> : null}
      </header>
      <div className="px-5 pb-5 pt-2">
        {document.text ? <Paragraphs text={document.text} className="mt-3 text-[15.5px] leading-7 text-ink-800" /> : null}
        {document.blocks?.map((block, index) => <Block key={index} block={block} location={location} onOpenImage={onOpenImage} />)}
        {document.image ? (
          <LessonFigure figure={{ image: document.image, caption: document.caption, credit: document.credit, size: document.size || 'wide' }} number={figureNumber} onOpenImage={onOpenImage} />
        ) : null}
        {document.link ? (
          <a href={document.link.url} target="_blank" rel="noopener noreferrer" className="group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900">
            <span className="link-draw">{document.link.label}</span><ArrowUpRight size={15} />
          </a>
        ) : null}
      </div>
    </article>
  );
}

function DocumentView({ number, question, onClose, children }) {
  const modal = useRef(null);
  const title = useId();
  useEffect(() => {
    const node = modal.current;
    const origin = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (origin?.isConnected) origin.focus({ preventScroll: true });
    };
  }, []);
  return <dialog className="guide-document-view no-print" ref={modal} aria-labelledby={title} onCancel={onClose}
    onClick={event => { if (event.target === modal.current) onClose(); }}>
    <div>
      <header>
        <h2 className="font-display" id={title}>Documents · Q{number}</h2>
        <button type="button" className="btn-secondary" aria-label="Retour à la question" onClick={onClose}><X size={18} /></button>
      </header>
      <div className="guide-document-body">
        <p className="font-medium leading-7"><RichText text={question} /></p>
        {children}
        <button type="button" className="btn-primary mt-5" onClick={onClose}>Revenir à la question {number}</button>
      </div>
    </div>
  </dialog>;
}

export default function GuidedActivity({ activity, index, lessonId, figureStart, questionStart = 1, onOpenImage, assigned, children }) {
  const { userInfo } = useAuth();
  const { records } = useProgress();
  const [reading, setReading] = useState(null);
  const marked = records['guide:' + lessonId.split('/').at(-1)]?.marked || [];
  const numbers = activity.questions.map((_, i) => questionStart + i);
  const count = numbers.filter(number => marked.includes(number - 1)).length;
  const query = reading && activity.questions[reading - questionStart];
  const documents = activity.documents?.length ? (
    <div className={`mt-6 grid grid-cols-1 gap-4 ${activity.documents.length > 1 && !activity.documents.some((doc) => doc.image) ? 'md:grid-cols-2' : ''}`}>
      {activity.documents.map((document, docIndex) => {
        const number = document.image
          ? figureStart + activity.documents.slice(0, docIndex).filter(doc => doc.image).length : null;
        return <LessonDocument key={docIndex} document={document} figureNumber={number} onOpenImage={onOpenImage}
          location={`Activité ${index + 1}, document ${docIndex + 1}`} />;
      })}
    </div>
  ) : null;
  return (
    <section id={`activite-${index + 1}`} tabIndex={-1} className="scroll-mt-28">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-biogy-700">
            Activité {index + 1}{activity.duration ? ` · ${activity.duration}` : ''}
            {assigned && <span className="no-print"> · Travail de la classe</span>}
          </p>
          <h2 className="mt-2 font-display text-[1.9rem] font-[450] leading-tight tracking-tight text-ink-900"><RichText text={activity.title} /></h2>
        </div>
        {activity.skills?.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {activity.skills.map((skill) => <li key={skill} className="pill-neutral">{skill}</li>)}
          </ul>
        ) : null}
      </header>
      <nav className="guide-map no-print" aria-label={'Questions de l’activité ' + (index + 1)}>
        <span>Réponses rédigées <b>{count}/{numbers.length}</b></span>
        <div>
          {numbers.map(number => {
            const done = marked.includes(number - 1);
            return <Link key={number} to={'?onglet=guide#question-' + number} data-done={done || undefined}
              aria-label={`Q${number}, ${done ? 'réponse rédigée' : 'à rédiger'}`}>
              {done && <Check size={14} aria-hidden="true" />}Q{number}
            </Link>;
          })}
        </div>
      </nav>
      {activity.context ? (
        <div className="mt-4 max-w-3xl"><Paragraphs text={activity.context} className="mt-2 text-[16.5px] leading-[1.75] text-ink-700" /></div>
      ) : null}

      {documents}
      {query && <DocumentView number={reading} question={query.text || query} onClose={() => setReading(null)}>
        {activity.context && <Paragraphs text={activity.context} className="mt-3 text-ink-700" />}
        {documents}
      </DocumentView>}

      {activity.questions?.length ? (
        <div className="mt-6 rounded-frame border border-ink-900/10 bg-paper-50 px-5 sm:px-6">
          <p className="border-b border-ink-900/10 py-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-600">
            {activity.instruction ? <RichText text={activity.instruction} /> : 'Questions'}
          </p>
          <ol>
            {activity.questions.map((question, qIndex) => {
              const storageKey = studentStorageKey(userInfo, `biogy:reponse:${lessonId}:a${index + 1}q${qIndex + 1}`);
              return <Question
                key={storageKey || qIndex}
                question={typeof question === 'string' ? { text: question } : question}
                number={questionStart + qIndex}
                lessonId={lessonId}
                showDocuments={documents ? setReading : null}
                storageKey={storageKey}
              />;
            })}
          </ol>
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function countActivityFigures(activity) {
  return (activity.documents || []).filter((doc) => doc.image).length;
}
