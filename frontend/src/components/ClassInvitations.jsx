import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { apiRequest } from '../services/request';
import { classCodeLabel } from '../utils/classCode';
import './invitations.css';

const expires = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

function InvitationCard({ item, onRevoke, busy }) {
  const [copied, setCopied] = useState(false);
  const [asking, setAsking] = useState(false);
  const output = useRef(null);
  const url = window.location.origin + '/register#classe=' + item.code;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied(true); }
    catch { output.current?.select(); }
  }
  return <section className="invitation-card" aria-labelledby="invited-group">
    <h4 id="invited-group" className="font-display text-[1.7rem] leading-tight">{item.group}</h4>
    <p className="mt-1 text-sm text-ink-700">Jusqu’au {expires.format(new Date(item.expiresAt))}</p>
    {!local && <QRCodeSVG value={url} size={208} level="M" marginSize={4}
      bgColor="#ffffff" fgColor="#082f2f" title="Invitation de classe à scanner" className="invitation-qr" />}
    <p className="mt-4 text-sm font-medium">Code de classe</p>
    <p className="invitation-code">{classCodeLabel(item.code)}</p>
    <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-700">Chaque élève choisit son pseudo. Les élèves déjà inscrits peuvent saisir ce code dans « Ma progression ».</p>
    <div className="mt-4 flex min-w-0 flex-wrap gap-2">
      <input type="text" readOnly aria-label="Lien d’inscription" value={url} className="input min-w-0 flex-1 text-sm" ref={output} onFocus={e => e.target.select()} />
      <button className="btn-secondary" type="button" onClick={copy}>
        {copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Lien copié' : 'Copier le lien'}
      </button>
    </div>
    {local && <p className="mt-3 text-left text-sm leading-6 text-ink-700">Aperçu local. Ce lien fonctionne sur cet ordinateur. Le QR code s’affiche lorsque le site est accessible depuis un autre appareil.</p>}
    {asking ? <div className="mt-4 border-t border-surface-line pt-4 text-left">
      <p className="text-sm leading-6">Fermer les inscriptions avec ce code ? Les membres du groupe et leur travail seront conservés.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={busy} onClick={() => onRevoke(item)}>Désactiver le code</button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => setAsking(false)}>Annuler</button>
      </div>
    </div> : <button type="button" className="study-tool mx-auto mt-4" onClick={() => setAsking(true)}>Fermer les inscriptions</button>}
  </section>;
}

export default function ClassInvitations({ groups, initial, token, onUpdate, onClose, onUnauthorized }) {
  const modal = useRef(null);
  const [list, setList] = useState(null);
  const [group, setGroup] = useState(initial || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const selected = list?.find(item => item.group === group);
  const normalized = group.trim().replace(/ +/g, ' ').normalize('NFC');
  const suggestions = [...new Set([...groups, ...(list || []).map(item => item.group)])].sort();

  useEffect(() => {
    const box = modal.current;
    const origin = document.activeElement;
    box.showModal();
    return () => { box.close(); if (origin?.isConnected) origin.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    let active = true;
    apiRequest('/progress/invitations', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(data => { if (active) setList(data.invitations); })
      .catch(reason => {
        if (!active) return;
        if (reason.status === 401) onUnauthorized();
        else setError(reason.message);
      });
    return () => { active = false; };
  }, [token, onUnauthorized]);
  useEffect(() => {
    if (!selected) return undefined;
    const time = Math.max(0, Date.parse(selected.expiresAt) - Date.now());
    const timer = setTimeout(() => {
      setNotice('Le code a expiré. Tu peux en créer un autre.');
      setList(old => old.filter(t => t._id !== selected._id));
      onUpdate();
    }, time);
    return () => clearTimeout(timer);
  }, [selected, onUpdate]);

  async function update(item) {
    if (busy) return;
    if (!item && list.some(t => t.group === normalized)) {
      setGroup(normalized);
      return;
    }
    setError(''); setNotice(''); setBusy(true);
    try {
      const result = await apiRequest('/progress/invitations' + (item ? '/' + item._id : ''), {
        method: item ? 'DELETE' : 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: item ? undefined : JSON.stringify({ group: normalized }),
      });
      if (item) {
        setList(old => old.filter(t => t._id !== item._id));
        setNotice('Code désactivé. Les élèves déjà inscrits restent dans le groupe.');
      } else {
        setList(old => [...old, result.invitation]);
        setGroup(result.invitation.group);
      }
      onUpdate();
    } catch (reason) {
      if (reason.status === 401) onUnauthorized();
      else setError(reason.message);
    } finally { setBusy(false); }
  }
  return <dialog className="invite-dialog" ref={modal} aria-labelledby="invite-title"
    onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
    onClick={e => { if (!busy && e.target === e.currentTarget) onClose(); }}>
    <div className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <h3 id="invite-title" className="font-display text-[1.8rem] leading-tight">Inviter ma classe</h3>
        <button type="button" className="task-close" aria-label="Fermer" disabled={busy} onClick={onClose}><X size={18} /></button>
      </div>
      {!list && !error && <p role="status">Recherche des invitations…</p>}
      {list && <>
        <p className="mt-2 text-sm leading-6 text-ink-700">Le code de classe reste valable 24 h. Partage-le uniquement avec le groupe concerné. Tu peux le désactiver dès la fin de la séance.</p>
        <form className="mt-4" onSubmit={e => { e.preventDefault(); if (!selected) update(); }}>
          <label htmlFor="invite-group" className="text-sm font-semibold">Groupe existant ou nouveau</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input id="invite-group" className="input min-w-0 flex-[1_1_12rem]" required maxLength={40} list="group-list"
              value={group} placeholder="Ex. Terminale STL" disabled={busy} autoComplete="off"
              onChange={e => { setGroup(e.target.value); setError(''); setNotice(''); }} />
            <datalist id="group-list">{suggestions.map(name => <option key={name}>{name}</option>)}</datalist>
            {!selected && <button className="btn-primary" disabled={busy || !normalized}>
              <QrCode size={18} />Créer le code
            </button>}
          </div>
        </form>
        {list.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-ink-700">
          <span>Invitations actives</span>
          {list.map(t => <button key={t._id} type="button" className="study-tool" disabled={busy} aria-pressed={t === selected}
            onClick={() => { setGroup(t.group); setError(''); setNotice(''); }}>{t.group}</button>)}
        </div>}
        {selected && <InvitationCard key={selected._id} item={selected} onRevoke={update} busy={busy} />}
      </>}
      {error && <p className="mt-4 text-sm text-accent-800" role="alert">{error}</p>}
      {notice && <p className="mt-4 text-sm text-biogy-800" role="status">{notice}</p>}
    </div>
  </dialog>;
}
