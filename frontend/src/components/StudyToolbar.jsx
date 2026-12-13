import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bookmark, Check, ClipboardList, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PrintLesson from './lesson/PrintLesson';
import { useProgress } from '../context/ProgressContext';
import useStudyProgress from '../hooks/useStudyProgress';
import SyncStatus from './SyncStatus';

const LessonAssignment = lazy(() => import('./LessonAssignment'));
const LessonShare = lazy(() => import('./lesson/LessonShare'));

export default function StudyToolbar({ id, path, title, levelTitle }) {
  const { userInfo } = useAuth();
  const [assigning, setAssigning] = useState(false);
  const assignButton = useRef(null);
  const [sharing, setSharing] = useState(false);
  const shareButton = useRef(null);
  const closeShare = () => {
    setSharing(false);
    requestAnimationFrame(() => shareButton.current?.focus({ preventScroll: true }));
  };
  const closeEditor = () => {
    setAssigning(false);
    requestAnimationFrame(() => assignButton.current?.focus({ preventScroll: true }));
  };
  const { bookmarks, completed, toggle, recordVisit, storageAvailable } = useStudyProgress();
  const { records, track } = useProgress();
  const { search, hash } = useLocation();
  const tab = hash === '#qcm' ? 'quiz' : new URLSearchParams(search).get('onglet');
  const currentPath = path + (['bilan', 'quiz', 'guide'].includes(tab) ? '?onglet=' + tab : '');
  useEffect(() => { recordVisit({ path: currentPath, title, levelTitle, visited: Date.now() }); }, [currentPath, title, levelTitle, recordVisit]);
  const bookmarked = bookmarks.includes(path);
  const key = 'course:' + id;
  const reviewed = records[key]?.reviewed ?? completed.includes(path);
  const mark = () => {
    track({ key, reviewed: !reviewed });
    if (completed.includes(path) === reviewed) toggle('completed', path);
  };
  const bookmarkTitle = bookmarked ? 'Dans mes favoris' : 'Garder en favori';
  const reviewTitle = reviewed ? 'Cours revu' : 'Marquer comme revu';
  return <><div className="no-print lesson-tools">
    <div className="lesson-tool-buttons">
      <button type="button" aria-pressed={bookmarked} title={bookmarkTitle} aria-label={bookmarkTitle} onClick={() => toggle('bookmarks', path)} className="study-tool">
        <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} /><span>{bookmarkTitle}</span>
      </button>
      <button type="button" aria-pressed={reviewed} title={reviewTitle} aria-label={reviewTitle} onClick={mark} className="study-tool">
        <Check size={16} /><span>{reviewTitle}</span>
      </button>
      {userInfo?.role === 'admin' && <button type="button" className="study-tool give-work" ref={assignButton}
        title="Donner à la classe" aria-label="Donner à la classe" aria-haspopup="dialog" onClick={() => setAssigning(true)}>
        <ClipboardList size={16} aria-hidden="true" /><span>Donner à la classe</span>
      </button>}
      <button type="button" className="study-tool share-study" ref={shareButton} title="Partager le lien ou le QR code"
        aria-label="Partager le lien ou le QR code" aria-haspopup="dialog" onClick={() => setSharing(true)}>
        <QrCode size={16} aria-hidden="true" /><span>Partager</span>
      </button>
      <PrintLesson key={currentPath} tab={tab} title={title} />
    </div>
    {storageAvailable ? <SyncStatus compact /> : <p className="text-sm text-accent-800" role="status">Favoris temporaires sur cet appareil.</p>}
  </div>
    {assigning && userInfo?.role === 'admin' && <Suspense fallback={<p role="status">Ouverture de la consigne…</p>}>
      <LessonAssignment id={id} tab={tab} onClose={closeEditor} />
    </Suspense>}
    {sharing && <Suspense fallback={<p role="status">Ouverture du partage…</p>}>
      <LessonShare key={currentPath + hash} id={id} tab={tab} hash={hash} onClose={closeShare} />
    </Suspense>}
  </>;
}
