import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { normalizeSearch } from '../data/courseIndex';
import { apiRequest } from '../services/request';

const limit = 200;

export default function ClassGroups({ students, groups, token, onSaved, onDismiss }) {
  const box = useRef(null);
  const search = useRef(null);
  const [query, setQuery] = useState('');
  const [checked, setChecked] = useState(new Set());
  const [destination, setDestination] = useState('+');
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const modal = box.current;
    modal.showModal();
    if (window.matchMedia('(pointer: fine)').matches) search.current?.focus();
    return () => modal.close();
  }, []);
  const visible = students.filter(s => normalizeSearch(s.username).includes(normalizeSearch(query)))
    .sort((a, b) => a.username.localeCompare(b.username, 'fr', { numeric: true }));
  const selected = students.filter(s => checked.has(s._id));
  const allVisible = visible.length > 0 && visible.every(s => checked.has(s._id));
  const group = destination === '+' ? newName.trim().replace(/ +/g, ' ') : destination;
  const changed = selected.filter(s => s.group !== group);
  const canSave = !saving && (destination !== '+' || group) && changed.length > 0 && changed.length <= limit;
  function select(studentsToToggle, add) {
    const next = new Set(checked);
    for (const student of studentsToToggle) {
      if (add) next.add(student._id);
      else next.delete(student._id);
    }
    setChecked(next);
    setError('');
  }
  async function save(event) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError('');
    const studentIds = changed.map(s => s._id);
    try {
      const result = await apiRequest('/progress/class', {
        method: 'PUT', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentIds, group }),
      });
      onSaved(studentIds, result.group);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }
  return <dialog ref={box} className="class-groups" aria-labelledby="group-title"
    onCancel={event => { if (saving) event.preventDefault(); }}
    onClose={() => { if (!box.current?.open) onDismiss(); }}>
    <div className="flex items-center justify-between gap-3">
      <h3 id="group-title" className="font-display text-[1.65rem] font-medium leading-tight">Organiser les groupes</h3>
      <button type="button" className="header-icon" aria-label="Fermer" disabled={saving} onClick={() => box.current.close()}><X size={20} /></button>
    </div>
    <p className="mt-1 text-sm leading-6 text-ink-700">Coche les élèves de la liste filtrée à réunir dans un même groupe. Chaque élève peut appartenir à un groupe.</p>
    <input ref={search} type="search" className="input mt-3" aria-label="Chercher dans la liste" placeholder="Chercher un pseudo" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="flex flex-wrap items-center justify-between gap-x-3">
      <button type="button" className="study-tool" disabled={saving || !visible.length} onClick={() => select(visible, !allVisible)}>
        {allVisible ? 'Décocher' : 'Cocher'} la liste ({visible.length})
      </button>
      <button type="button" className="study-tool" disabled={!selected.length || saving} onClick={() => select(selected, false)}>Tout décocher</button>
    </div>
    <div className="group-candidates" role="group" aria-label="Élèves à regrouper">
      {visible.map(student => <label key={student._id}>
        <input type="checkbox" disabled={saving} checked={checked.has(student._id)} onChange={e => select([student], e.target.checked)} />
        <span className="font-medium">{student.username}</span>
        <span className="text-right text-ink-600">{student.group || 'Sans groupe'}</span>
      </label>)}
      {!visible.length && <p className="p-3 text-sm text-ink-700">Aucun pseudo trouvé.</p>}
    </div>
    <form onSubmit={save} className="mt-4">
      <label htmlFor="group-destination" className="text-sm font-semibold">Groupe de destination</label>
      <div className="group-destination">
        <select id="group-destination" className="input" disabled={saving} value={destination} onChange={e => { setDestination(e.target.value); setError(''); }}>
          <option value="+">Nouveau groupe</option>
          {groups.map(name => <option key={name}>{name}</option>)}
          <option value="">Retirer du groupe</option>
        </select>
        {destination === '+' && <input className="input" disabled={saving} maxLength={40} aria-label="Nom du nouveau groupe" required
          placeholder="Par exemple, 1 STL A" value={newName} onChange={e => { setNewName(e.target.value); setError(''); }} />}
      </div>
      <p className="mt-3 text-sm leading-6 text-ink-700" role="status">
        {selected.length} élève{selected.length > 1 ? 's' : ''} sélectionné{selected.length > 1 ? 's' : ''}
        {changed.length > limit ? ' · 200 modifications maximum par envoi.' :
          selected.length > 0 && (group || !destination) ? ' · ' + (changed.length || 'Aucun') + ' changement' + (changed.length > 1 ? 's' : '') : ''}
      </p>
      {error && <p role="alert" className="notice mt-2">{error}</p>}
      <div className="mt-3 flex flex-wrap justify-end gap-3">
        <button type="button" className="btn-secondary" disabled={saving} onClick={() => box.current.close()}>Annuler</button>
        <button className="btn-primary" disabled={!canSave}>{saving ? 'Enregistrement…' : destination ? 'Affecter au groupe' : 'Retirer du groupe'}</button>
      </div>
    </form>
  </dialog>;
}
