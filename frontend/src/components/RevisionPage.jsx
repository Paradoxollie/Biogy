import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Brain, GraduationCap, Layers, Route } from 'lucide-react';
import { PENCILS } from '../data/visuals';
import { useAuth } from '../context/AuthContext';
import { studentStorageKey } from '../utils/storage';
import RevisionCards from './RevisionCards';
import RevisionQuiz from './RevisionQuiz';
import LearningPath from './LearningPath';
import { Pencil } from './ui/motion';

const modes = [
  { id: 'quiz', label: 'Entraînement corrigé', detail: 'Calculs et interprétation de données', Icon: Brain },
  { id: 'cartes', label: 'Cartes de révision', detail: 'Vocabulaire et exercices d’un cours', Icon: Layers },
  { id: 'parcours', label: 'Parcours guidés', detail: 'Trois étapes pour maîtriser une méthode', Icon: Route },
];

export default function RevisionPage() {
  const { userInfo } = useAuth();
  const [params, setParams] = useSearchParams();
  const level = params.get('niveau') === 'terminale' ? 'terminale' : 'premiere';
  const sessionKey = studentStorageKey(userInfo, level) || `session:${level}`;
  const mode = modes.find((entry) => entry.id === params.get('mode'))?.id || 'quiz';
  function select(key, value) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    if (key === 'niveau') {
      next.delete('cours');
      next.delete('etape');
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <>
      <header className="border-b border-surface-line">
        <div className="page flex items-center justify-between gap-6 py-6 sm:py-8">
          <div className="max-w-3xl">
            <p className="eyebrow">Révisions</p>
            <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,4rem)] leading-tight tracking-tight">S’entraîner en <em className="text-biogy-700">biotechnologies</em></h1>
            <p className="mt-2 text-sm leading-6 text-ink-700 sm:text-base">Interprète les données, vérifie ta réponse et reprends tes erreurs.</p>
          </div>
          <Pencil drawing={PENCILS.microbes} className="hidden max-w-36 lg:block" />
        </div>
      </header>
      <div className="page mt-5 grid items-start gap-5 lg:mt-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-8">
        <aside aria-label="Réglages de la séance" className="min-w-0 rounded-frame border border-surface-line bg-white p-5">
          <label htmlFor="revision-level" className="block text-sm font-semibold">Mon niveau</label>
          <select id="revision-level" className="input mt-2" value={level} onChange={(e) => select('niveau', e.target.value)}>
            <option value="premiere">Première STL</option>
            <option value="terminale">Terminale STL</option>
          </select>
          <fieldset className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            <legend className="mb-2 text-sm font-semibold">Ma séance</legend>
            {modes.map(({ id, label, detail, Icon }) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => select('mode', id)}
                className={`flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-3 text-left lg:items-start ${mode === id ? 'border-biogy-600 bg-biogy-50 text-biogy-900' : 'border-surface-line text-ink-700 hover:bg-paper-50'}`}>
                <Icon size={17} aria-hidden="true" className="hidden shrink-0 sm:block" />
                <span><span className="block text-sm font-semibold">{label}</span><span className="mt-1 hidden text-xs leading-5 text-ink-600 lg:block">{detail}</span></span>
              </button>
            ))}
          </fieldset>
          {level === 'terminale' && <Link to="/bac" className="mt-4 flex min-h-11 items-center gap-2 border-t border-surface-line pt-3 text-sm font-semibold text-biogy-800"><GraduationCap size={17} aria-hidden="true" />Dossiers d’entraînement au bac</Link>}
        </aside>
        {mode === 'parcours' && <LearningPath key={sessionKey} level={level} userInfo={userInfo} />}
        {mode === 'cartes' && <RevisionCards key={sessionKey} level={level} requestedCourse={params.get('cours')} onCourseChange={(id) => select('cours', id)} />}
        {mode === 'quiz' && <RevisionQuiz key={sessionKey} level={level} />}
      </div>
    </>
  );
}
