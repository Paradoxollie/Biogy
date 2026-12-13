import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardList, PencilLine } from 'lucide-react';
import { learningPaths } from '../data/learningPaths';
import { learningPathIndex, learningPathUrl } from '../data/learningPathIndex';
import { workshopIndex } from '../data/workshopIndex';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { useProgress } from '../context/ProgressContext';
import TableViewport from './ui/TableViewport';
import SyncStatus from './SyncStatus';

function PathSession({ level, path, position, storageKey }) {
  const { records: progress, track, ready } = useProgress();
  const key = 'path:' + level + '-' + path.id;
  const savedSteps = progress[key]?.stages || {};
  const [stored, setStored] = useState(true);
  const { stages, goal } = learningPaths[level][path.id];
  const [records, setRecords] = useState(() => readStorage(storageKey, {}) || {});
  const heading = useRef(null);
  const oldPosition = useRef(position);
  useEffect(() => {
    if (oldPosition.current !== position) {
      heading.current?.focus();
      oldPosition.current = position;
    }
  }, [position]);

  const stage = stages[position];
  const record = records[stage?.course] || {};
  const savedStep = savedSteps[position];
  const checked = savedStep?.checks ?? (Array.isArray(record.checks) ? record.checks : []);
  const written = savedStep?.written ?? Boolean(record.text?.trim?.());
  const done = (item, i) => savedSteps[i] ? savedSteps[i].checks.length === item.criteria.length :
    Boolean(records[item.course]?.text?.trim?.()) && item.criteria.every((_, index) => records[item.course]?.checks?.includes(index));
  const completed = stages.filter(done).length;
  const workshop = stage && workshopIndex.find((item) => item.id === stage.workshop);
  const update = (patch) => {
    const updated = { ...records, [stage.course]: { ...record, ...patch } };
    setRecords(updated);
    setStored(writeStorage(storageKey, updated));
  };
  function editAnswer(text) {
    update({ text, checks: [] });
    const present = Boolean(text.trim());
    if (present !== written || checked.length || (present && !savedStep)) {
      track({ key, index: position, written: present, checks: [] });
    }
  }
  function toggleCriterion(index) {
    if (!written) return;
    const checks = checked.includes(index) ? checked.filter(value => value !== index) : [...checked, index];
    update({ checks });
    track({ key, index: position, written, checks });
  }
  const url = (step) => learningPathUrl(level, path.id, step);

  return (
    <article className="card mt-5 min-w-0 overflow-hidden">
      <header className="paper-grid border-b border-surface-line p-5 sm:p-7">
        <h2 className="font-display text-3xl leading-tight text-ink-900">{path.title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-700">{goal}</p>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Étapes du parcours">
          {[...stages.map((_, i) => i + 1), 'bilan'].map((step, index) => (
            <Link key={step} to={url(step)} aria-current={position === index ? 'step' : undefined}
              className={`rounded-pill border px-3 py-1.5 text-sm font-medium ${position === index ? 'border-biogy-700 bg-biogy-700 text-white underline underline-offset-2 dark:text-paper' : 'border-surface-line bg-white text-ink-800 hover:border-biogy-600'}`}>
              {step === 'bilan' ? 'Bilan' : `Étape ${step}`}
            </Link>
          ))}
        </nav>
      </header>
      {stage ? (
        <div key={stage.course} className="p-5 sm:p-7">
          <h3 ref={heading} tabIndex={-1} className="font-display text-2xl text-ink-900">{stage.title}</h3>
          <details className="mt-4 rounded-lg border border-surface-line bg-paper-50 px-4 py-3" open={position === 0 || undefined}>
            <summary className="cursor-pointer font-semibold text-ink-900">Voir un exemple résolu</summary>
            <p className="mt-2 text-sm leading-6 text-ink-700">{stage.example}</p>
          </details>
          <p className="mt-5 leading-7 text-ink-800">{stage.context}</p>
          <TableViewport className="mt-3 rounded-lg border border-surface-line"
            alternative={{ headings: stage.table.headers, rows: stage.table.rows, caption: 'Données simulées pour cet exercice' }}>
            <table className="w-full border-collapse text-left text-sm">
              <caption className="bg-white px-3 py-2 text-left text-xs text-ink-600">Données simulées pour cet exercice</caption>
              <thead className="bg-paper-200"><tr>{stage.table.headers.map((value) => <th key={value} scope="col" className="border-t border-surface-line px-3 py-2">{value}</th>)}</tr></thead>
              <tbody>{stage.table.rows.map(([label, ...cells]) => (
                <tr key={label} className="border-t border-surface-line">
                  <th scope="row" className="px-3 py-2 font-medium">{label}</th>
                  {cells.map((value, i) => <td key={i} className="px-3 py-2">{value}</td>)}
                </tr>
              ))}</tbody>
            </table>
          </TableViewport>
          <label htmlFor="path-answer" className="mt-5 block font-medium leading-7 text-ink-900">{stage.prompt}</label>
          <textarea id="path-answer" className="input mt-2 min-h-24 w-full" rows={3}
            disabled={!ready} value={record.text || ''} onChange={event => editAnswer(event.target.value)} />
          <p className="mt-2 text-sm text-ink-600" role="status">{!stored ? 'Stockage indisponible. Copie ton texte avant de quitter.' :
            written && !record.text ? 'Réponse déjà rédigée. Le texte est resté sur l’appareil utilisé.' :
            'Ton texte reste sur cet appareil. Si tu le modifies, vérifie à nouveau les critères.'}</p>
          <details className="mt-2 text-sm text-ink-700">
            <summary className="w-fit cursor-pointer font-medium text-biogy-700">Un indice</summary>
            <p className="mt-2 max-w-2xl leading-6">{stage.hint}</p>
          </details>
          <div className="mt-4 rounded-lg border border-surface-line bg-paper-50 p-4">
            <button type="button" className="font-semibold text-ink-900 underline underline-offset-4" aria-expanded={Boolean(record.revealed)} aria-controls="path-correction" onClick={() => update({ revealed: !record.revealed })}>Comparer avec le corrigé</button>
            <div id="path-correction" hidden={!record.revealed}>
            <p className="mt-3 leading-7 text-ink-800">{stage.answer}</p>
            {!written && <p className="mt-3 text-sm text-biogy-800">Rédige ta réponse pour cocher les critères.</p>}
            <fieldset disabled={!ready || !written} className="mt-4 space-y-2 border-t border-surface-line pt-3 disabled:opacity-70">
              <legend className="pr-2 text-sm font-semibold">Quels critères ma réponse remplit-elle ?</legend>
              {stage.criteria.map((criterion, index) => (
                <label key={criterion} className="flex cursor-pointer items-start gap-2 text-sm leading-6">
                  <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={checked.includes(index)} onChange={() => toggleCriterion(index)} />
                  <span>{criterion}</span>
                </label>
              ))}
            </fieldset>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to={url(position + 1 === stages.length ? 'bilan' : position + 2)} className="btn-primary">
              {position + 1 === stages.length ? 'Voir mon bilan' : 'Étape suivante'}<ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to={`/apprendre/${level}/${stage.course}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-biogy-700 underline underline-offset-4"><BookOpen size={15} aria-hidden="true" />Relire la notion</Link>
            {workshop && <Link to={`/laboratoire/entrainement/${workshop.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-biogy-700 underline underline-offset-4"><ClipboardList size={15} aria-hidden="true" />{workshop.title}</Link>}
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-7">
          <h3 ref={heading} tabIndex={-1} className="font-display text-2xl">Mon bilan de parcours</h3>
          <p className="mt-2 text-ink-700">{completed} étape{completed > 1 ? 's' : ''} sur {stages.length} avec tous les critères autoévalués.</p>
          <ol className="mt-5 divide-y divide-surface-line">
            {stages.map((item, index) => (
              <li key={item.course} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div><p className="font-medium">{item.title}</p><p className="text-sm text-ink-600">{done(item, index) ? 'Critères atteints' : 'Critères à revoir ou à vérifier'}</p></div>
                <Link to={url(index + 1)} className="inline-flex items-center gap-1 text-sm font-medium text-biogy-700 underline underline-offset-4">Reprendre l’étape {index + 1}<ArrowRight size={14} aria-hidden="true" /></Link>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="px-5 pb-5 sm:px-7"><SyncStatus /></div>
    </article>
  );
}

export default function LearningPath({ level, userInfo }) {
  const [params] = useSearchParams();
  const path = learningPathIndex.find((entry) => entry.id === params.get('parcours'));
  const stageCount = path ? learningPaths[level][path.id].stages.length : 0;
  const step = params.get('etape');
  const index = Number(step) - 1;
  const position = step === 'bilan' ? stageCount : (Number.isInteger(index) && index >= 0 && index < stageCount ? index : 0);
  const storageKey = path && studentStorageKey(userInfo, `biogy:parcours:${level}:${path.id}`);
  return (
    <section className="min-w-0" aria-label="Parcours guidés">
      <h2 className="font-display text-2xl text-ink-900">Quelle méthode travailler ?</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {learningPathIndex.map((option) => (
          <Link key={option.id} to={learningPathUrl(level, option.id)} aria-current={path?.id === option.id ? 'true' : undefined}
            className={`rounded-frame border p-3 text-left ${path?.id === option.id ? 'border-biogy-600 bg-biogy-50' : 'border-surface-line bg-white hover:border-biogy-600'}`}>
            <span className="flex items-center gap-2 font-semibold text-ink-900"><PencilLine size={15} aria-hidden="true" />{option.title}</span>
            <span className="mt-1 block text-sm leading-5 text-ink-700">{option.need}</span>
          </Link>
        ))}
      </div>
      {path && <PathSession key={storageKey || `${level}/${path.id}`} level={level} path={path} position={position} storageKey={storageKey} />}
    </section>
  );
}
