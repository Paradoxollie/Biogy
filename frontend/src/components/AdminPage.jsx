import React, { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ChartNoAxesCombined, Files, Images, UsersRound } from 'lucide-react';
import TeacherGuide from './TeacherGuide';
import './topic-colors.css';
import './teacher-space.css';
import { useAuth } from '../context/AuthContext';

const TeacherProgress = lazy(() => import('./TeacherProgress'));
const PendingProjects = lazy(() => import('./PendingProjects'));
const ManageAccounts = lazy(() => import('./ManageAccounts'));
const AdminLabSubmissionsPanel = lazy(() => import('./AdminLabSubmissionsPanel'));

const sections = [
  ['suivi', '/admin?onglet=suivi', 'Progression', ChartNoAxesCombined, 'lagoon'],
  ['posts', '/admin', 'Projets à valider', Images, 'iris'],
  ['users', '/admin?onglet=users', 'Comptes', UsersRound, 'cobalt'],
  ['lab', '/admin?onglet=lab', 'TP à corriger', Files, 'rust'],
];

function TeacherWorkspace({ userInfo, activeTab, returnTo }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  // La classe et les commentaires non publiés restent en mémoire uniquement
  // pendant la visite de cet enseignant dans l’espace de travail.
  const [tracking, setTracking] = useState({});
  const drafts = useRef(new Map());
  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/login', { state: { from: returnTo, sessionExpired: true } });
  }, [logout, navigate, returnTo]);
  const props = { userInfo, onUnauthorized: handleUnauthorized };

  return <div className="page teacher-space">
    <div className="teacher-masthead">
    <div className="teacher-bar mb-5 flex items-center justify-between gap-2">
      <h1 className="font-display text-display-lg">Espace <em className="accent-italic">enseignant</em></h1>
      <TeacherGuide />
    </div>
    <nav className="teacher-tabs no-print mb-6 flex flex-wrap gap-2 border-b border-surface-line pb-3" aria-label="Administration">
      {sections.map(([id, path, title, Icon, ink]) => <Link key={id} to={path} data-topic={ink} aria-current={activeTab === id ? 'page' : undefined}
        className={activeTab === id ? 'btn-primary' : 'btn-secondary'}><Icon size={17} aria-hidden="true" />{title}</Link>)}
    </nav>
    </div>
    <Suspense fallback={<p role="status">Ouverture de la rubrique…</p>}>
      {activeTab === 'posts' ? <PendingProjects {...props} />
        : activeTab === 'suivi' ? <TeacherProgress {...props} initial={tracking} onFilters={setTracking} />
        : activeTab === 'users' ? <ManageAccounts {...props} />
        : <AdminLabSubmissionsPanel {...props} drafts={drafts} returnToStudent={tracking.studentId} />}
    </Suspense>
  </div>;
}

export default function AdminPage() {
  const [params] = useSearchParams();
  const tab = params.get('onglet');
  const activeTab = sections.some(([id]) => id === tab) ? tab : 'posts';
  const { userInfo, loadingAuth } = useAuth();
  if (loadingAuth) return <p role="status" className="page py-8">Vérification de la session…</p>;
  const returnTo = '/admin' + (params.size ? '?' + params.toString() : '');
  if (!userInfo) return <Navigate to="/login" replace state={{ from: returnTo }} />;
  if (userInfo.role !== 'admin') return <Navigate to="/progression" replace />;
  return <TeacherWorkspace key={userInfo._id} userInfo={userInfo} activeTab={activeTab} returnTo={returnTo} />;
}
