import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, BookOpen, Check, CircleHelp, CornerDownRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { loadFullTextIndex, searchCourses, suggestCourse } from '../data/courseIndex';
import { findPassage } from '../data/searchMatch';
import { catalog } from '../services/progress';
import { useProgress } from '../context/ProgressContext';
import useStudyProgress from '../hooks/useStudyProgress';

const subjects = {
  'biotechnologies-transversal': 'Travail au laboratoire',
  'biotechnologies-fondamentaux': 'Techniques de biotechnologies',
  'biochimie-biologie-thematiques': 'Nutrition et reproduction',
  'biochimie-biologie-transversaux': 'Cellules, molécules et méthodes',
  'partie-s': 'Mécanismes du vivant',
  'partie-t': 'Technologies',
  'partie-l': 'Laboratoire et projet',
};

export function useTextIndex(query) {
  const [status, setStatus] = useState('idle');
  const [attempt, setAttempt] = useState(0);
  const hasQuery = Boolean(query.trim());
  useEffect(() => {
    if (!hasQuery) return undefined;
    let active = true;
    setStatus('loading');
    loadFullTextIndex().then((ready) => { if (active) setStatus(ready ? 'ready' : 'error'); });
    return () => { active = false; };
  }, [hasQuery, attempt]);
  return {
    pending: hasQuery && ['idle', 'loading'].includes(status),
    partial: hasQuery && status === 'error',
    retry: () => setAttempt((n) => n + 1),
  };
}

function LessonRow({ item, quiz, records, bookmarked, completed, query }) {
  const passage = query ? findPassage(item, query) : null;
  const course = records['course:' + item.id];
  const figure = !quiz && catalog['figure:' + item.id];
  const result = records['quiz:' + item.id];
  const total = catalog['quiz:' + item.id].total;
  const mistakes = result?.missed?.filter(i => !result.corrected?.includes(i)).length || 0;
  const retry = !result?.pending && mistakes > 0;
  const label = result?.pending ? 'Reprendre' : retry ? 'Revoir' : result?.attempts ? 'Refaire' : 'Quiz';
  const courseLink = <Link key="lesson" to={item.path} className="library-action" aria-label={`Cours · ${item.title}`}>
    <BookOpen size={16} aria-hidden="true" />Cours
  </Link>;
  const quizLink = <Link key="quiz" to={item.path + (retry ? '?onglet=quiz&reprise=1' : '?onglet=quiz')} className="library-action" aria-label={`${label} · ${item.title} · ${total} questions`}>
    <CircleHelp size={16} aria-hidden="true" />{label}
  </Link>;
  return <li className="lesson-row">
    <div className="min-w-0">
      <div className="lesson-meta">
        <span>{item.levelTitle} · {item.code}</span>
        {bookmarked && <Bookmark size={14} fill="currentColor" aria-label="Favori" />}
        {(course?.reviewed ?? completed) ? <span className="inline-flex items-center gap-1"><Check size={14} /> Revu</span>
          : !!course?.marked?.length && <span>{course.marked.length}/{course.total} parties lues</span>}
        {result?.pending ? <span>Quiz en cours · {result.pending.count}/{total}</span> :
          result?.attempts ? <span>Dernier quiz · {result.last}/{total}{retry ? ` · ${mistakes} à revoir` : result.corrected?.length ? ' · erreurs corrigées' : ''}</span> : quiz && <span>{total} questions</span>}
      </div>
      <h3><Link to={quiz ? item.path + '?onglet=quiz' : item.path}>{item.title}</Link></h3>
      {passage ? <Link to={passage.path} className="search-passage">
        <CornerDownRight className="mt-1 shrink-0" size={15} aria-hidden="true" />
        <span><b>{passage.label}</b> · {passage.title}</span>
      </Link> : !quiz && item.summary && <p className="mt-1.5 hidden text-sm leading-6 text-ink-600 lg:block">{item.summary}</p>}
      {figure && <Link to={item.path + '#figure-interactive'} className="search-passage">
        <SlidersHorizontal size={15} className="mt-1 shrink-0" aria-hidden="true" />
        <span>Figure · {figure.title}{records['figure:' + item.id]?.last === 1 ? ' · Réussie' : ''}</span>
      </Link>}
    </div>
    <div className="library-actions">{quiz ? [quizLink, courseLink] : [courseLink, quizLink]}</div>
  </li>;
}

export default function CourseSearch({ quiz, selected, levels }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { bookmarks, completed } = useStudyProgress();
  const { records } = useProgress();
  const query = params.get('q') || '';
  const level = selected?.id || '';
  const favorites = params.get('favoris') === '1';
  const retryOnly = params.get('revoir') === '1';
  const figures = !quiz && params.get('figures') === '1';
  const { pending, partial, retry } = useTextIndex(query);
  const sections = (selected ? [selected] : levels).flatMap(l => l.sections);
  const theme = sections.find(s => s.id === params.get('theme'))?.id || '';
  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const changeLevel = (id) => {
    const next = new URLSearchParams(params);
    next.delete('theme');
    if (quiz && id) next.set('niveau', id); else next.delete('niveau');
    navigate({ pathname: quiz ? '/quiz' : '/apprendre' + (id ? '/' + id : ''), search: next.toString() });
  };
  const results = searchCourses(query, { level, available: true, bookmarks: favorites ? bookmarks : undefined })
    .filter(item => {
      const result = records['quiz:' + item.id];
      return item.content && (!figures || catalog['figure:' + item.id]) && (!retryOnly || result?.missed?.some(i => !result.corrected?.includes(i)));
    });
  const matches = theme ? results.filter(item => item.sectionId === theme) : results;
  const suggestion = query && !pending && !results.length && !favorites && !figures && !retryOnly && suggestCourse(query, level);
  const reset = () => setParams(quiz && level ? { niveau: level } : {}, { replace: true });
  const filters = [{ id: '', title: 'Tous les thèmes' }, ...sections].map(({ id, title }) => ({
    id, name: subjects[id] || title, count: id ? results.filter(item => item.sectionId === id).length : results.length,
  }));
  return <section aria-label="Rechercher un cours">
    <div className="library-tools">
      <div className="library-search bg-white">
        <Search size={20} aria-hidden="true" />
        <input id="course-search" type="search" aria-label="Rechercher un cours" placeholder="Une notion, un titre, un code…" value={query} onChange={(e) => change('q', e.target.value)} />
        {query && <button type="button" className="grid min-h-11 min-w-10 place-items-center" aria-label="Effacer la recherche" onClick={() => { change('q', ''); document.getElementById('course-search')?.focus(); }}><X size={16} /></button>}
      </div>
      <div className="library-levels" role="group" aria-label="Niveau">
        {[{ id: '', shortTitle: 'Tous' }, ...levels].map(item => (
          <button type="button" key={item.id} aria-pressed={level === item.id} onClick={() => changeLevel(item.id)}>{item.shortTitle}</button>
        ))}
      </div>
    </div>
    <div className="library-body">
      <div className="library-themes">
        <div className="hidden lg:block">
          <h2 className="mb-3 text-sm font-semibold">Par thème</h2>
          {filters.map(({ id, name, count }) => <button type="button" key={id} aria-pressed={theme === id}
            onClick={() => change('theme', id)}><span>{name}</span><span>{count}</span></button>)}
        </div>
        <select className="input lg:hidden" aria-label="Filtrer par thème" value={theme} onChange={event => change('theme', event.target.value)}>
          {filters.map(({ id, name, count }) => <option key={id} value={id}>{name} ({count})</option>)}
        </select>
        <div className="library-checks">
          <label><input type="checkbox" checked={favorites} onChange={event => change('favoris', event.target.checked ? '1' : '')} />Mes favoris</label>
          <label><input type="checkbox" checked={retryOnly} onChange={event => change('revoir', event.target.checked ? '1' : '')} />Quiz à revoir</label>
          {!quiz && <label><input type="checkbox" checked={figures} onChange={event => change('figures', event.target.checked ? '1' : '')} />Figures interactives</label>}
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex min-h-10 items-center justify-between gap-2 text-sm text-ink-600">
          <h2 className="sr-only">Résultats</h2>
          <p role="status">{pending ? 'Recherche dans les cours…' : `${matches.length} ${query ? 'résultat' : quiz ? 'quiz' : 'cours'}${query && matches.length > 1 ? 's' : ''}`}</p>
          {(theme || favorites || figures || query || retryOnly) && <button className="min-h-10 font-semibold text-biogy-800 underline" onClick={reset}>Réinitialiser</button>}
        </div>
        {partial && <p className="notice my-3" role="alert">La recherche est limitée aux titres et résumés. <button className="underline" onClick={retry}>Réessayer</button></p>}
        {matches.length ? <ul>
          {matches.map(item => <LessonRow key={item.id} item={item} records={records} quiz={quiz} query={query} bookmarked={bookmarks.includes(item.path)} completed={completed.includes(item.path)} />)}
        </ul> : !pending && <div className="card mt-3 p-6">
          <h3 className="font-display text-2xl">Aucun résultat pour cette sélection</h3>
          {suggestion && <button className="study-tool" onClick={() => {
            change('q', suggestion);
            document.getElementById('course-search')?.focus();
          }}>Rechercher « {suggestion} »</button>}
          <p className="mt-2 text-ink-600">{favorites && !bookmarks.length ? 'Ouvre un cours et choisis « Garder en favori » pour le retrouver ici.' :
            retryOnly ? 'Ce filtre affiche les quiz terminés dans lesquels il te reste des erreurs.' : 'Essaie un mot plus court ou enlève un filtre.'}</p>
          <button className="btn-secondary mt-4" onClick={reset}>Effacer les filtres</button>
        </div>}
      </div>
    </div>
  </section>;
}
