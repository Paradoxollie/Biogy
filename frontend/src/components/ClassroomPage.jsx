import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Link2, Presentation, Printer } from 'lucide-react';
import { classroomSessions } from '../data/classroomSessions';
import './classroom.css';

const duration = session => session.steps.reduce((sum, step) => sum + step.minutes, 0);

function SessionStep({ step, index }) {
  return <article className="classroom-step">
    <p className="classroom-meta">{index + 1} / 3 · {step.group} · {step.minutes} min</p>
    <h3>{step.title}</h3>
    <p>{step.task}</p>
    <p className="classroom-trace"><strong>Trace à garder</strong> {step.trace}</p>
  </article>;
}

function SessionTools({ session, project, printStudentSheet }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState('');
  const field = useRef(null);
  useEffect(() => { if (fallback) field.current?.select(); }, [fallback]);
  async function share() {
    const url = new URL(window.location.href);
    url.search = new URLSearchParams({ seance: session.id }).toString();
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch { setFallback(url.href); }
  }
  return <div className="no-print">
    <div className="classroom-tools">
      <button type="button" className="btn-primary" onClick={project}><Presentation size={17} />Projeter la séance</button>
      <button type="button" className="btn-secondary" onClick={printStudentSheet}><Printer size={16} />Imprimer la fiche élève</button>
      <button type="button" className="btn-secondary" onClick={share}>{copied ? <Check size={16} /> : <Link2 size={16} />}<span aria-live="polite">{copied ? 'Lien copié' : 'Partager la séance'}</span></button>
    </div>
    {fallback && <label className="mt-4 block text-sm">Lien à copier<input ref={field} readOnly value={fallback} onFocus={e => e.target.select()} className="mt-1 block w-full rounded border p-2" /></label>}
  </div>;
}

export default function ClassroomPage() {
  const [params, setParams] = useSearchParams();
  const session = classroomSessions.find(s => s.id === params.get('seance')) || classroomSessions[0];
  const projection = params.get('projection') === '1';
  const number = Number(params.get('etape'));
  const index = Number.isInteger(number) ? Math.min(2, Math.max(0, number - 1)) : 0;
  const focusTarget = useRef(null);
  const sheet = useRef(null);
  const shouldFocus = useRef(false);
  function navigate(id, step = null) {
    shouldFocus.current = true;
    setParams(step === null ? { seance: id } : { seance: id, projection: '1', etape: String(step + 1) });
  }
  function printSheet(withFeedback = false) {
    const node = sheet.current;
    if (!node) return;
    node.classList.toggle('print-with-feedback', withFeedback);
    if (withFeedback) {
      window.addEventListener('afterprint', () => node.classList.remove('print-with-feedback'), { once: true });
    }
    window.print();
  }
  useEffect(() => {
    if (shouldFocus.current) { focusTarget.current?.focus(); shouldFocus.current = false; }
  }, [session.id, projection, index]);
  const documentBlock = <div className="classroom-document"><h3>Document de travail</h3><span>Données simulées</span><p>{session.document}</p></div>;

  if (projection) return <section className="page classroom classroom-projection py-8">
    <button className="btn-secondary no-print" onClick={() => navigate(session.id)}><ArrowLeft size={17} />Quitter la projection</button>
    <p className="classroom-meta mt-8">{session.level} STL · {session.title}</p>
    <h1 ref={focusTarget} tabIndex={-1} className="classroom-title">Étape {index + 1} sur 3</h1>
    <SessionStep step={session.steps[index]} index={index} />
    {documentBlock}
    <div className="classroom-tools no-print">
      {index > 0 && <button className="btn-secondary" onClick={() => navigate(session.id, index - 1)}><ArrowLeft size={16} />Étape précédente</button>}
      {index < 2 ? <button className="btn-primary" onClick={() => navigate(session.id, index + 1)}>Étape suivante<ArrowRight size={16} /></button>
        : <button className="btn-primary" onClick={() => navigate(session.id)}>Revenir à la fiche<ArrowRight size={16} /></button>}
    </div>
  </section>;

  return <div className="page classroom py-8 sm:py-12">
    <header className="no-print"><p className="classroom-meta">Première et Terminale STL</p>
      <h1 className="classroom-title">En classe</h1>
      <p className="mt-3 max-w-2xl text-lg">Choisis une séance pour travailler à partir d’un document, confronter les résultats et garder une trace écrite.</p>
    </header>
    <div className="classroom-layout mt-8">
      <nav className="classroom-nav no-print" aria-label="Choisir une séance">
        {['Première','Terminale'].map(level => <div key={level}><h2>{level} STL</h2>
          {classroomSessions.filter(s => s.level === level).map(s => <Link key={s.id} to={'?seance=' + s.id} aria-current={s.id === session.id ? 'page' : undefined} onClick={() => { shouldFocus.current = true; }}>
            <span>{s.title}<small>{duration(s)} min</small></span><ArrowRight size={16} aria-hidden="true" />
          </Link>)}</div>)}
      </nav>
      <section className="classroom-sheet" aria-labelledby="session-title" key={session.id} ref={sheet}>
        <p className="classroom-meta"><Clock3 size={15} aria-hidden="true" />{duration(session)} min · {session.level} STL</p>
        <h2 id="session-title" className="classroom-heading" tabIndex={-1} ref={focusTarget}>{session.title}</h2>
        <p className="my-4 text-lg">{session.goal}</p>
        <SessionTools session={session} project={() => navigate(session.id, 0)} printStudentSheet={() => printSheet()} />
        {documentBlock}
        <div>{session.steps.map((step, i) => <SessionStep key={step.title} step={step} index={i} />)}</div>
        <details className="classroom-feedback no-print"><summary>Repères de correction</summary><p>{session.feedback}</p>
          <button type="button" className="btn-secondary mt-3" onClick={() => printSheet(true)}><Printer size={16} />Imprimer avec le corrigé séparé</button>
        </details>
        <div className="classroom-tools no-print">{session.resources.map(([label, path]) => <Link className="btn-secondary" key={path} to={path}><BookOpen size={16} />{label}</Link>)}</div>
        <section className="classroom-printed-feedback">
          <p>Corrigé · {session.level} STL</p><h2>{session.title}</h2><p>{session.feedback}</p>
        </section>
      </section>
    </div>
  </div>;
}
