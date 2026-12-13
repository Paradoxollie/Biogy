import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPortal, flushSync } from 'react-dom';
import { ArrowUpRight, ClipboardList, Clock3, Download, Pause, Play, Printer, QrCode, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';
import { taskProgress } from '../../data/progressSummary';
import { readStorage, studentStorageKey, writeStorage } from '../../utils/storage';
import { clockKey, displayTime, remainingTime } from '../../data/synthesis/work';
import { references } from '../../data/synthesis/references';
import { revisionPdf } from '../../data/revisionPdf.mjs';
import SyncStatus from '../SyncStatus';

const LessonAssignment = lazy(() => import('../LessonAssignment'));
const LessonShare = lazy(() => import('../lesson/LessonShare'));

export function WritingAssignment({ id, exam = false }) {
  const { userInfo } = useAuth();
  const { task, records } = useProgress();
  const { hash, search } = useLocation();
  const button = useRef(null);
  const [open, show] = useState('');
  const lesson = 'synthese:' + id;
  if (userInfo?.role !== 'admin') {
    if (task?.lesson !== lesson || (exam && !task.steps?.includes('exam'))) return null;
    const work = taskProgress(task, records);
    return work && <Link className="study-tool" to="/progression#travail">
      <ClipboardList size={15}/>Travail de la classe · {work.count}/{work.steps.length}
    </Link>;
  }
  const close = () => {
    show('');
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  };
  function display(dialog, event) {
    button.current = event.currentTarget;
    show(dialog);
  }
  return <>
    <button className="study-tool" aria-haspopup="dialog" onClick={event => display('task', event)}>
      <ClipboardList size={15} aria-hidden="true"/>Donner à la classe
    </button>
    <button className="study-tool" aria-haspopup="dialog" onClick={event => display('share', event)}
      aria-label="Partager le lien ou le QR code"><QrCode size={15} aria-hidden="true"/>Partager</button>
    {open && createPortal(<Suspense fallback={<p role="status">Ouverture…</p>}>
      {open === 'task' ? <LessonAssignment id={lesson} tab={exam ? 'exam' : 'writing'} onClose={close}/> :
        <LessonShare id={id} writing tab={exam ? 'exam' : new URLSearchParams(search).get('mode')} hash={hash} onClose={close}/>}
    </Suspense>, document.body)}
  </>;
}

export function useLocalWork(key, restore) {
  const { userInfo } = useAuth();
  const storage = studentStorageKey(userInfo, key);
  const [work, show] = useState(() => restore(readStorage(storage)));
  const current = useRef(work);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    if (saved) return;
    const warn = event => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saved]);
  function update(patch) {
    const next = { ...current.current, ...patch };
    current.current = next;
    show(next);
    setSaved(writeStorage(storage, next));
  }
  return { work, saved, update };
}

export function Breadcrumbs({ exam = false, home = false }) {
  return <nav className="syn-crumbs" aria-label="Fil d’Ariane">
    <Link to="/apprendre/terminale">Terminale STL</Link><span aria-hidden="true">/</span>
    {home ? <span>Préparer le bac</span> : <Link to="/bac/synthese">Atelier de synthèse</Link>}
    {exam && <><span aria-hidden="true">/</span>Bac blanc</>}
  </nav>;
}

export function WorkStatus({ saved, exam = false }) {
  const { userInfo } = useAuth();
  return <div className="syn-status">
    <SyncStatus />
    <p>{saved ? 'Tes textes restent dans ce navigateur.' : <strong role="alert">Sauvegarde bloquée. Télécharge ta copie avant de quitter.</strong>}{' '}
      {userInfo ? (exam ? 'Seules les questions renseignées sont signalées.' : 'Seules les étapes déclarées sont signalées à ton enseignante.') :
        <>Sur un poste partagé, <Link to="/progression">efface tes données en partant</Link>.</>}</p>
  </div>;
}

export function SourceLinks({ names, heading = 'Pour vérifier les notions' }) {
  return <details className="syn-sources">
    <summary>{heading}</summary>
    <ul>{names.map(name => <li key={name}><a href={references[name].href} target="_blank" rel="noreferrer">
      {references[name].title}<ArrowUpRight size={14} aria-hidden="true"/>
    </a></li>)}</ul>
  </details>;
}

export function Clock({ id, minutes }) {
  const { userInfo } = useAuth();
  const key = studentStorageKey(userInfo, clockKey(id));
  const duration = minutes * 60_000;
  const [timer, setTimer] = useState(() => readStorage(key, null));
  const [now, setNow] = useState(Date.now);
  const [confirm, setConfirm] = useState(false);
  const remaining = remainingTime(timer, duration, now);
  const running = !!timer?.end && remaining > 0;
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const handle = window.setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(handle); document.removeEventListener('visibilitychange', tick); };
  }, [running]);
  useEffect(() => {
    const reload = e => { if (e.key === key) { setTimer(readStorage(key)); setNow(Date.now()); } };
    window.addEventListener('storage', reload);
    return () => window.removeEventListener('storage', reload);
  }, [key]);
  function change(action) {
    const t = Date.now();
    const time = remainingTime(timer, duration, t);
    const value = action === 'reset' ? null : running ? { remaining: time } : { end: t + time };
    setTimer(value); setNow(t); setConfirm(false);
    writeStorage(key, value);
  }
  return <div className="syn-clock">
    <div><Clock3 size={16} aria-hidden="true"/><span role="timer" aria-label="Temps restant">{displayTime(remaining)}</span>
      {!!remaining && <button className="study-tool" onClick={() => change('toggle')}>{running ?
        <><Pause size={13}/>Pause</> : <><Play size={13}/>{timer ? 'Reprendre' : 'Démarrer'}</>}</button>}
      {timer && !confirm && <button className="study-tool" onClick={() => setConfirm(true)} aria-label="Réinitialiser le minuteur"><RotateCcw size={15}/></button>}
      {confirm && <><button className="study-tool" onClick={() => change('reset')}>Remettre à zéro</button>
        <button className="study-tool" onClick={() => setConfirm(false)}>Annuler</button></>}
    </div>
    {!remaining && <p role="status">Temps écoulé. Tu peux finir ta copie.</p>}
    {minutes === 180 && running && <p>{remaining > 1800000 ? 'Garde 30 min pour la synthèse.' : 'Dernière demi-heure · Pense à la synthèse.'}</p>}
  </div>;
}

function saveText(name, text) {
  const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'Biogy-' + name + '.txt';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 20_000);
}

export function WorkActions({ name, text, previous, onReset, canReset, children }) {
  const [confirm, ask] = useState(false);
  return <div className="syn-actions">
    {children}
    {canReset && <button className="study-tool" onClick={() => saveText(name, text)}><Download size={15}/>Télécharger ma copie</button>}
    {previous && <details className="syn-previous">
      <summary>Essai précédent</summary>
      <p>{previous}</p><button className="study-tool" onClick={() => saveText(name + '-precedent', previous)}><Download size={15}/>Garder cet essai</button>
    </details>}
    {canReset && !confirm && <button className="study-tool" onClick={() => ask(true)}><RotateCcw size={15}/>Nouvel essai</button>}
    {confirm && <div className="syn-reset">
      <p>Cette copie sera conservée sous « Essai précédent » sur cet appareil.{previous && ' Elle remplacera l’ancien essai. Télécharge-le pour le garder.'} Les étapes déjà déclarées restent dans le suivi.</p>
      <button className="btn-secondary" onClick={() => ask(false)}>Annuler</button>
      <button className="btn-primary" onClick={() => { ask(false); onReset(); }}>Conserver et recommencer</button>
    </div>}
  </div>;
}

// Le raccourci d’impression imprime le sujet vierge par défaut. Sans intervention
// explicite, les annotations et la copie restent hors des exemplaires élèves.
export function usePrintSheet() {
  const [kind, setKind] = useState('subject');
  useEffect(() => {
    const restore = () => setKind('subject');
    window.addEventListener('afterprint', restore);
    return () => window.removeEventListener('afterprint', restore);
  }, []);
  return {
    kind,
    print(mode) {
      flushSync(() => setKind(mode));
      window.print();
    },
  };
}

export function PrintButton({ print, kind = 'subject', children }) {
  return <button className="study-tool" onClick={() => print(kind)}><Printer size={15} aria-hidden="true"/>{children}</button>;
}

export function DownloadSheet({ id, kind }) {
  const title = id === 'methode' ? 'la méthode' : kind === 'key' ? 'le corrigé' : 'le sujet';
  return <a className="study-tool" download href={revisionPdf(id, kind)}>
    <Download size={15} aria-hidden="true"/>Télécharger {title} · PDF
  </a>;
}
