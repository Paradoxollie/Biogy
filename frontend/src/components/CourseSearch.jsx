import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Apple, ArrowUp, Bookmark, BookOpen, ChartSpline, Check, CircleHelp, ClipboardCheck,
  CornerDownRight, Dna, FlaskConical, HeartPulse, Hexagon, Layers3, Microscope,
  Presentation, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { loadFullTextIndex, searchCourses, suggestCourse } from '../data/courseIndex';
import { findPassage } from '../data/searchMatch';
import { studyShortcuts } from '../data/studyShortcuts';
import { chapterLabels, sharedTopics, studyTopics, topicOf } from '../data/studyTopics';
import { PENCILS } from '../data/visuals';
import { catalog } from '../services/progress';
import { useProgress } from '../context/ProgressContext';
import useStudyProgress from '../hooks/useStudyProgress';
import './topic-colors.css';

const icons = {
  lagoon: ClipboardCheck, cobalt: Microscope, orchard: Apple,
  berry: Dna, iris: Hexagon, umber: ChartSpline,
  marine: HeartPulse, indigo: FlaskConical, rust: Presentation,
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

function LessonRow({ item, quiz, records, bookmarked, completed, query, topic, heading }) {
  const passage = query ? findPassage(item, query) : null;
  const course = records['course:' + item.id];
  const figure = !quiz && catalog['figure:' + item.id];
  const result = records['quiz:' + item.id];
  const total = catalog['quiz:' + item.id].total;
  const mistakes = result?.missed?.filter(i => !result.corrected?.includes(i)).length || 0;
  const retry = !result?.pending && mistakes > 0;
  const label = result?.pending ? 'Continuer' : retry ? 'Corriger' : result?.attempts ? 'Refaire' : 'Quiz';
  const viewed = course?.reviewed || (course?.total && course.marked?.length === course.total) || completed;
  const [short, focus] = chapterLabels[item.code] || [item.title, item.summary];
  const headingText = query.trim() ? item.title : short;
  const quizUrl = item.path + (retry ? '?onglet=quiz&reprise=1' : '?onglet=quiz');
  const courseLink = <Link key="lesson" to={item.path} className="library-action" aria-label={`Cours · ${item.title}`}>
    <BookOpen size={16} aria-hidden="true" />Cours
  </Link>;
  const quizLink = <Link key="quiz" to={quizUrl} className="library-action" aria-label={`${quiz && label === 'Quiz' ? 'Commencer le quiz' : label} · ${item.title} · ${retry ? mistakes : total} ${retry && mistakes === 1 ? 'question' : 'questions'}`}>
    {retry ? <RotateCcw size={16} aria-hidden="true" /> : <CircleHelp size={16} aria-hidden="true" />}{quiz && label === 'Quiz' ? 'Commencer' : label}
  </Link>;
  const position = result?.pending?.count || 0;
  const ActivityIcon = icons[topic.color];
  return <li className="lesson-row" data-topic={topic.color}>
    <div className="lesson-main">
      <div className="lesson-meta">
        <b className="lesson-code"><span className="sr-only">Chapitre </span>{item.code}</b>
        {!heading && <span className="library-context"><ActivityIcon size={15} aria-hidden="true" />{item.levelTitle} · {topic.label}</span>}
        {bookmarked && <Bookmark size={14} fill="currentColor" aria-label="Favori" />}
        {!quiz && (viewed ? <span className="chapter-done"><Check size={16} aria-hidden="true" />Revu</span> :
          !!course?.marked?.length && <span>{course.marked.length}/{course.total} parties lues</span>)}
        {result?.pending ? <span className="lesson-state">Quiz en cours · {position}/{total}</span> :
          result?.attempts ? <span className={retry ? 'lesson-state' : 'chapter-done'}>Dernier quiz · {result.last}/{total}{retry ? ` · ${mistakes} à corriger` : result.corrected?.length ? ' · Erreurs corrigées' : ''}</span> :
            quiz && <span>{total} questions</span>}
      </div>
      <div className="lesson-overview">
        <h3><Link to={quiz ? quizUrl : item.path} title={item.title}>{headingText}</Link></h3>
        {passage ? <Link to={passage.path} className="search-passage">
          <CornerDownRight className="mt-1 shrink-0" size={15} aria-hidden="true" />
          <span><b>{passage.label}</b> · {passage.title}</span>
        </Link> : <p>{focus}</p>}
        {figure && <Link to={item.path + '#figure-interactive'} className="search-passage">
          <SlidersHorizontal size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>Figure · {figure.title}{records['figure:' + item.id]?.last === 1 ? ' · Réussie' : ''}</span>
        </Link>}
      </div>
    </div>
    <div className="library-actions">{quiz ? [quizLink, courseLink] : [courseLink, quizLink]}</div>
  </li>;
}

function GroupTitle({ topic, count, quiz, level }) {
  const Icon = icons[topic.color];
  return <div className="topic-title" data-topic={topic.color}>
    <Icon aria-hidden="true" strokeWidth={1.6} />
    <div>
      <p>{level} · {count} {quiz ? 'quiz' : 'cours'}</p>
      <h2>{topic.label}</h2>
    </div>
    <img alt="" src={PENCILS[topic.art].src} loading="lazy" decoding="async" aria-hidden="true" />
  </div>;
}

function TopicMenu({ groups, levels, count, active, onChange }) {
  const button = (topic, level) => {
    const Icon = topic ? icons[topic.color] : Layers3;
    return <button type="button" key={topic?.id || 'all'} data-topic={topic?.color}
      aria-pressed={active === (topic?.id || '')} onClick={() => onChange(topic?.id || '')}>
      <Icon aria-hidden="true" size={18} />
      <span>{topic?.label || 'Tous les thèmes'}{level && <span className="sr-only"> · {level}</span>}</span>
      <span>{topic?.count ?? count}</span>
    </button>;
  };
  return <>
    <div className="topic-menu">
      {button(null)}
      {levels.map(level => <div key={level.id} data-level={level.id}>
        <h2>{level.shortTitle}</h2>
        {groups.filter(g => g.level === level.id).map(topic => button(topic, level.shortTitle))}
      </div>)}
    </div>
    <select className="input topic-select" aria-label="Filtrer par thème" value={active} onChange={event => onChange(event.target.value)}>
      <option value="">Tous les thèmes ({count})</option>
      {Object.hasOwn(sharedTopics, active) && <option value={active}>Plusieurs thèmes</option>}
      {levels.map(level => <optgroup key={level.id} label={level.shortTitle}>
        {groups.filter(g => g.level === level.id).map(({ id, label, count: size }) =>
          <option key={id} value={id}>{label} ({size})</option>)}
      </optgroup>)}
    </select>
  </>;
}

export default function CourseSearch({ quiz, selected, levels }) {
  const [params, setParams] = useSearchParams();
  const [tools, showTools] = useState(false);
  const navigate = useNavigate();
  const { bookmarks, completed } = useStudyProgress();
  const { records } = useProgress();
  const query = params.get('q') || '';
  const level = selected?.id || '';
  const favorites = params.get('favoris') === '1';
  const retryOnly = params.get('revoir') === '1';
  const started = quiz && params.get('encours') === '1';
  const figures = !quiz && params.get('figures') === '1';
  const { pending, partial, retry } = useTextIndex(query);
  const choices = selected ? [selected] : levels;
  const topics = studyTopics.filter(g => !level || level === g.level);
  const oldTheme = params.get('theme');
  const theme = topics.some(g => g.id === oldTheme || sharedTopics[oldTheme]?.includes(g.id)) ? oldTheme : '';
  const change = (key, value) => {
    const target = document.getElementById('catalogue');
    if (target?.getBoundingClientRect().top < 0 && key !== 'q') target.scrollIntoView({ block: 'start', behavior: 'instant' });
    const next = new URLSearchParams(params);
    if (key === 'encours' && value) next.delete('revoir');
    if (key === 'revoir' && value) next.delete('encours');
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
      return item.content && (!figures || catalog['figure:' + item.id]) && (!started || result?.pending) && (!retryOnly || (!result?.pending && result?.missed?.some(i => !result.corrected?.includes(i))));
    });
  const groups = topics.map(topic => {
    const items = results.filter(item => topicOf(item) === topic.id);
    return { ...topic, items, count: items.length };
  });
  const includesTopic = key => !theme || theme === key || sharedTopics[theme]?.includes(key);
  const matches = results.filter(item => includesTopic(topicOf(item)));
  const countFilters = [favorites, retryOnly, figures, started].filter(Boolean).length;
  const grouped = !query.trim() && !favorites && !retryOnly && !started;
  const suggestion = query && !pending && !results.length && !favorites && !figures && !retryOnly && !started && suggestCourse(query, level);
  const shortcuts = theme || countFilters ? [] : studyShortcuts(query, level);
  const resultCount = matches.length + shortcuts.length;
  const reset = () => setParams(quiz && level ? { niveau: level } : {}, { replace: true });
  const renderRow = item => <LessonRow key={item.id} item={item} records={records} quiz={quiz} query={query}
    topic={groups.find(group => group.id === topicOf(item))} heading={grouped}
    bookmarked={bookmarks.includes(item.path)} completed={completed.includes(item.path)} />;
  return <section className={quiz ? 'quiz-library' : 'course-library'} aria-label={quiz ? 'Rechercher un quiz' : 'Rechercher un cours'} id="catalogue">
    <div className="library-tools">
      <div className="library-search bg-white">
        <Search size={20} aria-hidden="true" />
        <input id="course-search" type="search" aria-label="Rechercher un cours" placeholder={quiz ? "Chercher un quiz…" : "Chercher un cours…"} value={query} onChange={(e) => change('q', e.target.value)} />
        {query && <button type="button" className="grid min-h-11 min-w-10 place-items-center" aria-label="Effacer la recherche" onClick={() => { change('q', ''); document.getElementById('course-search')?.focus(); }}><X size={16} /></button>}
      </div>
      <div className="library-levels" role="group" aria-label="Niveau">
        {[{ id: '', shortTitle: 'Tous' }, ...levels].map(item => (
          <button type="button" key={item.id} data-level={item.id} aria-pressed={level === item.id} onClick={() => changeLevel(item.id)}>{item.shortTitle}</button>
        ))}
      </div>
    </div>
    <div className="library-body">
      <div className="library-themes">
        <TopicMenu groups={groups} levels={choices} count={results.length} active={theme} onChange={id => change('theme', id)} />
        <button type="button" className="filter-disclosure" aria-controls="library-checks"
          aria-expanded={tools} onClick={() => showTools(!tools)}>
          <SlidersHorizontal size={16} aria-hidden="true" />Filtres{countFilters ? ' · ' + countFilters : ''}
        </button>
        <div id="library-checks" className="library-checks" data-visible={tools}>
          <label><input type="checkbox" checked={favorites} onChange={event => change('favoris', event.target.checked ? '1' : '')} />Mes favoris</label>
          <label><input type="checkbox" checked={retryOnly} onChange={event => change('revoir', event.target.checked ? '1' : '')} />À corriger</label>
          {quiz && <label><input type="checkbox" checked={started} onChange={event => change('encours', event.target.checked ? '1' : '')} />En cours</label>}
          {!quiz && <label><input type="checkbox" checked={figures} onChange={event => change('figures', event.target.checked ? '1' : '')} />Avec figure</label>}
        </div>
      </div>
      <div className="min-w-0">
        <div className={'library-result-count flex min-h-10 items-center justify-between gap-2 text-sm text-ink-600' + (grouped && !theme && !countFilters && !query ? ' is-default' : '')}>
          <h2 className="sr-only">Résultats</h2>
          <p role="status">{pending ? 'Recherche dans les cours…' : `${resultCount} ${query ? 'résultat' : quiz ? 'quiz' : 'cours'}${query && resultCount > 1 ? 's' : ''}`}</p>
          {(theme || favorites || figures || query || retryOnly || started) && <button className="min-h-10 font-semibold text-biogy-800 underline" onClick={reset}>Réinitialiser</button>}
        </div>
        {partial && <p className="notice my-3" role="alert">La recherche est limitée aux titres et résumés. <button className="underline" onClick={retry}>Réessayer</button></p>}
        {shortcuts.length > 0 && <nav className="mb-4 flex flex-wrap gap-2" aria-label="Outils associés">
          {shortcuts.map(([path, title]) => <Link key={path} to={path} className="btn-secondary">{title}<CornerDownRight size={15}/></Link>)}
        </nav>}
        {matches.length ? (grouped ? groups.map(group => {
          if (!group.count || !includesTopic(group.id)) return null;
          return <section key={group.id} className="library-group">
            <GroupTitle topic={group} count={group.count} quiz={quiz} level={choices.find(l => l.id === group.level).title} />
            <ul className="chapter-list">{group.items.map(renderRow)}</ul>
          </section>;
        }) : <ul className="chapter-list results">{matches.map(renderRow)}</ul>) : !pending && !shortcuts.length && <div className="card mt-3 p-6">
          <h3 className="font-display text-2xl">Aucun résultat pour cette sélection</h3>
          {suggestion && <button className="study-tool" onClick={() => {
            change('q', suggestion);
            document.getElementById('course-search')?.focus();
          }}>Rechercher « {suggestion} »</button>}
          <p className="mt-2 text-ink-600">{favorites && !bookmarks.length ? 'Ouvre un cours et choisis « Garder en favori » pour le retrouver ici.' :
            retryOnly ? 'Ce filtre affiche les quiz terminés dans lesquels il te reste des erreurs.' : 'Essaie un mot plus court ou enlève un filtre.'}</p>
          <button className="btn-secondary mt-4" onClick={reset}>Effacer les filtres</button>
        </div>}
        {matches.length > 4 && <a className="library-up" href="#catalogue"><ArrowUp size={16} aria-hidden="true" />Revenir aux filtres</a>}
      </div>
    </div>
  </section>;
}
