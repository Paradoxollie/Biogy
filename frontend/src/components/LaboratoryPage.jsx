import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, Check, ClipboardList, Clock3, Files, FlaskConical, Gauge, Pipette, Ruler, Scale, Timer } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';
import { getLaboratoryActivities } from '../data/laboratoryActivities';
import { workshopIndex } from '../data/workshopIndex';
import { PHOTOS } from '../data/visuals';
import './topic-colors.css';
import './library.css';
import './laboratory.css';

const workshopIcons = { curve: ChartNoAxesCombined, flask: FlaskConical, scale: Scale, quality: Gauge, clock: Timer, ruler: Ruler, pipette: Pipette, records: ClipboardList };
const levels = [{ id: 'premiere', label: 'Première', color: 'cobalt' }, { id: 'terminale', label: 'Terminale', color: 'berry' }];
const statusLabels = { submitted: 'Copie envoyée', 'follow-up': 'À reprendre', reviewed: 'Copie corrigée' };
const photo = PHOTOS.metrologie;
const workshopPath = id => '/laboratoire/entrainement/' + id;

function Submission({ activity, copy, teacher }) {
  const followUp = copy?.review?.status === 'follow-up';
  return <article className="lab-session" data-topic={followUp ? 'rust' : 'lagoon'}>
    <div className="lab-session-photo">
      <img src={photo.src} srcSet={photo.srcSet} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 700px) 140px, 430px" />
    </div>
    <div className="lab-session-body">
      <p className="lab-stamp">{activity.code} · {activity.level.split(' STL')[0]} · 1 séance</p>
      <h3 className="font-display">{activity.title}</h3>
      <p className="lab-session-lead">{activity.summary}</p>
      <div className="lab-session-actions">
        {copy && <Link to={'/mes-copies#copie-' + copy._id} className="lab-feedback">
          {statusLabels[copy.review?.status] || statusLabels.submitted} · Voir ma copie <ArrowRight size={15} aria-hidden="true" />
        </Link>}
        <a href={activity.launchPath} className={copy ? 'btn-secondary' : 'btn-primary'}>
          {followUp ? 'Reprendre le TP' : 'Ouvrir le TP'} <ArrowRight size={16} aria-hidden="true" />
        </a>
        <Link to={'/laboratoire/' + activity.id} className="lab-prepare">Préparer le TP <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
      <p className="lab-session-help">{teacher ? 'Les copies à corriger sont dans ton espace enseignant.' :
        copy ? 'Tout nouvel envoi remplace la copie précédente.' :
          'Garde cet onglet ouvert. Dans le TP, connecte-toi puis choisis « Envoyer ma copie ».'}</p>
    </div>
  </article>;
}

function WorkshopRow({ item, record, level }) {
  const Icon = workshopIcons[item.icon];
  const pending = record?.pending;
  const done = !pending && !!record?.attempts;
  return <li id={'atelier-' + item.id}>
    <Link to={workshopPath(item.id)} className="lab-row" state={{ labLevel: level }} data-resume={!!pending}>
      <span className="lab-skill"><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
      <div>
        <p className="lab-skill-label">{item.skill} <span><Clock3 size={13} aria-hidden="true" />{item.duration}</span></p>
        <h4 className="font-display">{item.title}</h4>
        <p className="lab-row-summary">{item.summary}</p>
      </div>
      <span className="lab-action">
        {pending ? <>Reprendre · Q{pending.count + 1}/{record.total}</> :
          done ? <><Check size={16} aria-hidden="true" />Dernier essai · {record.last}/{record.total}</> : 'Commencer'}
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  </li>;
}

export default function LaboratoryPage() {
  const { records, submissions } = useProgress();
  const { userInfo } = useAuth();
  const teacher = userInfo?.role === 'admin';
  const [params, setParams] = useSearchParams();
  const selected = levels.find(item => item.id === params.get('niveau'));
  const visible = selected ? [selected] : levels;
  const entries = workshopIndex.filter(item => !selected || item.level === selected.label);
  const stateOf = item => records['workshop:' + item.id];
  const pending = entries.filter(item => stateOf(item)?.pending).sort((a, b) => String(stateOf(b).updatedAt).localeCompare(String(stateOf(a).updatedAt)));
  const finished = entries.filter(item => stateOf(item)?.attempts && !stateOf(item).pending).length;

  function filterLevel(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('niveau', id);
    else next.delete('niveau');
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return <div className="page lab-page">
    <header className="lab-heading">
      <h1 className="font-display text-display-lg">Laboratoire</h1>
      <Link to={teacher ? '/admin?onglet=lab' : '/mes-copies'} className="btn-secondary">
        <Files size={17} aria-hidden="true" />{teacher ? 'Copies à corriger' : 'Mes copies'}{!teacher && submissions.length ? ' · ' + submissions.length : ''}
      </Link>
    </header>
    <div className="lab-content">
      <section id="seances" className="lab-sessions" aria-labelledby="titre-seances">
        <h2 id="titre-seances" className="font-display">TP <em className="accent-italic">à rendre</em></h2>
        {getLaboratoryActivities().map(activity => <Submission key={activity.id} activity={activity} teacher={teacher}
          copy={submissions.find(item => item.activityId === activity.id)} />)}
      </section>
      <section id="entrainements" className="lab-workshops" aria-labelledby="titre-ateliers">
        <h2 id="titre-ateliers" className="font-display">Ateliers <em className="accent-italic">pour s’entraîner</em></h2>
        <p className="lab-info">Trois questions par atelier, avec des indices et une correction. Aucune copie à envoyer.</p>
        <div className="lab-options">
          <div className="library-levels" role="group" aria-label="Filtrer les ateliers par classe">
            {[{ id: '', label: 'Tous' }, ...levels].map(item => (
              <button type="button" key={item.id} data-level={item.id} aria-pressed={(selected?.id || '') === item.id}
                onClick={() => filterLevel(item.id)}>{item.label}</button>
            ))}
          </div>
          <div className="lab-tally" role="status">
            <b>{finished}/{entries.length}</b> ateliers terminés
            <progress max={entries.length} value={finished} aria-label="Ateliers terminés" />
          </div>
        </div>
        {pending.length > 0 && <Link className="lab-continue" to={workshopPath(pending[0].id)} state={{ labLevel: selected?.id }}>
          <span><b>Reprendre à la question {stateOf(pending[0]).pending.count + 1}</b> · {pending[0].title}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>}
        {visible.map(({ id, label, color }) => (
          <section className="lab-level" key={id} data-topic={color} aria-labelledby={'lab-' + id}>
            <h3 id={'lab-' + id} className="font-display">{label} STL</h3>
            <ul>{entries.filter(item => item.level === label).map(item =>
              <WorkshopRow key={item.id} item={item} record={stateOf(item)} level={selected?.id} />)}</ul>
          </section>
        ))}
        <p className="lab-info">{userInfo ? 'Retrouve tes résultats dans ' : 'Sans compte, tes résultats restent dans ce navigateur. '}
          <Link to="/progression" className="font-semibold text-biogy-800 underline underline-offset-2">Ma progression</Link>
        </p>
        {selected?.id !== 'premiere' && <Link to="/bac" className="btn-secondary mt-4">Dossiers de Terminale <ArrowRight size={16} aria-hidden="true" /></Link>}
      </section>
    </div>
    <p className="lab-safety">Au laboratoire, suis toujours les consignes de sécurité de ton enseignante.</p>
  </div>;
}
