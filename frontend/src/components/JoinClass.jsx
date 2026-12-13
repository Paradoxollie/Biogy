import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { apiRequest } from '../services/request';
import { codeFromLink } from '../utils/classCode';

export default function JoinClass({ token }) {
  const { hash, pathname, search } = useLocation();
  const navigate = useNavigate();
  const { sync, group } = useProgress();
  const fromLink = codeFromLink(hash);
  const [value, setValue] = useState(fromLink);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (saving || !value.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest('/progress/join-class', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ classCode: value.trim() }),
      });
      await sync();
      if (fromLink) navigate(pathname + search, { replace: true });
    } catch (reason) { setError(reason.message); }
    finally { setSaving(false); }
  }
  if (group) return fromLink ? <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
    <p>Ton compte est déjà dans le groupe {group}. Pour en changer, demande à ton enseignante.</p>
    <button className="study-tool" onClick={() => navigate(pathname + search, { replace: true })}>Fermer</button>
  </div> : null;
  return <details className="mt-2 text-sm" open={Boolean(fromLink)}>
    <summary className="w-fit cursor-pointer py-3 font-semibold text-biogy-800">Rejoindre ma classe</summary>
    <form className="max-w-xl rounded-card border border-surface-line bg-white p-4" onSubmit={submit}>
      <label className="font-semibold" htmlFor="join-class">Code de classe</label>
      <p className="mt-1 mb-2 leading-6 text-ink-700" id="join-hint">Utilise l’invitation temporaire de ton enseignante. Tu gardes ton pseudo, ton code personnel et tes résultats.</p>
      <div className="flex flex-wrap gap-2">
        <input id="join-class" type="text" value={value} onChange={event => setValue(event.target.value)} maxLength={20}
          aria-describedby="join-hint" className="input min-w-0 flex-[1_1_10rem] font-mono uppercase" required autoComplete="off" spellCheck={false} />
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Inscription…' : 'Rejoindre le groupe'}</button>
      </div>
      {error && <p className="mt-3 text-accent-800" role="alert">{error}</p>}
    </form>
  </details>;
}
