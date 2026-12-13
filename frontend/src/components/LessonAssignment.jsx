import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import { taskProgress } from '../data/progressSummary';
import { lessonTask } from '../data/lessonTask';
import { TaskEditor } from './ClassTask';

const ClassInvitations = lazy(() => import('./ClassInvitations'));

// L’enseignante peut montrer son cours pendant la préparation.
// Cette fenêtre ne charge ni la liste des élèves ni leurs résultats.
function Message({ title, children, onClose }) {
  const box = useRef(null);
  useEffect(() => {
    const modal = box.current;
    modal.showModal();
    return () => modal.close();
  }, []);
  return <dialog className="task-editor" aria-labelledby="course-task-title" ref={box}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-[1.65rem] leading-tight" id="course-task-title">{title}</h2>
        <button type="button" aria-label="Fermer" className="task-close" onClick={onClose}><X size={18} /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export default function LessonAssignment({ id, tab, onClose }) {
  const { userInfo, logout } = useAuth();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const { token } = userInfo;
  const [choices, setChoices] = useState(null);
  const [error, setError] = useState('');
  const [inviting, setInviting] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(null);
  const unauthorized = useCallback(() => {
    logout();
    navigate('/login', { state: { from: pathname + search + hash, sessionExpired: true } });
  }, [logout, navigate, pathname, search, hash]);

  useEffect(() => {
    if (inviting) return undefined;
    let active = true;
    apiRequest('/progress/task', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(data => { if (active) setChoices(data); })
      .catch(reason => {
        if (!active) return;
        if (reason.status === 401) unauthorized();
        else setError(reason.message);
      });
    return () => { active = false; };
  }, [token, attempt, inviting, unauthorized]);

  if (saved) {
    const work = taskProgress(saved);
    return <Message title="Consigne enregistrée" onClose={onClose}>
      <p className="mt-4 flex items-center gap-2 font-semibold text-biogy-800"><CheckCircle size={18} />{saved.group}</p>
      <p className="mt-2 text-sm leading-6">{work.course.title} · {work.steps.map(step => step.title).join(' · ')}</p>
      <p className="mt-3 text-sm leading-6 text-ink-700">Les élèves retrouveront le travail dans « Ma progression ». Si la page est déjà ouverte, la consigne s’actualise toutes les 30 secondes.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={onClose}>{saved.lesson.startsWith('synthese:') ? 'Revenir au dossier' : 'Revenir au cours'}</button>
        <Link className="btn-secondary" to="/admin?onglet=suivi">Suivi des élèves</Link>
      </div>
    </Message>;
  }
  if (inviting) return <Suspense fallback={<Message title="Ouverture des invitations…" onClose={onClose} />}>
    <ClassInvitations groups={[]} token={token} onUnauthorized={unauthorized} onUpdate={() => setChoices(null)}
      onClose={() => setInviting(false)} />
  </Suspense>;
  if (error || !choices) return <Message title="Donner à la classe" onClose={onClose}>
    {error ? <>
      <p className="mt-3" role="alert">{error}</p>
      <button type="button" className="btn-secondary mt-4" onClick={() => { setError(''); setAttempt(n => n + 1); }}>Réessayer</button>
    </> : <p className="mt-3" role="status">Recherche de tes groupes…</p>}
  </Message>;
  if (!choices.groups.length) return <Message title="Créer le premier groupe" onClose={onClose}>
    <p className="mt-2 text-sm leading-6">Crée une invitation puis ferme sa fenêtre pour donner ce travail. Les élèves pourront s’inscrire plus tard.</p>
    <div className="mt-5 flex flex-wrap gap-2">
      <button className="btn-primary" type="button" onClick={() => setInviting(true)}>Inviter ma classe</button>
      <Link to="/admin?onglet=suivi" className="btn-secondary">Organiser les groupes</Link>
    </div>
  </Message>;
  const groupSizes = new Map(choices.groups.map(group => [group.name, group.count]));
  return <TaskEditor groups={[...groupSizes.keys()]} groupSizes={groupSizes} tasks={choices.tasks} token={token}
    preset={lessonTask(id, tab, hash)} initial={{ lesson: id }} onSaved={(_, task) => setSaved(task)}
    onUnauthorized={unauthorized} onClose={onClose} />;
}
