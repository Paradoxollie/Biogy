import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { loadLesson } from '../data/lessonRegistry';
import { courseIndex } from '../data/courseIndex';
import { revisionQuestions } from '../data/revisionQuestions';
import { dateLabel, progressSummary } from '../data/progressSummary';
import { practicePlan, recallPlan } from '../data/practicePlan';
import { questionTypes } from '../data/questionTypes';
import { Round } from './QuizSession';
import SyncStatus from './SyncStatus';

async function question(origin) {
  const [kind, id] = origin.key.split(':');
  const course = kind === 'quiz' ? courseIndex.find(item => item.id === id) : null;
  const list = course ? (await loadLesson(id))?.review.quiz : revisionQuestions[id];
  const item = list?.[origin.index];
  if (!item) throw new Error('Question indisponible');
  return { ...item, origin, coursePath: course?.path || `/apprendre/${origin.level}/${item.course}` };
}

function Practice({ records, level, refresh, delayed, type }) {
  // Garder les mêmes questions et le même ordre pendant la séance,
  // même quand une bonne réponse disparaît de la liste à reprendre.
  const summary = progressSummary({ records }, level);
  const current = delayed ? recallPlan(summary, level) : practicePlan(summary, level, type);
  const [plan] = useState(current);
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all(plan.queue.map(question)).then(rows => {
      if (active) setItems(rows);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [plan]);

  if (!plan.count && delayed) return <div className="card mt-5 p-6">
    <h2 className="font-display text-2xl">Aucune question à vérifier pour le moment</h2>
    <p className="mt-2 leading-7">{plan.next ? 'Prochaine révision possible le ' + dateLabel(plan.next) + '.'
      : 'Après avoir corrigé une erreur en reprise, reviens ici deux jours plus tard pour vérifier que tu retrouves la réponse.'}</p>
    <Link to="/progression" className="btn-primary mt-4">Ma progression</Link>
  </div>;
  if (!plan.count) return <div className="card mt-5 p-6">
    <h2 className="font-display text-2xl">Aucune erreur à reprendre pour le moment</h2>
    <p className="mt-2 leading-7">{type ? 'Il ne reste aucune question disponible de ce type dans tes reprises.' : 'Termine un quiz pour retrouver ici les questions qui t’ont posé problème.'}</p>
    <Link to={'/quiz' + (level ? '?niveau=' + level : '')} className="btn-primary mt-4">Choisir un quiz</Link>
  </div>;
  if (error) return <div role="alert" className="mt-6">
    <p>Certaines questions n’ont pas pu être chargées. Tes résultats restent enregistrés.</p>
    <button className="btn-secondary mt-4" onClick={refresh}>Réessayer</button>
  </div>;
  return <>
    <p className="mt-2 mb-5 leading-7 text-ink-700">
      {delayed ? 'Tu as corrigé ces questions il y a au moins deux jours. Essaie de retrouver la réponse sans relire ton cours.'
        : (plan.queue.length === 1 ? 'Une question' : plan.queue.length + ' questions') + ' à retravailler. Chaque correction rejoint ton bilan d’origine.'}
      {' '}Tes notes restent inchangées.
    </p>
    {items ? <Round items={items} mixed={{ records, remaining: current.count, delayed }} refresh={refresh} />
      : <p role="status">Préparation des questions…</p>}
  </>;
}

export default function PracticePage({ delayed = false }) {
  const { userInfo } = useAuth();
  const { records, ready } = useProgress();
  const [params] = useSearchParams();
  const level = ['premiere', 'terminale'].includes(params.get('niveau')) ? params.get('niveau') : '';
  const type = !delayed && Object.hasOwn(questionTypes, params.get('type')) ? params.get('type') : '';
  const [session, setSession] = useState(0);
  const heading = useRef(null);
  const refresh = () => {
    setSession(n => n + 1);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  return <div className="page max-w-3xl py-6 sm:py-10">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
      <Link className="study-tool" to={'/quiz' + (level ? '?niveau=' + level : '')}><ArrowLeft size={16} />Tous les quiz</Link>
      <SyncStatus />
    </div>
    <h1 className="scroll-mt-24 font-display text-display-md" tabIndex={-1} ref={heading}>{delayed ? 'Qu’ai-je retenu ?' : type ? questionTypes[type].title : 'Reprendre mes erreurs'}</h1>
    {type && <p className="mt-4 leading-7 text-biogy-800">{questionTypes[type].tip}</p>}
    {!ready ? <p role="status">Recherche de tes résultats…</p> :
      <Practice key={`${userInfo?._id || 'guest'}:${level}:${session}:${delayed}:${type}`} level={level} records={records} refresh={refresh} delayed={delayed} type={type} />}
  </div>;
}
