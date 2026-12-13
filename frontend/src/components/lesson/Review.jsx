import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, XCircle } from 'lucide-react';
import RichText, { Paragraphs } from './RichText';
import { readStorage, studentStorageKey, writeStorage } from '../../utils/storage';
import { useProgress } from '../../context/ProgressContext';
import { useAuth } from '../../context/AuthContext';

export function SectionTitle({ id, eyebrow, title }) {
  return (
    <header id={id} tabIndex={-1} className="scroll-mt-28">
      {eyebrow ? <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-biogy-700">{eyebrow}</p> : null}
      <h2 className="mt-2 font-display text-[1.9rem] font-[450] leading-tight tracking-tight text-ink-900">{title}</h2>
    </header>
  );
}

/* ---------------------------------------------------------------- Quiz --- */
function Exercise({ exercise, number }) {
  const [open, setOpen] = useState(false);
  return (
    <li id={'exercice-' + number} tabIndex={-1} className="scroll-mt-44 rounded-frame border border-ink-900/10 bg-white p-5 sm:p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">Exercice {number}{exercise.title ? ` · ${exercise.title}` : ''}</p>
      <Paragraphs text={exercise.statement} className="mt-3 text-[16px] leading-7 text-ink-900" />
      <div className="print-key"><Paragraphs text={exercise.answer} /></div>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="no-print mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-ink-900/15 px-3 text-[13px] font-medium text-ink-700 hover:border-biogy-600">
        <CheckCircle2 size={14} /> {open ? 'Masquer la correction' : 'Voir la correction'}
      </button>
      {open && (
        <div className="lesson-disclosure no-print">
          <div className="mt-3 rounded-frame border-l-[3px] border-biogy-600 bg-biogy-50/70 px-4 py-3 text-[15px] leading-7 text-ink-800">
            <Paragraphs text={exercise.answer} className="[&+p]:mt-2" />
          </div>
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------- Autoévaluation --- */
function SelfCheck({ items, storageKey, lessonId }) {
  const { records, track, ready } = useProgress();
  const key = 'self:' + lessonId.split('/').at(-1);
  const local = readStorage(storageKey, []);
  const checked = records[key]?.marked ?? (Array.isArray(local) ? local : []);
  const toggle = (index) => {
    const next = checked.includes(index) ? checked.filter((value) => value !== index) : [...checked, index];
    // Les anciennes coches restent visibles. Au premier changement explicite
    // de l'élève, reprendre aussi celles du même compte sur cette machine.
    if (!records[key]) for (const value of checked) {
      if (Number.isInteger(value) && value >= 0 && value < items.length) track({ key, index: value, checked: true });
    }
    track({ key, index, checked: !checked.includes(index) });
    writeStorage(storageKey, next);
  };
  return (
    <div>
      <ul className="space-y-2">
        {items.map((item, index) => {
          const on = checked.includes(index);
          return (
            <li key={index}>
              <button type="button" role="checkbox" disabled={!ready} aria-checked={on} onClick={() => toggle(index)} className={`flex w-full items-start gap-3 rounded-frame border px-4 py-3 text-left text-[15.5px] leading-6 transition-colors ${on ? 'border-biogy-600 bg-biogy-50 text-ink-900' : 'border-ink-900/10 bg-white text-ink-800 hover:border-ink-900/30'}`}>
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${on ? 'border-biogy-700 bg-biogy-700 text-paper-50' : 'border-ink-900/30'}`}>
                  {on ? <Check size={13} strokeWidth={3} /> : null}
                </span>
                <RichText text={item} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="no-print mt-3 text-sm text-ink-600" role="status">
        {checked.length === items.length ? 'Tu as coché tous les objectifs. Vérifie-les avec le quiz du cours.' : `${checked.length} / ${items.length} objectifs cochés. Cette autoévaluation ne modifie pas ton score.`}
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------- Bilan --- */
export function reviewSections(review) {
  return [
    review.keyPoints?.length && { id: 'essentiel', title: 'L’essentiel' },
    review.method && { id: 'methode', title: 'Méthode' },
    review.vocabulary?.length && { id: 'vocabulaire', title: 'Vocabulaire' },
    review.mistakes?.length && { id: 'erreurs', title: 'Erreurs fréquentes' },
    review.exercises?.length && { id: 'exercices', title: 'Exercices' },
    review.selfCheck?.length && { id: 'autoevaluation', title: 'Je vérifie' },
    review.sources?.length && { id: 'sources', title: 'Sources' },
  ].filter(Boolean);
}

export default function Review({ review, lessonId }) {
  const { hash } = useLocation();
  const { userInfo } = useAuth();
  const selfCheckKey = studentStorageKey(userInfo, `biogy:autoeval:${lessonId}`);
  return (
    <div className="space-y-16">
      {review.keyPoints?.length ? (
        <section>
          <SectionTitle id="essentiel" eyebrow="Bilan" title="L’essentiel à retenir" />
          <ol className="mt-6 space-y-0 rounded-frame border border-ink-900/80 bg-white shadow-[5px_5px_0_0_rgb(var(--ink-900)/0.85)]">
            {review.keyPoints.map((point, index) => (
              <li key={index} className="flex gap-5 border-b border-ink-900/10 px-5 py-4 last:border-0 sm:px-6">
                <span className="font-display text-3xl font-light leading-none text-biogy-600">{index + 1}</span>
                <p className="pt-1 text-[16.5px] leading-7 text-ink-900"><RichText text={point} /></p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {review.method ? (
        <section>
          <SectionTitle id="methode" eyebrow="Méthode" title={review.method.title} />
          <ol className="mt-6 grid gap-3 sm:grid-cols-2">
            {review.method.steps.map((step, index) => (
              <li key={index} className="flex gap-4 rounded-frame border border-ink-900/10 bg-white p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-900 font-mono text-[12px] text-paper">{index + 1}</span>
                <p className="pt-1 text-[15px] leading-6 text-ink-800"><RichText text={step} /></p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {review.vocabulary?.length ? (
        <section>
          <SectionTitle id="vocabulaire" eyebrow="Mots-clés" title="Vocabulaire" />
          <dl className="mt-6 grid gap-px overflow-hidden rounded-frame border border-ink-900/10 bg-ink-900/10 sm:grid-cols-2">
            {review.vocabulary.map((word, i) => (
              <div id={`mot-${i + 1}`} data-jump={hash === '#mot-' + (i + 1) || undefined} tabIndex={-1} key={word.term} className="lesson-term bg-white p-5">
                <dt className="font-display text-lg font-medium text-ink-900">{word.term}</dt>
                <dd className="mt-1 text-[15px] leading-6 text-ink-700"><RichText text={word.definition} /></dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {review.mistakes?.length ? (
        <section>
          <SectionTitle id="erreurs" eyebrow="Pièges" title="Erreurs fréquentes" />
          <ul className="mt-6 space-y-3">
            {review.mistakes.map((mistake, index) => (
              <li key={index} className="grid overflow-hidden rounded-frame border border-ink-900/10 bg-white md:grid-cols-2">
                <p className="flex gap-3 border-b border-ink-900/10 px-5 py-4 text-[15px] leading-6 text-ink-800 md:border-b-0 md:border-r">
                  <XCircle size={18} className="mt-0.5 shrink-0 text-[#a3263a]" /><span><RichText text={mistake.wrong} /></span>
                </p>
                <p className="flex gap-3 px-5 py-4 text-[15px] leading-6 text-ink-900">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-biogy-600" /><span><RichText text={mistake.right} /></span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {review.exercises?.length ? (
        <section>
          <SectionTitle id="exercices" eyebrow="Je m’entraîne" title="Exercices corrigés" />
          <ol className="mt-6 space-y-4">
            {review.exercises.map((exercise, index) => <Exercise key={index} exercise={exercise} number={index + 1} />)}
          </ol>
        </section>
      ) : null}

      {review.selfCheck?.length ? (
        <section>
          <SectionTitle id="autoevaluation" eyebrow="Autoévaluation" title="Je vérifie que je sais…" />
          <div className="mt-6"><SelfCheck lessonId={lessonId} key={selfCheckKey} items={review.selfCheck} storageKey={selfCheckKey} /></div>
        </section>
      ) : null}

      {review.sources?.length ? (
        <section>
          <SectionTitle id="sources" eyebrow="Pour aller plus loin" title="Sources et ressources" />
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {review.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-3 rounded-frame border border-ink-900/10 bg-white px-4 py-3 text-sm text-ink-800 transition-colors hover:border-ink-900/30">
                  <span>{source.title}</span>
                  <ArrowUpRight size={15} className="shrink-0 text-ink-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link to={`/revisions?${new URLSearchParams({ niveau: lessonId.split('/')[0], cours: lessonId.split('/').at(-1), mode: 'cartes' })}`} className="btn-secondary no-print">
        Réviser cette leçon avec les cartes <ArrowRight size={15} />
      </Link>
    </div>
  );
}
