import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookOpenCheck, History, RotateCcw } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { progressSummary, nextStudyStep, taskProgress } from '../data/progressSummary';

export default function StudyDashboard({ localStudy }) {
  const { recent, bookmarks, clear } = localStudy;
  const { records, submissions, task } = useProgress();
  const work = taskProgress(task, records);
  const summary = progressSummary({ records, submissions });
  const latest = summary.latest;
  const local = recent[0];
  const action = nextStudyStep(summary);
  const next = work?.next ? { ...work.next, label: 'En classe · ' + work.next.title, hint: true, title: work.course.title } : !action?.pending && local && (!latest || local.visited > Date.parse(latest.updatedAt) + 2000)
    ? local : action || latest || local;
  if (!next && !bookmarks.length) return null;
  return <section className="home-recent" aria-label="Mon espace de travail">
    {next && <Link to={next.path} className="flex-1">
      {work?.next ? <BookOpenCheck size={17} /> : <History size={17} />}<span><b>{next.hint ? next.label : next.finished ? 'Dernier travail' : 'Reprendre'}</b> · {next.title}</span><ArrowRight size={16} />
    </Link>}
    {work && <Link to="/progression#travail">Travail de la classe ({work.count}/{work.steps.length})</Link>}
    <Link to="/apprendre?favoris=1"><Bookmark size={16} />Mes favoris ({bookmarks.length})</Link>
    {(bookmarks.length > 0 || recent.length > 0) && <button className="header-icon" type="button" aria-label="Effacer mes repères locaux" title="Effacer l’historique et les favoris sur cet appareil"
      onClick={() => { if (window.confirm('Effacer l’historique et les favoris sur cet appareil ? Ta progression et tes réponses sont conservées.')) clear(); }}>
      <RotateCcw size={15} />
    </button>}
  </section>;
}
