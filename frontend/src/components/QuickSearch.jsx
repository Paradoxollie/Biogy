import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CircleHelp } from 'lucide-react';
import { searchCourses, suggestCourse } from '../data/courseIndex';
import { findPassage } from '../data/searchMatch';
import { studyShortcuts } from '../data/studyShortcuts';
import { useTextIndex } from './CourseSearch';
import useStudyProgress from '../hooks/useStudyProgress';

export default function QuickSearch({ query, onSuggest }) {
  const { recent } = useStudyProgress();
  const { pending, partial } = useTextIndex(query);
  const matches = query.trim() ? searchCourses(query).filter(item => item.content) : [];
  const shortcuts = studyShortcuts(query);
  const total = shortcuts.length + matches.length;
  const suggestion = query.trim() && !pending && !total && suggestCourse(query);
  return <section className="quick-matches">
    {query.trim() ? <>
      <p className="text-sm text-ink-600" role="status">{pending ? 'Recherche en cours…' :
        total ? `${total} résultat${total > 1 ? 's' : ''}` : 'Aucun cours trouvé. Essaie un autre mot.'}
        {partial && ' Recherche limitée aux titres et résumés.'}
      </p>
      {suggestion && <button className="study-tool" onClick={() => onSuggest(suggestion)}>Rechercher « {suggestion} »</button>}
      {shortcuts.map(([path, title]) => <Link key={path} to={path} className="quick-row font-semibold text-biogy-800">{title}<ArrowRight size={16}/></Link>)}
      {matches.slice(0, 5).map(item => {
        const passage = findPassage(item, query);
        return <div key={item.id} className="quick-row">
          <div className="min-w-0 flex-1">
            <Link to={item.path} className="block hover:underline">
              <span className="block text-xs font-semibold text-biogy-800">{item.levelTitle} · {item.code}</span>
              <span className="mt-1 block font-display text-xl leading-tight">{item.title}</span>
            </Link>
            {passage && <Link to={passage.path} className="mt-1 block py-1 text-sm leading-5 text-biogy-800 hover:underline">
              <b className="font-medium">{passage.label}</b> · {passage.title}
            </Link>}
          </div>
          <Link to={item.path + '?onglet=quiz'} className="study-tool" aria-label={`Quiz · ${item.title}`}><CircleHelp size={15} />Quiz</Link>
        </div>;
      })}
      {!!matches.length && <Link className="study-tool mt-2" to={`/apprendre?q=${encodeURIComponent(query.trim())}`}>Tous les résultats <ArrowRight size={16} /></Link>}
    </> : <>
      {recent.length > 0 && <><p className="text-sm font-semibold">Cours récents</p>
        {recent.slice(0, 3).map(item => <Link className="quick-row" key={item.path} to={item.path}>{item.title}<ArrowRight size={16} /></Link>)}</>}
      <nav className="flex flex-wrap gap-2" aria-label="Raccourcis">
        <Link to="/apprendre/premiere" className="btn-secondary"><BookOpen size={16} />Première</Link>
        <Link to="/apprendre/terminale" className="btn-secondary"><BookOpen size={16} />Terminale</Link>
        <Link to="/quiz" className="btn-secondary"><CircleHelp size={16} />Tous les quiz</Link>
        <Link to="/formules" className="btn-secondary">Mes formules</Link>
        <Link to="/bac/synthese" className="btn-secondary">Synthèse et bac blanc</Link>
      </nav>
    </>}
  </section>;
}
