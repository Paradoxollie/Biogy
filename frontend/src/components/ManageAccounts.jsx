import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, KeyRound, RefreshCw, Search, X } from 'lucide-react';
import { apiRequest } from '../services/request';
import AccountAction from './AccountAction';

const pageSize = 20;
const normalize = text => text.trim().toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');

export default function ManageAccounts({ userInfo, onUnauthorized }) {
  const [accounts, setAccounts] = useState([]);
  const [requestNumber, setRequestNumber] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [editId, setEditId] = useState('');
  const [dialog, setDialog] = useState(null);
  const head = useRef(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    apiRequest('/admin/users', { headers: { Authorization: 'Bearer ' + userInfo.token } })
      .then(data => { if (current) setAccounts(data); })
      .catch(reason => {
        if (!current) return;
        if (reason.status === 401) onUnauthorized();
        else setError(reason.message);
      }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [requestNumber, onUnauthorized, userInfo.token]);

  const groups = useMemo(() => Array.from(new Set(accounts.map(a => a.studyGroup).filter(Boolean))).sort((a,b) => a.localeCompare(b, 'fr', { numeric: true })), [accounts]);
  const results = useMemo(() => {
    const term = normalize(query);
    return accounts.filter(user => {
      if (term && !normalize(user.username).includes(term)) return false;
      if (group === 'none' && (user.studyGroup || user.role === 'admin')) return false;
      if (group.startsWith('g:') && group.slice(2) !== user.studyGroup) return false;
      return !filter || (filter === 'renew' ? user.mustChangePassword : user.role === filter);
    }).sort((a,b) => a.username.localeCompare(b.username, 'fr', { numeric: true }));
  }, [accounts, query, group, filter]);

  const pages = Math.ceil(results.length / pageSize);
  const current = Math.min(page, pages || 1);
  const pageItems = results.slice((current - 1) * pageSize, current * pageSize);
  function refresh() {
    setMessage('');
    setEditId('');
    setRequestNumber(n => n + 1);
  }
  function changePage(next) {
    setPage(next);
    setEditId('');
    head.current.focus({ preventScroll: true });
    head.current.scrollIntoView({ block: 'start' });
  }
  function update(account, notice) {
    const id = dialog.account._id;
    setAccounts(list => account ? list.map(row => row._id === id ? account : row) : list.filter(row => row._id !== id));
    if (notice) setMessage(notice);
    setEditId('');
  }
  function open(account, action) {
    setMessage('');
    setDialog({ account, action });
  }

  return <section aria-labelledby="accounts-title" aria-busy={loading}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-3xl" id="accounts-title">Comptes et accès</h2>
      <button type="button" className="study-tool" disabled={loading} onClick={refresh}><RefreshCw size={15} />Actualiser</button>
    </div>
    <p className="mt-1 max-w-3xl leading-7 text-ink-700">Retrouve un pseudo, puis crée un code temporaire si l’élève a perdu le sien. Pour organiser les groupes, ouvre <Link className="font-semibold text-biogy-800 underline underline-offset-2" to="/admin?onglet=suivi">Progression</Link>.</p>
    <div className="account-filters mt-5">
      <label className="min-w-0 text-sm font-medium">Rechercher un pseudo
        <span className="relative mt-2 block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" size={17} />
          <input type="search" value={query} className="input pl-10" autoComplete="off" placeholder="Pseudo" onChange={event => { setPage(1); setQuery(event.target.value); }} />
        </span>
      </label>
      <label className="text-sm font-medium">Groupe
        <select value={group} className="input mt-2" onChange={event => { setPage(1); setGroup(event.target.value); }}>
          <option value="">Tous les groupes</option>
          <option value="none">Élèves sans groupe</option>
          {groups.map(name => <option key={name} value={'g:' + name}>{name}</option>)}
        </select>
      </label>
      <label className="text-sm font-medium">Accès
        <select value={filter} className="input mt-2" onChange={event => { setPage(1); setFilter(event.target.value); }}>
          <option value="">Tous les comptes</option>
          <option value="student">Élèves</option>
          <option value="admin">Enseignants</option>
          <option value="renew">Avec code temporaire</option>
        </select>
      </label>
    </div>
    {error && <p role="alert" className="notice mt-4">{error}</p>}
    {message && <p role="status" className="notice mt-4">{message}</p>}
    <div className="my-4 flex min-h-11 flex-wrap items-center gap-3">
      <p className="text-sm font-medium text-ink-700" role="status" tabIndex={-1} ref={head}>
        {loading ? 'Recherche des comptes…' : !results.length ? 'Aucun compte ne correspond à la sélection.' :
          results.length + (results.length === 1 ? ' compte' : ' comptes') + (pages > 1 ? ' · Page ' + current + ' sur ' + pages : '')}
      </p>
      {(group || query || filter) && <button className="study-tool" onClick={() => { setQuery(''); setFilter(''); setGroup(''); setPage(1); }}><X size={14} />Effacer les filtres</button>}
    </div>
    <ul className="account-list">
      {pageItems.map(account => {
        const self = account._id === userInfo._id;
        const admin = account.role === 'admin';
        const editing = editId === account._id;
        return <li key={account._id}>
          <div className="account-line">
            <div className="min-w-0">
              <p className="break-words font-semibold">{account.username}{self && ' · Moi'}</p>
              <p className="text-sm leading-6 text-ink-600">
                {admin ? 'Enseignant · Administration' : account.studyGroup || 'Élève sans groupe'}
                {account.mustChangePassword && <span className="ml-1 font-medium text-accent-800"> · Code temporaire actif</span>}
              </p>
            </div>
            <div className="account-actions">
              {self ? <Link className="study-tool" to="/change-password">Modifier mon mot de passe</Link> :
                <button type="button" onClick={() => open(account, 'reset')} className="study-tool" aria-label={'Réinitialiser l’accès de ' + account.username}>
                  <KeyRound size={15} />{account.mustChangePassword ? 'Renouveler le code' : 'Code perdu'}
                </button>}
              <button type="button" className="btn-secondary" aria-expanded={editing} onClick={() => setEditId(editing ? '' : account._id)} aria-label={'Gérer le compte de ' + account.username}>
                Gérer <ChevronDown size={16} className={editing ? 'rotate-180' : ''} />
              </button>
            </div>
          </div>
          {editing && <div className="account-other">
            <button type="button" onClick={() => open(account, 'rename')}>Modifier le pseudo</button>
            {!self && <>
              <button type="button" onClick={() => open(account, admin ? 'revoke' : 'grant')}>{admin ? 'Retirer les droits enseignants' : 'Donner les droits enseignants'}</button>
              <button type="button" className="text-accent-900" onClick={() => open(account, 'remove')}>Supprimer le compte</button>
            </>}
          </div>}
        </li>;
      })}
    </ul>
    {pages > 1 && <nav aria-label="Pages des comptes" className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <button className="btn-secondary" disabled={current === 1} onClick={() => changePage(current - 1)}><ChevronLeft size={16} />Précédente</button>
      <button className="btn-secondary" disabled={current === pages} onClick={() => changePage(current + 1)}>Suivante<ChevronRight size={16} /></button>
    </nav>}
    {dialog && <AccountAction {...dialog} onUnauthorized={onUnauthorized} onDone={update} onClose={() => setDialog(null)} />}
  </section>;
}
