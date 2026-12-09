import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, ChartNoAxesCombined, ClipboardList, Clock3, Files, FlaskConical, Gauge, NotebookPen, Pipette, Ruler, Scale, Timer } from 'lucide-react';
import { getLaboratoryActivities } from '../data/laboratoryActivities';
import { workshopIndex } from '../data/workshopIndex';
import PageHero from './ui/PageHero';
import { Pencil, Reveal } from './ui/motion';
import { PENCILS, PHOTOS } from '../data/visuals';

const workshopIcons = { curve: ChartNoAxesCombined, flask: FlaskConical, scale: Scale, quality: Gauge, clock: Timer, ruler: Ruler, pipette: Pipette, records: ClipboardList };
const levels = [{ id: 'premiere', label: 'Première' }, { id: 'terminale', label: 'Terminale' }];

export default function LaboratoryPage() {
  const activities = getLaboratoryActivities();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const visibleLevels = levels.some(level => level.id === params.get('niveau'))
    ? levels.filter(level => level.id === params.get('niveau')) : levels;

  useEffect(() => {
    if (hash === '#entrainements' || hash === '#seances') document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  function filterLevel(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('niveau', id);
    else next.delete('niveau');
    navigate({ pathname, search: next.toString(), hash }, { replace: true, preventScrollReset: true });
  }
  return (
    <>
      <PageHero
        eyebrow="Laboratoire"
        title={[{ text: 'Mesurer, comparer,' }, { text: 'conclure.', className: 'accent-italic' }]}
        lead="Choisis un atelier pour t’exercer, retrouve le travail à faire en classe ou consulte le retour sur une copie remise."
        image={PHOTOS.metrologie}
        figureNumber={4}
        frameClassName="aspect-[4/3]"
        actions={<nav aria-label="Actions du laboratoire" className="flex flex-wrap gap-2">
          <a href="#entrainements" className="btn-primary"><BookOpen size={16} aria-hidden="true" />Entraînement</a>
          <a href="#seances" className="btn-secondary"><FlaskConical size={16} aria-hidden="true" />Travail en classe</a>
          <Link to="/mes-copies" className="btn-secondary"><Files size={16} aria-hidden="true" />Mes copies</Link>
        </nav>}
      />

      <div className="page">
        <section id="entrainements" aria-labelledby="titre-ateliers" className="mt-12 scroll-mt-24">
          <h2 id="titre-ateliers" className="font-display text-display-md">Les ateliers en autonomie</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600">Chaque atelier propose un document et trois questions. Tu peux réessayer avec un indice et consulter la correction, sans compte.</p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrer les ateliers par classe">
            {[{ id: '', label: 'Toutes les classes' }, ...levels].map(level => {
              const active = level.id ? visibleLevels.length === 1 && visibleLevels[0].id === level.id : visibleLevels.length === levels.length;
              return <button type="button" key={level.id} aria-pressed={active} onClick={() => filterLevel(level.id)} className={active ? 'btn-primary' : 'btn-secondary'}>{level.label}</button>;
            })}
          </div>
          {visibleLevels.map(({ id, label: level }) => (
            <div key={id} className="mt-8">
              <h3 className="flex items-center gap-3 font-display text-2xl">{level} STL <span className="h-px flex-1 bg-surface-line" aria-hidden="true" /></h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {workshopIndex.filter(item => item.level === level).map(workshop => {
                  const Icon = workshopIcons[workshop.icon];
                  return (
                    <Link key={workshop.id} to={`/laboratoire/entrainement/${workshop.id}`} className="card card-hover group flex h-full flex-col p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="inline-flex items-center gap-2 font-semibold text-biogy-700"><Icon size={17} aria-hidden="true" />{workshop.skill}</span>
                        <span className="whitespace-nowrap text-ink-500">{workshop.duration}</span>
                      </div>
                      <h4 className="mt-4 font-display text-[1.65rem] leading-tight">{workshop.title}</h4>
                      <p className="mb-5 mt-2 text-sm leading-6 text-ink-600">{workshop.summary}</p>
                      <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold">Ouvrir l’atelier <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <Link to="/bac" className="btn-secondary mt-6">Dossier de synthèse de Terminale <ArrowRight size={16} /></Link>
        </section>

        <h2 id="seances" className="mt-16 scroll-mt-24 border-b border-ink-900/10 pb-5 font-display text-display-md">Le travail en classe</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <Link to="/classe" className="card card-hover flex items-start gap-3 p-5"><NotebookPen size={20} className="mt-1 shrink-0 text-biogy-700" aria-hidden="true" /><div><h3 className="text-base font-semibold">Préparer une séance <span aria-hidden="true">→</span></h3><p className="mt-1 text-sm leading-6 text-ink-600">Consignes, durée et ressources à projeter ou à ouvrir avec la classe.</p></div></Link>
          <Link to="/mes-copies" className="card card-hover flex items-start gap-3 p-5"><Files size={20} className="mt-1 shrink-0 text-biogy-700" aria-hidden="true" /><div><h3 className="text-base font-semibold">Retrouver mes copies <span aria-hidden="true">→</span></h3><p className="mt-1 text-sm leading-6 text-ink-600">Connecte-toi pour voir tes envois confirmés et lire le retour de ton enseignante.</p></div></Link>
        </div>
        <h3 className="mt-8 font-display text-2xl">Le TP à compléter</h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600">Ton brouillon est enregistré sur cet appareil. Tu peux l’exporter, puis te connecter pour remettre ta copie.</p>

        <div className="mt-8 grid gap-6">
          {activities.map((activity) => (
            <Reveal key={activity.id}>
              <article className="card grid overflow-hidden md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
                <div className="paper-grid relative flex flex-col justify-between gap-6 border-b border-surface-line bg-paper-50 p-7 md:border-b-0 md:border-r">
                  <span className="tag w-fit">{activity.code} · Première</span>
                  <Pencil drawing={PENCILS.pipette} className="mx-auto w-[46%] md:w-[58%]" />
                  <p className="font-display text-xl italic leading-snug text-ink-700">Observer.<br />Mesurer.<br />Conclure.</p>
                </div>
                <div className="flex flex-col p-7 sm:p-10">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="pill-biogy">{activity.level}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-500"><Clock3 size={14} />{activity.duration}</span>
                  </div>
                  <h3 className="mt-5 font-display text-[2.4rem] leading-[1.05] tracking-tight">{activity.title}</h3>
                  <p className="mt-4 max-w-2xl text-[15px] leading-7 text-ink-600">{activity.summary}</p>
                  <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                    {activity.objectives.slice(0, 4).map((objective, index) => (
                      <li key={objective} className="flex gap-3 border-t border-ink-900/10 pt-3 text-sm leading-6 text-ink-700">
                        <span className="font-mono text-[11px] text-ink-500">0{index + 1}</span>{objective}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href={activity.launchPath} className="btn-primary px-6">Ouvrir la séance <ArrowRight size={16} className="btn-arrow" /></a>
                    <Link to={`/laboratoire/${activity.id}`} className="btn-secondary px-6">Objectifs & préparation <ArrowUpRight size={15} /></Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">
          <span className="h-px w-8 bg-current" />Au laboratoire, suis toujours les consignes de sécurité de ton enseignante.
        </p>
      </div>
    </>
  );
}
