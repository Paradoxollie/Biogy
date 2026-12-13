import React, { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import TeacherGuide from './TeacherGuide';
import { useAuth } from '../context/AuthContext';

const TeacherProgress = lazy(() => import('./TeacherProgress'));
const PendingProjects = lazy(() => import('./PendingProjects'));
const ManageAccounts = lazy(() => import('./ManageAccounts'));
const AdminLabSubmissionsPanel = lazy(() => import('./AdminLabSubmissionsPanel'));

const sections = [
  ['suivi', '/admin?onglet=suivi', 'Progression'],
  ['posts', '/admin', 'Projets à valider'],
  ['users', '/admin?onglet=users', 'Comptes'],
  ['lab', '/admin?onglet=lab', 'TP à corriger'],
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

  return <div className="page py-6 sm:py-8">
    <div className="teacher-bar mb-5 flex items-center justify-between gap-2">
      <h1 className="font-display text-display-lg">Espace enseignant</h1>
      <TeacherGuide />
    </div>
    <nav className="teacher-tabs no-print mb-6 flex flex-wrap gap-2 border-b border-surface-line pb-3" aria-label="Administration">
      {sections.map(([id, path, title]) => <Link key={id} to={path} aria-current={activeTab === id ? 'page' : undefined}
        className={activeTab === id ? 'btn-primary' : 'btn-secondary'}>{title}</Link>)}
    </nav>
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
