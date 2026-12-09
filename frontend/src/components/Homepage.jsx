import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ClipboardList, Layers3, Microscope } from 'lucide-react';
import StudyDashboard from './StudyDashboard';
import { Figure, FocusImage, Pencil } from './ui/motion';
import { PENCILS, PHOTOS } from '../data/visuals';

const LEVEL_LINKS = [
  { title: 'Première STL', detail: 'Biochimie-biologie et biotechnologies', to: '/apprendre/premiere' },
  { title: 'Terminale STL', detail: 'Biochimie-biologie-biotechnologies', to: '/apprendre/terminale' },
];

const PATHS = [
  {
    title: 'Retrouver une notion',
    text: 'Cherche un mot du cours, un chapitre ou un code de module.',
    label: 'Chercher dans les cours',
    to: '/apprendre',
    drawing: PENCILS.cellule,
  },
  {
    title: 'Résoudre un exercice',
    text: 'Travaille sur des mesures, lis les résultats et explique ta conclusion.',
    label: 'Ouvrir le laboratoire',
    to: '/laboratoire',
    drawing: PENCILS.pipette,
  },
  {
    title: 'Réviser de mémoire',
    text: 'Réponds de tête, puis retourne la carte pour vérifier ta réponse.',
    label: 'Ouvrir les cartes de révision',
    to: '/revisions?mode=cartes',
    drawing: PENCILS.microbes,
  },
];

const BEYOND = [
  {
    to: '/actualites',
    title: 'Veille scientifique',
    text: 'Suis les découvertes en biotechnologies et trouve de la matière pour un exposé.',
    image: PHOTOS.veille,
  },
  {
    to: '/projets',
    title: 'Projets de classe',
    text: 'Parcours les affiches et les résultats partagés par les élèves.',
    image: PHOTOS.projets,
  },
  {
    to: '/forum',
    title: 'Forum des élèves',
    text: 'Pose une question ou échange avec la classe sur un point de cours.',
    image: PHOTOS.forum,
  },
];

function Hero() {
  return (
    <section className="notebook-cover">
      <div className="page grid items-center gap-6 py-7 sm:py-9 lg:grid-cols-12 lg:gap-14 lg:py-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] uppercase tracking-[.15em] text-[#c1d9c9]">Sciences et technologies de laboratoire</p>
          <h1 className="notebook-cover-title mt-4 max-w-3xl font-display text-[clamp(2.35rem,5.6vw,5.1rem)] font-[450] leading-[1.07] tracking-[-0.03em]">
            Biotechnologies,<br /><em>du cours au labo.</em>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#e2e8de] md:text-lg md:leading-8">
            Retrouve les cours de ta classe, entraîne-toi à interpréter des résultats et prépare ta prochaine séance de laboratoire.
          </p>
          <nav aria-label="Les cours de ma classe" className="mt-6">
            <h2 className="mb-2 text-sm font-semibold text-chalk">Les cours de ma classe</h2>
            <div className="notebook-cover-links">
              {LEVEL_LINKS.map((level) => (
                <Link
                  key={level.to}
                  to={level.to}
                  className="notebook-level"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-[1.55rem] leading-tight">{level.title}</span>
                    <span className="level-description mt-1 block">{level.detail}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </nav>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm font-semibold text-[#dfecdc]">
            <Link to="/laboratoire" className="group inline-flex min-h-11 items-center gap-2">
              <Microscope size={17} aria-hidden="true" /><span className="link-draw">Activités de laboratoire</span>
            </Link>
            <Link to="/revisions?mode=cartes" className="group inline-flex min-h-11 items-center gap-2">
              <Layers3 size={17} aria-hidden="true" /><span className="link-draw">Cartes de révision</span>
            </Link>
          </div>
        </div>
        <div className="relative lg:col-span-5">
          <div className="ruler-v absolute -left-6 top-6 hidden h-3/4 text-chalk lg:block" aria-hidden="true" />
          <Figure image={PHOTOS.hero} className="notebook-plate" frameClassName="aspect-[2.35/1] sm:aspect-[3/1] lg:aspect-[1/1.05]" parallax={0} priority sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </div>
    </section>
  );
}

function Paths() {
  return (
    <section className="border-b border-surface-line bg-paper-50" aria-labelledby="home-activities">
      <div className="page py-8 md:py-11">
        <h2 id="home-activities" className="font-display text-display-md">Que veux-tu travailler&nbsp;?</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {PATHS.map((path) => (
            <Link key={path.to} to={path.to} className="notebook-task group">
              <div className="min-w-0">
                <h3 className="font-display text-[1.65rem] leading-tight">{path.title}</h3>
              </div>
              <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center"><Pencil drawing={path.drawing} className="w-full" imgClassName="max-h-12" /></div>
              <p className="col-span-2 text-[15px] leading-6 text-ink-700">{path.text}</p>
              <span className="col-span-2 mt-2 inline-flex items-center gap-2 self-end text-sm font-semibold text-biogy-700">
                <span className="link-draw">{path.label}</span><ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <Link to="/classe" className="notebook-class-link mt-4">
          <ClipboardList size={23} aria-hidden="true" />
          <span><span className="block font-display text-xl">En classe</span><span className="mt-0.5 block text-sm text-ink-700">Retrouve les séances à projeter, à imprimer ou à partager avec le groupe.</span></span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Beyond() {
  return (
    <section className="page py-12 md:py-16" aria-labelledby="home-beyond">
      <h2 id="home-beyond" className="font-display text-display-md text-ink-900">Au-delà du cours</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {BEYOND.map((card) => (
          <Link key={card.to} to={card.to} className="card card-hover group grid grid-cols-[6rem_1fr] overflow-hidden sm:grid-cols-[10rem_1fr] md:block">
            <FocusImage image={card.image} className="h-full md:aspect-[2/1] md:h-auto" zoomOnHover parallax={0} sizes="(min-width: 768px) 30vw, 120px" />
            <div className="p-4 sm:p-5">
              <h3 className="flex items-start justify-between gap-2 font-display text-[1.5rem] leading-tight text-ink-900">
                {card.title}<ArrowUpRight size={17} className="mt-1 shrink-0 text-biogy-700" aria-hidden="true" />
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-700">{card.text}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Homepage() {
  return (
    <>
      <Hero />
      <div className="page py-6 empty:hidden"><StudyDashboard /></div>
      <Paths />
      <Beyond />
    </>
  );
}
