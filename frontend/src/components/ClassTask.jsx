import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Check, X } from 'lucide-react';
import { apiRequest } from '../services/request';
import { taskDate, taskProgress, taskSteps, writingTaskSteps } from '../data/progressSummary';
import { synthesisCases } from '../data/synthesisIndex';
import { writingStepsFor } from '../../../backend/learning/writingTask.mjs';
import { courseIndex } from '../data/courseIndex';
import { loadLesson } from '../data/lessonRegistry';
import { catalog } from '../services/progress';
import './class-task.css';

const lessons = courseIndex.filter(c => c.content);
const defaultSteps = ['course', 'quiz'];
const assignments = synthesisCases.map(c => ({ id: 'synthese:' + c.id, title: c.title }));
const available = (id, lesson) => {
  const writing = writingStepsFor(lesson);
  if (writing) return writing.includes(id);
  return taskSteps.some(step => step.id === id) &&
    (!['figure', 'reading'].includes(id) || Boolean(catalog[id + ':' + lesson]));
};

// Le menu natif tronque les longs titres, surtout sur téléphone.
// Le navigateur conserve le libellé complet pour le lecteur d’écran.
function SelectionCaption({ value, threshold = 26 }) {
  if (!value || value.length <= threshold) return null;
  return <span aria-hidden="true" className={'task-selected' + (value.length < 54 ? ' on-small' : '')}>{value}</span>;
}

function previewText(step, { lesson, part, activity }) {
  if (step.id === 'course') return part ? 'Partie sélectionnée' : catalog['course:' + lesson].total + ' parties';
  if (step.id === 'cards') return catalog['cards:' + lesson].total + ' cartes';
  if (step.id === 'guide') {
    const { total, sizes } = catalog['guide:' + lesson];
    if (!activity) return total + ' questions à rédiger';
    const offset = sizes.slice(0, activity - 1).reduce((a, b) => a + b, 0);
    return sizes[activity - 1] === 1 ? 'Q' + (offset + 1) : 'Q' + (offset + 1) + ' à Q' + (offset + sizes[activity - 1]);
  }
  return step.detail;
}

function SectionPicker({ id, lesson, selection, onChange }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    loadLesson(lesson).then(result => {
      if (active) {
        setData(result);
        setError(!result);
      }
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [lesson]);
  const reading = id === 'course';
  const list = reading ? data?.course.parts : data?.guided.activities;
  const label = reading ? 'Partie à lire' : 'Activité à rédiger';
  return <div className="task-section">
    <select className="input" aria-label={label} disabled={!list && !error}
      value={selection || ''} onChange={event => onChange(Number(event.target.value) || undefined)}>
      <option value="">{reading ? 'Toutes les parties' : 'Toutes les activités'}</option>
      {list?.map((entry, i) => <option key={i} value={i + 1}>
        {i + 1} · {entry.title.replaceAll('**', '')}
      </option>)}
      {!list && selection && <option value={selection}>{reading ? 'Partie' : 'Activité'} {selection}</option>}
    </select>
    <SelectionCaption threshold={18} value={list?.[selection - 1]?.title.replaceAll('**', '')} />
    {error && <p className="mt-1 text-sm text-accent-800" role="alert">Les titres n’ont pas pu être chargés. Rouvre la consigne pour réessayer.</p>}
    {list && !reading && <p className="mt-1 text-sm text-ink-700">
      {selection ? list[selection - 1]?.questions.length : list.reduce((n, item) => n + item.questions.length, 0)} questions à rédiger
    </p>}
  </div>;
}

export function TaskEditor({ groups, tasks, students = [], groupSizes, preset, initial, token, onSaved, onClose, onOrganise, onUnauthorized }) {
  const box = useRef(null);
  const titleRef = useRef(null);
  const [group, setGroup] = useState(initial.group || (groups.length === 1 ? groups[0] : ''));
  const current = tasks.find(t => t.group === group);
  const [lesson, setLesson] = useState(initial.lesson || current?.lesson || '');
  const writing = writingStepsFor(lesson);
  const start = preset || (current?.lesson === lesson ? current : null);
  const [part, setPart] = useState(start?.part);
  const [activity, setActivity] = useState(start?.activity);
  const [steps, setSteps] = useState(() => (start?.steps || writing || defaultSteps).filter(id => available(id, lesson)));
  const [due, setDue] = useState(start?.due || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const remove = initial.remove;
  const count = groupSizes?.get(group) ?? students.filter(s => s.group === group && s.group).length;
  const previous = taskProgress(current);
  const selected = {
    lesson, steps, due, part: steps.includes('course') ? part : undefined,
    activity: steps.includes('guide') ? activity : undefined,
  };
  const draft = steps.length ? taskProgress(selected) : null;
  const action = remove ? 'Retirer la consigne' : current ? 'Remplacer la consigne' : 'Donner ce travail';

  useEffect(() => {
    const modal = box.current;
    const origin = document.activeElement;
    modal.showModal();
    titleRef.current.focus();
    return () => { modal.close(); if (origin?.isConnected) origin.focus({ preventScroll: true }); };
  }, []);

  function chooseLesson(id, task, reset = false) {
    setLesson(id);
    const options = writingStepsFor(id);
    setSteps(values => {
      if (reset || Boolean(writing) !== Boolean(options)) return task?.lesson === id ? task.steps : options || defaultSteps;
      const keep = values.filter(value => available(value, id));
      return options && !keep.length ? options : keep;
    });
    setPart(task?.lesson === id ? task.part : undefined);
    setActivity(task?.lesson === id ? task.activity : undefined);
  }
  function switchGroup(name) {
    const task = tasks.find(t => t.group === name);
    setGroup(name);
    if (!preset) {
      const id = initial.lesson || task?.lesson || '';
      const existing = task?.lesson === id ? task : null;
      chooseLesson(id, existing, true);
      setDue(existing?.due || '');
    }
    setError('');
  }
  function toggle(id) {
    setSteps(list => list.includes(id) ? list.filter(value => value !== id && !(id === 'quiz' && value === 'retry')) : [...list, id]);
  }
  async function submit(event) {
    event.preventDefault();
    if (busy || (remove && !current)) return;
    setError('');
    setBusy(true);
    try {
      const result = await apiRequest('/progress/task' + (remove ? '/' + current.version : ''), {
        method: remove ? 'DELETE' : 'PUT',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: remove ? undefined : JSON.stringify({ ...selected, group, version: current?.version }),
      });
      onSaved(group, result.task);
    } catch (reason) {
      if (reason.status === 401) onUnauthorized();
      else setError(reason.message);
    } finally { setBusy(false); }
  }

  return <dialog className="task-editor no-print" ref={box} aria-labelledby="task-editor-title"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onClick={event => { if (!busy && event.target === event.currentTarget) onClose(); }}>
    <form onSubmit={submit} aria-busy={busy}>
      <div className="flex items-start justify-between gap-3">
        <h3 ref={titleRef} id="task-editor-title" className="font-display text-[1.7rem] leading-tight outline-none" tabIndex={-1}>
          {remove ? 'Retirer ce travail ?' : 'Travail de la classe'}
        </h3>
        <button type="button" className="task-close" aria-label="Fermer" disabled={busy} onClick={onClose}><X size={18} /></button>
      </div>
      {remove ? <p className="mt-4 leading-7">La consigne « {previous?.course.title || current?.lesson} » disparaîtra pour {group}. Les lectures et résultats resteront dans la progression de chaque élève.</p>
        : groups.length === 0 ? <div className="mt-3">
          <p>Rassemble d’abord les pseudos de ta classe dans un groupe. Tu pourras ensuite choisir le travail à donner.</p>
          <button type="button" className="btn-primary mt-5" disabled={!students.length} onClick={onOrganise}>Créer un groupe</button>
          {!students.length && <p className="mt-3">Les élèves apparaîtront ici après leur inscription.</p>}
        </div> : <>
          <p className="mb-4 mt-2 text-sm leading-6 text-ink-700">Une consigne par groupe, visible sur l’accueil et dans « Ma progression ». Le travail déjà réalisé compte aussi.</p>
          <div className="task-selection">
            <label>Groupe destinataire
              <select id="task-group" value={group} required className="input mt-1.5" onChange={event => switchGroup(event.target.value)}>
                <option value="">Choisir un groupe</option>
                {groups.map(name => <option key={name}>{name}</option>)}
              </select>
              <SelectionCaption value={group} threshold={19} />
            </label>
            <label>Date souhaitée <span className="font-normal text-ink-600">(facultatif)</span>
              <input id="task-date" type="date" className="input mt-1.5" value={due} onChange={event => setDue(event.target.value)} />
            </label>
            <label className="col-span-full">Chapitre ou dossier à travailler
              <select id="task-lesson" value={lesson} required className="input mt-1.5" onChange={event => chooseLesson(event.target.value, current)}>
                <option value="">Choisir un chapitre ou un dossier</option>
                <optgroup label="Terminale · Synthèse et bac blanc">
                  {assignments.map(c => <option key={c.id} value={c.id}>{c.title}{c.id === 'synthese:bleu' ? ' · Bac blanc' : ''}</option>)}
                </optgroup>
                {['premiere','terminale'].map(id => <optgroup key={id} label={id === 'premiere' ? 'Première' : 'Terminale'}>
                  {lessons.filter(c => c.levelId === id).map(c => <option key={c.id} value={c.id}>{c.code} · {c.title}</option>)}
                </optgroup>)}
              </select>
              <SelectionCaption threshold={writing ? 35 : 26} value={(writing ? assignments : lessons).find(item => item.id === lesson)?.title} />
            </label>
          </div>
          <fieldset className="my-4 min-w-0">
            <legend className="mb-1 text-sm font-semibold">Étapes demandées</legend>
            {writing && <p className="mb-2 text-sm leading-6 text-ink-700">
              Choisis les étapes à suivre. La rédaction précède toujours la relecture, puis la réécriture.
              Les textes restent chez les élèves. Aucune note automatique.
            </p>}
            {(writing ? writingTaskSteps : taskSteps).filter(step => (step.id !== 'retry' || steps.includes('quiz')) &&
              available(step.id, lesson)).map(step =>
              <div key={step.id}>
                <label className="task-choice">
                  <input type="checkbox" value={step.id} checked={steps.includes(step.id)} onChange={() => toggle(step.id)} />
                  <span><b>{step.title}</b><span>{lesson && ['figure','reading'].includes(step.id) && catalog[step.id + ':' + lesson].title + ' · '}
                    {lesson && step.id === 'quiz' && catalog['quiz:' + lesson].total + ' questions · '}
                    {lesson && step.id === 'cards' && catalog['cards:' + lesson].total + ' cartes · '}
                    {step.id === 'course' && part ? 'Partie cochée ou cours marqué comme revu.' : step.help}</span></span>
                </label>
                {lesson && steps.includes(step.id) && ['course', 'guide'].includes(step.id) &&
                  <SectionPicker key={lesson} lesson={lesson} id={step.id} selection={step.id === 'course' ? part : activity}
                    onChange={step.id === 'course' ? setPart : setActivity} />}
              </div>)}
          </fieldset>
          {draft && <details className="task-preview">
            <summary>Vérifier le travail demandé</summary>
            <p>Chaque lien s’ouvre dans un nouvel onglet. Le travail de tes élèves reste inchangé.</p>
            <ol>{draft.steps.map(step => <li key={step.id}>
              {step.id === 'retry' ? <b>{step.title}</b> :
                <Link target="_blank" rel="noopener noreferrer" to={step.path}>{step.title}<span className="sr-only"> (nouvel onglet)</span></Link>}
              <span> · {step.detail}</span>
            </li>)}</ol>
          </details>}
          <p className="text-sm leading-6 text-ink-700" role="status">{!steps.length ? 'Sélectionne au moins une étape.'
            : current ? 'Remplace le travail en cours pour ' + group + ' · ' + (previous?.course.title || current.lesson)
              : count ? 'Visible par ' + count + (count > 1 ? ' élèves' : ' élève') + ' du groupe ' + group + '.'
                : group ? 'Les élèves verront cette consigne en rejoignant le groupe.' : 'Choisis un groupe destinataire.'}</p>
        </>}
      {error && <p className="mt-3 rounded-card bg-accent-50 p-3 text-sm text-accent-900" role="alert">{error}</p>}
      {(remove || groups.length > 0) && <div className="mt-5 flex flex-wrap gap-2">
        <button type="submit" className="btn-primary" disabled={busy || (!remove && (!draft || !group))}>{busy ? 'Enregistrement…' : action}</button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={onClose}>Annuler</button>
      </div>}
    </form>
  </dialog>;
}

export function ClassTasks({ tasks, students, group, openGroups = [], onSelect, onEdit }) {
  const visible = group ? tasks.filter(task => task.group === group) : tasks;
  if (!visible.length) return null;
  return <section className="task-class" aria-labelledby="class-tasks-title">
    <h3 id="class-tasks-title" className="flex items-center gap-2 font-semibold text-biogy-800"><BookOpenCheck size={18} />Travail de la classe</h3>
    <ul>{visible.map(task => {
      const members = students.filter(s => s.group === task.group);
      const completed = members.filter(s => s.work?.finished).length;
      const model = taskProgress(task);
      return <li key={task.group}>
        <div>
          <p className="text-sm font-medium text-ink-700">{task.group} · {taskDate(task.due)}</p>
          <h4 className="my-1 font-display text-[1.36rem] leading-tight">{model?.course.title || task.lesson}</h4>
          <p className="text-sm leading-6 text-ink-700">{model?.steps.map(step => step.title).join(' · ')}</p>
          {members.length ? <p className="mt-1 text-sm font-semibold text-biogy-800">
            {completed}/{members.length} {completed === 1 ? 'élève a terminé' : 'élèves ont terminé'}
          </p> : openGroups.includes(task.group) ? <p className="text-sm text-biogy-800">Invitation active · En attente des premiers élèves</p>
            : <p className="text-sm text-accent-800">Ce groupe est vide. Retire le travail avant de réutiliser son nom.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {members.length > 0 && model && <button className="btn-secondary" onClick={() => onSelect(task)}>Suivre le groupe <ArrowRight size={15} /></button>}
          {(members.length > 0 || openGroups.includes(task.group)) && <button className="study-tool" onClick={() => onEdit(task)}>Modifier</button>}
          <button className="study-tool" onClick={() => onEdit({ ...task, remove: true })}>Retirer</button>
        </div>
      </li>;
    })}</ul>
  </section>;
}

export function TaskSummary({ work, students }) {
  return <dl className="task-summary">
    {work.steps.map(step => <div key={step.id}>
      <dt>{step.title}</dt>
      <dd>{students.filter(s => s.work?.steps.some(item => item.id === step.id && item.done)).length}/{students.length}</dd>
    </div>)}
  </dl>;
}

export function StudentTaskDetail({ work }) {
  if (!work) return null;
  return <div className="task-class">
    <p className="text-sm font-semibold text-biogy-800">Travail de la classe · {taskDate(work.due)}</p>
    <h4 className="my-2 font-display text-[1.4rem] leading-tight">{work.course.title}</h4>
    <ul className="grid gap-1">{work.steps.map(step => <li key={step.id} className="flex items-baseline gap-2 text-sm">
      {step.done ? <Check className="shrink-0 self-center text-biogy-800" size={16} aria-label="Fait" /> : <span aria-label="À faire">○</span>}
      <span>{step.title} · {step.detail}</span>
    </li>)}</ul>
  </div>;
}
