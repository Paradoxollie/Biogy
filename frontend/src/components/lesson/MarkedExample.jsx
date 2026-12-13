import React, { useId, useState } from 'react';
import { CheckCircle2, PenLine } from 'lucide-react';
import RichText from './RichText';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';
import { readStorage, studentStorageKey, writeStorage } from '../../utils/storage';

function Correction({ block }) {
  return <>
    {block.analysis.map((line, i) => <p className="mb-3" key={i}><RichText text={line} /></p>)}
    <div className="marked-rewrite">
      <p className="mb-1 text-sm font-semibold text-biogy-800">Une rédaction possible</p>
      <p><RichText text={block.rewrite} /></p>
    </div>
  </>;
}

function Response({ storageKey, lessonId, block }) {
  const { track, records } = useProgress();
  const key = 'critique:' + lessonId;
  const marked = records[key]?.marked || [];
  const written = marked.includes(0);
  const compared = marked.includes(1);
  const fieldId = useId();
  const [draft, setDraft] = useState(() => {
    const saved = readStorage(storageKey);
    return typeof saved === 'string' ? saved : '';
  });
  const [editing, setEditing] = useState(Boolean(draft));
  const [saved, setSaved] = useState(true);
  const [open, setOpen] = useState(false);
  const update = event => {
    const next = event.target.value;
    if (compared) track({ key, index: 1, checked: false });
    if (Boolean(next.trim()) !== written) track({ key, index: 0, checked: Boolean(next.trim()) });
    setSaved(writeStorage(storageKey, next || null));
    setDraft(next);
  };
  return <>
    <div className="no-print mt-4">
      <button type="button" className="btn-secondary" aria-expanded={editing} onClick={() => setEditing(!editing)}>
        <PenLine size={16} />{editing ? 'Masquer ma rédaction' : draft ? 'Reprendre ma rédaction' : 'Rédiger ici'}
      </button>
      {written && !draft && <p className="mt-2 text-sm text-biogy-800">Réponse rédigée. Le texte est resté dans le navigateur utilisé.</p>}
      {editing && <div className="lesson-disclosure mt-3">
        <label htmlFor={fieldId} className="text-sm font-semibold">Ma proposition de correction</label>
        <textarea id={fieldId} value={draft} rows={4} onChange={update} placeholder="Relève l’erreur puis propose une formulation plus précise."
          className="paper-lined-bg mt-2 w-full resize-y rounded-card border border-ink-300 p-3 leading-7 text-ink-900 placeholder:text-ink-500" />
        <p className="text-xs leading-5 text-ink-600" role="status">{saved ?
          'Ton texte reste dans ce navigateur. La progression indique si tu as rédigé puis comparé ta réponse.' :
          'Enregistrement indisponible sur cet appareil. Conserve une copie de ta rédaction.'}</p>
      </div>}
      <details onToggle={event => setOpen(event.currentTarget.open)}>
        <summary>Comparer avec le corrigé{compared ? ' · Comparaison faite' : ''}</summary>
        <div className="pt-1">
          <Correction block={block} />
          {written && <button className="btn-secondary mt-4" type="button" aria-pressed={compared}
            onClick={() => track({ key, index: 1, checked: !compared })}>
            <CheckCircle2 size={16} />{compared ? 'Comparaison faite' : 'J’ai comparé ma réponse'}
          </button>}
          {!written && open && <p className="mt-3 text-sm text-ink-600">Pour garder une trace de ton travail, rédige ta propre réponse puis indique que tu l’as comparée.</p>}
        </div>
      </details>
    </div>
    <p className="print-draft hidden whitespace-pre-wrap">{draft}</p>
    <div className="print-space hidden" aria-hidden="true" />
    <div className="print-key"><Correction block={block} /></div>
  </>;
}

export default function MarkedExample({ block, lessonId }) {
  const { userInfo } = useAuth();
  const storageKey = studentStorageKey(userInfo, 'biogy:critique:' + lessonId);
  return <section id="copie-commentee" tabIndex={-1} className="marked-example" aria-label="Copie commentée">
    <p className="text-sm font-semibold text-biogy-800">Copie commentée · Exemple fictif</p>
    <h3 className="mt-2 font-display text-[1.55rem] font-medium leading-tight">{block.title}</h3>
    <p className="mt-3"><RichText text={block.context} /></p>
    <figure>
      <figcaption className="text-sm font-semibold text-accent-800">Réponse à discuter</figcaption>
      <blockquote className="mt-1 font-display text-xl italic leading-snug">« <RichText text={block.claim} /> »</blockquote>
    </figure>
    <p className="font-medium"><RichText text={block.prompt} /></p>
    <Response key={storageKey} storageKey={storageKey} lessonId={lessonId} block={block} />
  </section>;
}
