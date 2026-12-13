import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { courseIndex } from '../../data/courseIndex';
import { loadLesson } from '../../data/lessonRegistry';
import { lessonLinks, publicSite, writingLinks } from '../../data/lessonLinks';
import { reviewSections } from './Review';
import './lesson-share.css';

function PublicLink({ item, menu }) {
  const [target, setTarget] = useState(menu.initial);
  const [copied, setCopied] = useState('');
  const input = useRef(null);
  const qr = useRef(null);
  const origin = publicSite(window.location.origin);
  const url = origin + (target.startsWith('/') ? '' : item.path) + target;
  const label = menu.groups.flatMap(([, items]) => items).find(([suffix]) => suffix === target)[1];
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
    } catch {
      input.current?.focus();
      input.current?.select();
      setCopied('manual');
    }
  }
  function download() {
    const link = document.createElement('a');
    link.download = 'Biogy-' + item.id + (target.replace(/[^a-z0-9-]+/g, '-') || '-cours') + '.png';
    link.href = qr.current.toDataURL('image/png');
    link.click();
  }
  return <div className="lesson-share-content">
    <div className="lesson-share-qr">
      <QRCodeCanvas ref={qr} value={url} size={640} level="M" marginSize={4}
        bgColor="#ffffff" fgColor="#082f2f" aria-label={'QR code · ' + label} role="img" />
    </div>
    <div className="min-w-0">
      <label htmlFor="share-destination" className="text-sm font-semibold">{menu.prompt || 'Où arriver dans le chapitre ?'}</label>
      <select className="input mt-2 w-full" id="share-destination" value={target}
        onChange={event => { setTarget(event.target.value); setCopied(''); }}>
        {menu.groups.map(([name, items]) => <optgroup key={name} label={name}>
          {items.map(([suffix, title]) => <option value={suffix} key={suffix}>{title}</option>)}
        </optgroup>)}
      </select>
      <p className="share-destination" aria-live="polite">À scanner · {label}</p>
      <input ref={input} type="text" readOnly aria-label="Lien public" className="input w-full text-sm"
        value={url} onFocus={event => event.target.select()} onClick={event => event.target.select()} />
      <div className="share-actions">
        <button type="button" className="btn-primary" onClick={copy}>
          {copied === url ? <Check size={16} /> : <Copy size={16} />} {copied === url ? 'Lien copié' : 'Copier le lien'}
        </button>
        <button type="button" className="btn-secondary" onClick={download}><Download size={16} /> Télécharger le QR code</button>
      </div>
      <p role="status" className="mt-3 text-sm text-ink-700">
        {copied === 'manual' ? 'Le lien est sélectionné. Utilise la commande Copier de ton appareil.' : copied === url ? 'Le lien est copié.' : ''}
      </p>
      <p className="text-sm leading-6 text-ink-700">
        {origin !== window.location.origin && 'Ce lien ouvre le site public Biogy. '}
        Chacun retrouve son propre travail. Le QR code donne accès au contenu sans inscrire les élèves à un groupe.
      </p>
    </div>
  </div>;
}

export default function LessonShare({ id, tab, hash, onClose, writing = false }) {
  const dialog = useRef(null);
  const resource = writing ? writingLinks(id, tab, hash) : null;
  const [loaded, setMenu] = useState(null);
  const menu = resource?.menu || loaded;
  const [error, setError] = useState(false);
  const item = resource?.item || courseIndex.find(entry => entry.id === id && entry.content);

  useEffect(() => {
    const node = dialog.current;
    let active = true;
    node.showModal();
    if (!writing) loadLesson(id).then(lesson => {
      if (active) setMenu(lessonLinks(lesson, tab, hash, reviewSections(lesson.review)));
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; node.close(); };
  }, [id, tab, hash, writing]);

  return <dialog ref={dialog} className="lesson-share no-print" aria-labelledby="share-title"
    onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }}>
    <div>
      <header>
        <div>
          <p>Biogy · {item.levelTitle} · {item.code}</p>
          <h2 className="font-display" id="share-title">{item.title}</h2>
        </div>
        <button type="button" className="btn-secondary" onClick={onClose} aria-label="Fermer le partage"><X size={20} /></button>
      </header>
      {error ? <p role="alert">Le lien est indisponible. Ferme cette fenêtre et réessaie une fois le cours chargé.</p>
        : menu ? <PublicLink item={item} menu={menu} /> : <p role="status">Préparation du lien…</p>}
    </div>
  </dialog>;
}
