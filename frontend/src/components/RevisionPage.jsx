import React, { Suspense, lazy } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calculator, GraduationCap, Layers, Route } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { studentStorageKey } from '../utils/storage';
import { useProgress } from '../context/ProgressContext';
import { practicePlan, recallPlan } from '../data/practicePlan';
import { progressSummary } from '../data/progressSummary';
import sketch from '../assets/visuals/thumb-microbes.webp';
import './revisions.css';

const RevisionCards = lazy(() => import('./RevisionCards'));
const RevisionQuiz = lazy(() => import('./RevisionQuiz'));
const LearningPath = lazy(() => import('./LearningPath'));

const modes = [
  { id: 'quiz', short: 'Calculs', label: 'Calculs et données', detail: 'Interpréter et vérifier un résultat', Icon: Calculator },
  { id: 'cartes', short: 'Cartes', label: 'Cartes de révision', detail: 'Retrouver un mot ou résoudre un exercice', Icon: Layers },
  { id: 'parcours', short: 'Parcours', label: 'Parcours guidés', detail: 'Travailler une méthode en trois étapes', Icon: Route },
];

function Revisit({ level }) {
  const { records, ready } = useProgress();
  if (!ready) return null;
  const summary = progressSummary({ records }, level);
  const review = practicePlan(summary, level);
  const delayed = recallPlan(summary, level);
  const cards = summary.retry.filter(row => row.kind === 'cards').reduce((n, row) => n + row.seen.length - row.marked.length, 0);
  return <nav className="revision-links no-print" aria-label="Autres révisions">
    {!!review.count && <Link to={review.path}>Reprendre mes erreurs ({review.count}) <ArrowRight size={15} /></Link>}
    {!!delayed.count && <Link to={delayed.path}>Qu’ai-je retenu ? ({delayed.count}) <ArrowRight size={15} /></Link>}
    {!!cards && <Link to={'/revisions?mode=cartes&niveau=' + level + '&cours=tous&reprise=1'}>Mes cartes à revoir ({cards}) <ArrowRight size={15} /></Link>}
    {level === 'terminale' && <Link to="/bac/synthese">Synthèse et bac blanc <GraduationCap size={17} aria-hidden="true" /></Link>}
    <Link to={'/quiz?niveau=' + level}>Quiz par chapitre <ArrowRight size={15} /></Link>
  </nav>;
}

export default function RevisionPage() {
  const { userInfo } = useAuth();
  const [params, setParams] = useSearchParams();
  const level = params.get('niveau') === 'terminale' ? 'terminale' : 'premiere';
  const sessionKey = studentStorageKey(userInfo, level) || `session:${level}`;
  const mode = modes.find(entry => entry.id === params.get('mode')) || modes[0];
  function select(key, value) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    next.delete('reprise');
    if (key === 'niveau') {
      next.delete('cours');
      next.delete('etape');
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return <div className="page revisions">
    <header className="revision-heading">
      <div>
        <h1 className="font-display text-display-lg">Révisions <em>STL</em></h1>
        <p>Un calcul, une carte ou une méthode à retravailler ? Choisis ta séance.</p>
      </div>
      <img src={sketch} alt="" width="96" height="96" />
      <Link className="btn-secondary no-print" to="/formules"><Layers size={16}/> Mes formules</Link>
      <label className="no-print">
        <span className="sr-only">Mon niveau</span>
        <select id="revision-level" className="input" value={level} onChange={event => select('niveau', event.target.value)}>
          <option value="premiere">Première STL</option>
          <option value="terminale">Terminale STL</option>
        </select>
      </label>
      <p className="hidden print:block">{level === 'premiere' ? 'Première' : 'Terminale'} · {mode.label}</p>
    </header>
    <div className="revision-layout">
      <div className="revision-modes no-print" role="group" aria-label="Ma séance">
        {modes.map(({ id, label, short, detail, Icon }) => (
          <button key={id} type="button" aria-pressed={mode.id === id} onClick={() => select('mode', id)}>
            <Icon size={18} aria-hidden="true" /><span className="lg:hidden">{short}</span>
            <span className="hidden lg:block">{label}<small>{detail}</small></span>
          </button>
        ))}
      </div>
      <div className="revision-content min-w-0">
        <Suspense fallback={<p role="status">Ouverture de la séance…</p>}>
          {mode.id === 'parcours' && <LearningPath key={sessionKey} level={level} userInfo={userInfo} />}
          {mode.id === 'cartes' && <RevisionCards key={sessionKey} level={level} reviewOnly={params.get('reprise') === '1'} requestedCourse={params.get('cours')} onCourseChange={id => select('cours', id)} />}
          {mode.id === 'quiz' && <RevisionQuiz key={sessionKey} level={level} />}
        </Suspense>
      </div>
      <Revisit level={level} />
    </div>
  </div>;
}
