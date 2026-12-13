import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChartNoAxesColumn, GraduationCap, Maximize2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { plates } from '../data/microscopy';
import { PENCILS, PHOTOS } from '../data/visuals';
import useStudyProgress from '../hooks/useStudyProgress';
import { useClassUpdates, useProgress } from '../context/ProgressContext';
import './home.css';

const StudyDashboard = lazy(() => import('./StudyDashboard'));

function RecentWork() {
  useClassUpdates();
  const local = useStudyProgress();
  const { records, submissions, task } = useProgress();
  if (!local.recent.length && !local.bookmarks.length && !Object.keys(records).length && !submissions.length && !task) return null;
  return <Suspense fallback={<div className="home-recent" aria-hidden="true" />}>
    <StudyDashboard localStudy={local} />
  </Suspense>;
}

const activities = [
  { title: 'Quiz', text: 'Teste tes connaissances et reprends tes erreurs.', to: '/quiz', drawing: PENCILS.cellule },
  { title: 'Laboratoire', text: 'Choisis un atelier ou ouvre ton TP à rendre.', to: '/laboratoire', drawing: PENCILS.microscope },
  { title: 'Révisions', text: 'Revois le vocabulaire et les méthodes de calcul.', to: '/revisions', drawing: PENCILS.verrerie },
];
const community = [
  { to: '/forum', title: 'Forum des élèves', text: 'Pose une question sur un cours ou réponds à un camarade.', image: PHOTOS.forum },
  { to: '/projets', title: 'Projets de classe', text: 'Découvre les travaux partagés par les élèves et tiens ton carnet de projet.', image: PHOTOS.projets },
  { to: '/actualites', title: 'Actualités scientifiques', text: 'Trouve un article pour ton exposé et prépare ta fiche de lecture.', image: PHOTOS.veille },
];

function Cover() {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef(null);
  const active = plates[index];
  const move = (offset) => setIndex(current => (current + offset + plates.length) % plates.length);
  const enlarge = () => {
    setExpanded(true);
    dialog.current.showModal();
  };
  useEffect(() => {
    const element = dialog.current;
    return () => { if (element.open) element.close(); };
  }, []);
  const controls = <div className="plate-controls">
    <button type="button" onClick={() => move(-1)} aria-label="Image précédente"><ArrowLeft size={18} /></button>
    <button type="button" onClick={() => move(1)} aria-label="Image suivante"><ArrowRight size={18} /></button>
  </div>;
  return <section className="cover" aria-label="Biogy, les biotechnologies en STL">
    <div className="cover-media">
      <img key={active.src} src={active.src} srcSet={`${active.small} 720w, ${active.src} 1520w`}
        width={active.width} height={active.height} alt={active.alt} sizes="(max-width: 760px) 100vw, 65vw" fetchpriority="high" />
    </div>
    <div className="page cover-content">
      <div className="cover-copy">
        <p className="cover-kicker">Sciences et technologies de laboratoire</p>
        <h1>Biotechnologies,<br /><em>du cours au labo.</em></h1>
        <p className="cover-lead">Retrouve les cours de ta classe, entraîne-toi à analyser des résultats et prépare tes évaluations.</p>
        <nav className="cover-levels" aria-label="Les cours de ma classe">
          <Link to="/apprendre/premiere">Première STL <ArrowRight size={19} aria-hidden="true" /></Link>
          <Link to="/apprendre/terminale">Terminale STL <ArrowRight size={19} aria-hidden="true" /></Link>
        </nav>
      </div>
      <div className="cover-foot" role="group" aria-label="Photographies au microscope">
        <button type="button" className="plate-caption" onClick={enlarge} aria-haspopup="dialog" aria-label={`Agrandir et comprendre l’image · ${active.title}`}>
          <Maximize2 size={17} aria-hidden="true" />
          <span aria-live="polite" aria-atomic="true">
            <span className="block font-semibold">{active.title}</span>
            <span className="plate-technique">{active.technique}</span>
          </span>
        </button>
        <span className="plate-index">0{index + 1} / 0{plates.length}</span>
        {controls}
      </div>
    </div>
    <dialog ref={dialog} className="plate-dialog" aria-labelledby="plate-title" onClose={() => setExpanded(false)}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
      onKeyDown={event => { if (event.key === 'ArrowLeft') move(-1); if (event.key === 'ArrowRight') move(1); }}>
      <div className="plate-view">
        <button type="button" className="plate-close" aria-label="Fermer l’image" onClick={() => dialog.current.close()}><X size={20} /></button>
        {expanded && <img src={active.src} alt={active.alt} />}
        <div className="plate-description">
          <div className="flex items-center justify-between gap-3"><p className="text-sm">{active.technique}</p>{controls}</div>
          <h2 className="mt-4 font-display text-4xl" id="plate-title" aria-live="polite">{active.title}</h2>
          <h3 className="mt-4 font-semibold">{active.question}</h3>
          <p className="mt-2 leading-7 text-ink-700">{active.text}</p>
          <Link className="btn-primary mt-6" to={active.path}>{active.course}<ArrowRight size={16} /></Link>
          <p className="mt-7 border-t border-surface-line pt-4 text-xs leading-5 text-ink-600">
            Photographie de <a href={active.url} target="_blank" rel="noopener noreferrer" className="underline">{active.credit} <span className="sr-only">(nouvel onglet)</span></a> · Domaine public
          </p>
        </div>
      </div>
    </dialog>
  </section>;
}

export default function Homepage() {
  const { userInfo } = useAuth();
  const teacher = userInfo?.role === 'admin';
  return <>
    <Cover />
    <div className="page">
      <section className="home-work" aria-labelledby="work-heading">
        <div className="home-heading">
          <h2 id="work-heading">Espace de travail</h2>
          <Link className="study-tool" to={teacher ? '/admin?onglet=suivi' : '/progression'}>
            <ChartNoAxesColumn size={18} />{teacher ? 'Suivi des élèves' : 'Ma progression'} <ArrowRight size={16} />
          </Link>
        </div>
        <RecentWork />
        <div className="work-links">
          {activities.map(item => <Link key={item.to} to={item.to} className="work-tile">
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <ArrowRight size={21} strokeWidth={1.7} aria-hidden="true" />
            </div>
            <img src={item.drawing.src} width={item.drawing.width} height={item.drawing.height} alt="" fetchpriority="low" decoding="async" />
          </Link>)}
        </div>
        <Link to="/bac/synthese" className="home-bac"><GraduationCap size={22} strokeWidth={1.7} /><span>Préparer le bac</span><span className="hidden sm:inline">Synthèse, bac blanc et entraînement à l’oral</span><ArrowRight size={18} /></Link>
      </section>
      {!userInfo && <div className="home-account">
        <ChartNoAxesColumn size={22} strokeWidth={1.7} aria-hidden="true" />
        <p>Pour retrouver tes résultats sur un autre appareil, choisis un pseudo. L’inscription est gratuite, sans adresse mail.</p>
        <Link className="btn-secondary" to="/register">Créer mon compte <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>}
      <section className="home-community" aria-labelledby="community-heading">
        <div className="home-heading"><h2 id="community-heading">La vie de la classe</h2></div>
        <div className="community-links">
          {community.map(({ image, ...item }) => <Link key={item.to} to={item.to}>
            <div className="community-image"><img src={image.src} srcSet={image.srcSet} sizes="(max-width: 767px) 100px, 30vw" alt="" width={image.width} height={image.height} fetchpriority="low" loading="lazy" decoding="async" /></div>
            <div>
              <h3>{item.title}<ArrowUpRight size={19} aria-hidden="true" /></h3>
              <p>{item.text}</p>
            </div>
          </Link>)}
        </div>
      </section>
    </div>
  </>;
}
