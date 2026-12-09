import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowRight, ArrowUpRight, BookOpen, ClipboardList, FolderOpen, Layers3, Menu, MessagesSquare, Microscope, Newspaper, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SystemStatusBanner from './SystemStatusBanner';
import ThemeToggle from './ui/ThemeToggle';
import './notebook-shell.css';

const NAV_ITEMS = [
  { name: 'Apprendre', path: '/apprendre', Icon: BookOpen },
  { name: 'Réviser', path: '/revisions', Icon: Layers3 },
  { name: 'Laboratoire', path: '/laboratoire', Icon: Microscope },
  { name: 'En classe', path: '/classe', Icon: ClipboardList },
  { name: 'Projets', path: '/projets', Icon: FolderOpen },
  { name: 'Actualités', path: '/actualites', Icon: Newspaper },
  { name: 'Forum', path: '/forum', Icon: MessagesSquare },
];

export function Wordmark({ light = false, className = '' }) {
  return (
    <span className={`group/mark inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 28 28" className={`h-7 w-7 shrink-0 transition-transform duration-700 ease-lab motion-safe:group-hover/mark:rotate-12 ${light ? 'text-chalk' : 'text-ink-900'}`} aria-hidden="true">
        <circle cx="14" cy="14" r="12.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1.2 2.2" opacity="0.55" />
        <circle cx="11" cy="12.5" r="2.1" fill="#4c9a76" />
        <circle cx="17.2" cy="10.6" r="1.2" fill="#d39837" />
        <circle cx="16.1" cy="17.4" r="1.6" fill="currentColor" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.4rem] font-medium tracking-[-0.02em] ${light ? 'text-chalk' : 'text-ink-900'}`}>Biogy</span>
        <span className={`mt-1 font-mono text-[8.5px] uppercase tracking-[0.24em] ${light ? 'text-chalk/55' : 'text-ink-500'}`}>STL · Biotechnologies</span>
      </span>
    </span>
  );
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
  useEffect(() => {
    closeMenu();
    const main = document.getElementById('main-content');
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      main?.focus({ preventScroll: true });
      return undefined;
    }
    if (!main) return undefined;
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* L’identifiant peut déjà contenir un signe %. */ }
    const revealTarget = () => {
      const target = document.getElementById(id);
      if (!target || !main.contains(target)) return false;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      return true;
    };
    if (revealTarget()) return undefined;
    const observer = new MutationObserver(() => { if (revealTarget()) observer.disconnect(); });
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname, location.hash]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1280px)');
    const resize = () => { if (wide.matches) closeMenu(); };
    wide.addEventListener('change', resize);
    return () => {
      wide.removeEventListener('change', resize);
    };
  }, []);

  useEffect(() => {
    const updateTitle = () => {
      const title = document.querySelector('main h1')?.innerText.replace(/\s+/g, ' ').trim();
      document.title = title ? `${title} · Biogy` : 'Biogy · STL Biotechnologies';
    };
    updateTitle();
    const observer = new MutationObserver(updateTitle);
    const main = document.getElementById('main-content');
    if (main) observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname]);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/login');
  };

  const accountLinks = userInfo ? (
    <>
      <Link to="/mes-copies" className="btn-secondary min-w-0"><span className="max-w-32 truncate">Mes copies</span></Link>
      <Link to="/profile" className="btn-ghost">Mon profil</Link>
      {userInfo.role === 'admin' && <Link to="/admin" className="btn-secondary">Admin</Link>}
      <button type="button" onClick={handleLogout} className="btn-ghost">Se déconnecter</button>
    </>
  ) : (
    <>
      <Link to="/login" className="btn-primary">Se connecter</Link>
      <Link to="/register" className="btn-secondary">Créer mon compte</Link>
    </>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-paper text-ink-900">
        <a href="#main-content" className="skip-link">Aller au contenu</a>
        <header className="site-header notebook-header">
          <div className="page flex min-h-16 items-center gap-2 sm:gap-4">
            <Link to="/" aria-label="Accueil Biogy" className="mr-auto shrink-0 xl:mr-1"><Wordmark /></Link>
            <nav aria-label="Navigation principale" className="hidden flex-1 items-center justify-center gap-0.5 xl:flex">
              {NAV_ITEMS.map(({name, path}) => <NavLink key={path} to={path} className="notebook-nav-link">{name}</NavLink>)}
            </nav>
            <nav aria-label="Accès rapides" className="hidden items-center gap-1 md:flex xl:hidden">
              {NAV_ITEMS.slice(0, 4).map(({name, path}) => <NavLink key={path} to={path} className="notebook-nav-link">{name}</NavLink>)}
            </nav>
            <ThemeToggle className="shrink-0" />
            <Link to={userInfo ? '/mes-copies' : '/login'} aria-busy={loadingAuth}
              className="btn-primary hidden min-h-10 shrink-0 px-4 py-2 xl:inline-flex">
              {userInfo ? 'Mes copies' : 'Mon espace'}<ArrowRight size={14} aria-hidden="true" />
            </Link>
            <button type="button" ref={openButton} onClick={openMenu} aria-label="Ouvrir le menu"
              aria-controls="mobile-navigation" aria-expanded="false" aria-haspopup="dialog"
              className={`notebook-menu-button ${userInfo ? '' : 'xl:hidden'}`}>
              <Menu size={17} aria-hidden="true" /><span>Menu</span>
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
              <h2 id="menu-title" className="font-display text-[2rem] leading-tight">Menu Biogy</h2>
              <button type="button" autoFocus aria-label="Fermer le menu" onClick={closeMenu} className="notebook-menu-button"><X size={18} aria-hidden="true" />Fermer</button>
            </div>
            <nav aria-label="Tous les espaces" className="my-5 border-t border-surface-line">
              {NAV_ITEMS.map(({name, path, Icon}) => (
                <NavLink key={path} to={path} className="notebook-menu-link">
                  <Icon size={19} aria-hidden="true" /><span>{name}</span><ArrowUpRight size={16} aria-hidden="true" className="ml-auto" />
                </NavLink>
              ))}
            </nav>
            <div className="flex flex-wrap gap-2" aria-label="Mon compte" aria-busy={loadingAuth}>{accountLinks}</div>
          </div>
        </dialog>

        <SystemStatusBanner />
        {userInfo?.mustChangePassword && location.pathname !== '/change-password' && (
          <div className="no-print page pt-4">
            <p className="notice">Ton mot de passe a été réinitialisé. <Link className="font-semibold underline" to="/change-password">Choisir mon nouveau mot de passe</Link></p>
          </div>
        )}


        <main id="main-content" tabIndex={-1} className="min-w-0 flex-grow outline-none">{children}</main>
        <footer className="notebook-footer no-print">
          <div className="page grid gap-8 py-9 sm:grid-cols-[1fr_auto_auto] sm:gap-10">
            <div>
              <Link to="/" aria-label="Accueil Biogy"><Wordmark light /></Link>
              <p className="mt-4 max-w-sm text-sm leading-6 text-chalk/75">Les biotechnologies en Première et Terminale STL.</p>
            </div>
            <nav aria-label="Étudier" className="notebook-footer-links">
              <h2>Pour étudier</h2>
              <Link to="/apprendre/premiere">Cours de Première</Link><Link to="/apprendre/terminale">Cours de Terminale</Link>
              <Link to="/laboratoire">Laboratoire</Link><Link to="/revisions">Révisions</Link>
            </nav>
            <nav aria-label="Travailler ensemble" className="notebook-footer-links">
              <h2>Avec la classe</h2>
              <Link to="/classe">Séances en classe</Link><Link to="/projets">Projets</Link>
              <Link to="/forum">Forum</Link><Link to="/aide">Aide</Link>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default Layout;
