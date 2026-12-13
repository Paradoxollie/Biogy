import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowUpRight, BookOpen, ChartNoAxesColumn, CircleHelp, Search, FolderOpen, Layers3, Menu, MessagesSquare, Microscope, Newspaper, UserRound, X } from 'lucide-react';
import usePageNavigation from '../hooks/usePageNavigation';
import { useAuth } from '../context/AuthContext';
import SystemStatusBanner from './SystemStatusBanner';
import ThemeToggle from './ui/ThemeToggle';
import './notebook-shell.css';

const QuickSearch = lazy(() => import('./QuickSearch'));

const NAV_ITEMS = [
  { name: 'Cours', path: '/apprendre', Icon: BookOpen },
  { name: 'Quiz', path: '/quiz', Icon: CircleHelp },
  { name: 'Laboratoire', path: '/laboratoire', Icon: Microscope },
  { name: 'Révisions', path: '/revisions', Icon: Layers3 },
  { name: 'Forum', path: '/forum', Icon: MessagesSquare },
  { name: 'Projets', path: '/projets', Icon: FolderOpen },
  { name: 'Actualités', path: '/actualites', Icon: Newspaper },
];

export function Wordmark({ light = false, className = '' }) {
  return (
    <span className={`biogy-brand ${light ? 'is-light' : ''} ${className}`}>
      <svg viewBox="0 0 42 42" aria-hidden="true">
        <circle cx="21" cy="21" r="20" fill="currentColor" />
        {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`rotate(${i * 36} 21 21)`}>
          <path d="M21 5.3v6.2" stroke={i % 2 ? '#9fe4c8' : '#f6f5da'} strokeWidth="2.7" strokeLinecap="round" />
          <circle cx="25.25" cy="7.9" r="1" fill="#9fe4c8" />
        </g>)}
        <circle cx="21" cy="21" r="5.8" fill="#f3bd6a" />
      </svg>
      <span>Biogy</span>
    </span>
  );
}

function SearchButton() {
  const box = useRef(null);
  const input = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const show = () => {
    if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
    box.current?.showModal();
    setOpen(true);
    input.current?.focus();
  };
  useEffect(() => {
    function keyboard(event) {
      if (event.defaultPrevented || event.isComposing || event.target.isContentEditable ||
          event.target.closest('input, textarea, select')) return;
      if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') ||
          (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey)) {
        event.preventDefault();
        show();
      }
    }
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, []);
  useEffect(() => { box.current?.close(); }, [location.key]);
  return <>
    <button className="header-icon" aria-label="Rechercher un cours" title="Rechercher un cours (Ctrl + K)" aria-keyshortcuts="Control+k Meta+k /" aria-haspopup="dialog" onClick={show}><Search size={21} /></button>
    <dialog className="quick-modal" ref={box} aria-label="Recherche rapide" onClose={() => { setOpen(false); setQuery(''); }}
      onClick={e => { if (e.target === e.currentTarget || e.target.closest('a')) box.current.close(); }}>
      <form className="quick-field" onSubmit={event => {
        event.preventDefault();
        box.current.close();
        navigate(query.trim() ? '/apprendre?q=' + encodeURIComponent(query.trim()) : '/apprendre');
      }}>
        <Search size={21} aria-hidden="true" />
        <input ref={input} value={query} type="search" autoComplete="off" placeholder="Rechercher dans les cours…" aria-label="Rechercher dans les cours" onChange={event => setQuery(event.target.value)} />
        <button className="header-icon" type="button" onClick={() => box.current.close()} aria-label="Fermer la recherche"><X size={20} /></button>
      </form>
      {open && <Suspense fallback={<p role="status" className="p-5">Ouverture du catalogue…</p>}><QuickSearch query={query} onSuggest={value => {
        setQuery(value);
        input.current?.focus();
      }} /></Suspense>}
    </dialog>
  </>;
}

function Layout({ children }) {
  const { userInfo, logout, loadingAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dialog = useRef(null);
  const openButton = useRef(null);
  const openMenu = () => {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    openButton.current?.setAttribute('aria-expanded', 'true');
  };
  const closeMenu = () => {
    if (dialog.current?.open) dialog.current.close();
  };
  usePageNavigation();
  useEffect(closeMenu, [location.pathname, location.hash]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const resize = () => closeMenu();
    wide.addEventListener('change', resize);
    return () => {
      wide.removeEventListener('change', resize);
    };
  }, []);

  const quizTab = location.pathname.startsWith('/apprendre/') &&
    (new URLSearchParams(location.search).get('onglet') === 'quiz' || location.hash === '#qcm');
  const primaryLink = ({ name, path }) => quizTab && ['/apprendre', '/quiz'].includes(path)
    ? <Link key={path} to={path} className="notebook-nav-link" aria-current={path === '/quiz' ? 'page' : undefined}>{name}</Link>
    : <NavLink key={path} to={path} className="notebook-nav-link">{name}</NavLink>;

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/login');
  };
  const returnTo = location.pathname + location.search + location.hash;
  const accountReturn = ['/login', '/register', '/change-password'].includes(location.pathname) ? '/' : returnTo;

  const accountLinks = userInfo ? (
    <>
      {userInfo.role === 'admin'
        ? <Link className="btn-primary" to="/admin?onglet=suivi"><ChartNoAxesColumn size={17} />Suivi des élèves</Link>
        : <Link className="btn-primary" to="/progression"><ChartNoAxesColumn size={17} />Ma progression</Link>}
      <Link to="/formules" className="btn-secondary">Mes formules</Link>
      <Link to="/profile" className="btn-secondary">Mon profil</Link>
      {userInfo.role === 'admin' ? <>
        <Link to="/admin?onglet=lab" className="btn-secondary">Corriger les TP</Link>
        <Link to="/admin" className="btn-secondary">Administration</Link>
      </> : <Link to="/mes-copies" className="btn-secondary">Mes TP envoyés</Link>}
      <button type="button" onClick={handleLogout} className="btn-ghost">Se déconnecter</button>
    </>
  ) : (
    <>
      <Link to="/login" state={{ from: accountReturn }} className="btn-primary">Se connecter</Link>
      <Link to="/register" state={{ from: accountReturn }} className="btn-secondary">Créer mon compte</Link>
    </>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-paper text-ink-900">
        <a href="#main-content" className="skip-link">Aller au contenu</a>
        <header className="site-header notebook-header">
          <div className="page flex min-h-[70px] items-center gap-1 sm:gap-2">
            <Link to="/" aria-label="Accueil Biogy" className="mr-auto shrink-0 lg:mr-1"><Wordmark /></Link>
            <nav aria-label="Navigation principale" className="hidden flex-1 items-center justify-center gap-0.5 lg:flex">
              {NAV_ITEMS.map(primaryLink)}
            </nav>
            <nav aria-label="Accès rapides" className="hidden items-center gap-1 md:flex lg:hidden">
              {NAV_ITEMS.slice(0, 4).map(primaryLink)}
            </nav>
            <SearchButton />
            <ThemeToggle className="shrink-0" />
            {!userInfo && <Link to="/login" state={{ from: accountReturn }} aria-busy={loadingAuth}
              className="btn-primary ml-2 hidden min-h-11 shrink-0 px-4 py-2 lg:inline-flex"><UserRound size={17} aria-hidden="true" />Se connecter</Link>}
            <button type="button" ref={openButton} onClick={openMenu}
              aria-controls="mobile-navigation" aria-expanded="false" aria-haspopup="dialog"
              className={`notebook-menu-button ${userInfo ? '' : 'wide-hidden'}`}>
              <Menu size={20} className="lg:hidden" aria-hidden="true" /><span className="max-[370px]:sr-only lg:hidden">Menu</span>
              {userInfo && <><UserRound size={17} className="hidden lg:block" aria-hidden="true" /><span className="hidden lg:inline">Mon compte</span></>}
            </button>
          </div>
        </header>
        <dialog ref={dialog} id="mobile-navigation" aria-labelledby="menu-title" className="notebook-menu"
          onClose={() => {
            if (!dialog.current?.open) openButton.current?.setAttribute('aria-expanded', 'false');
          }}
          onClick={event => {
            if (event.target === event.currentTarget || event.target.closest('a')) closeMenu();
          }}>
          <div className="notebook-menu-inner">
            <div className="flex items-center justify-between gap-5">
              <h2 id="menu-title" className="font-display text-[2rem] leading-tight"><span className="lg:hidden">Menu Biogy</span><span className="hidden lg:inline">Mon compte</span></h2>
              <button type="button" autoFocus aria-label="Fermer le menu" onClick={closeMenu} className="notebook-menu-button"><X size={18} aria-hidden="true" />Fermer</button>
            </div>
            <nav aria-label="Tous les espaces" className="my-5 border-t border-surface-line lg:hidden">
              {NAV_ITEMS.map(({name, path, Icon}) => (
                <NavLink key={path} to={path} className="notebook-menu-link">
                  <Icon size={19} aria-hidden="true" /><span>{name}</span><ArrowUpRight size={16} aria-hidden="true" className="ml-auto" />
                </NavLink>
              ))}
            </nav>
            <section className="mt-5" aria-label="Compte personnel" aria-busy={loadingAuth}>
              <h3 className="mb-2 font-semibold text-ink-900 lg:hidden">Mon compte</h3>
              {userInfo?.username && <p className="mb-3 break-words text-sm text-ink-700">{userInfo.username}</p>}
              <div className="flex flex-wrap gap-2">{!userInfo && <><Link className="btn-secondary" to="/progression">Ma progression</Link><Link className="btn-secondary" to="/formules">Mes formules</Link></>}{accountLinks}</div>
              <Link to="/progression#poste" className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-biogy-800 underline underline-offset-4">Quitter un poste partagé</Link>
            </section>
          </div>
        </dialog>

        <SystemStatusBanner />
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-grow outline-none">
          {userInfo?.mustChangePassword && location.pathname !== '/change-password'
            ? <Navigate to="/change-password" state={{ from: accountReturn }} replace />
            : <React.Fragment key={['/register', '/login'].includes(location.pathname) ? 'auth' : userInfo?._id || 'guest'}>{children}</React.Fragment>}
        </main>
        <footer className="notebook-footer no-print">
          <div className="page grid grid-cols-2 gap-6 py-8 md:grid-cols-[1fr_auto_auto] md:gap-12">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" aria-label="Accueil Biogy"><Wordmark light /></Link>
              <p className="mt-2 max-w-sm text-sm leading-6 text-chalk/75">Les biotechnologies en Première et Terminale STL.</p>
              <Link className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4" to={userInfo ? (userInfo.role === 'admin' ? '/admin?onglet=suivi' : '/progression') : '/register'}>
                {userInfo ? (userInfo.role === 'admin' ? 'Suivi des élèves' : 'Ma progression') : 'Créer un compte gratuit avec un pseudo'}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <nav aria-label="Étudier" className="notebook-footer-links">
              <h2>Pour étudier</h2>
              <Link to="/apprendre/premiere">Cours de Première</Link><Link to="/apprendre/terminale">Cours de Terminale</Link>
              <Link to="/quiz">Quiz par cours</Link><Link to="/laboratoire">Laboratoire</Link><Link to="/revisions">Révisions</Link>
              <Link to="/bac/synthese">Synthèse et bac blanc</Link>
            </nav>
            <nav aria-label="Communauté" className="notebook-footer-links">
              <h2>Communauté</h2>
              <Link to="/forum">Forum</Link><Link to="/projets">Projets</Link>
              <Link to="/actualites">Actualités</Link><Link to="/aide">Aide et confidentialité</Link>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default Layout;
