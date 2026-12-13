import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, KeyRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import './accounts.css';

const operations = {
  reset: ['Réinitialiser l’accès', 'Créer un code temporaire', 'reset-password', 'POST'],
  rename: ['Modifier le pseudo', 'Enregistrer le pseudo', 'username', 'PUT'],
  grant: ['Donner les droits enseignants', 'Donner les droits', 'role', 'PUT'],
  revoke: ['Retirer les droits enseignants', 'Retirer les droits', 'role', 'PUT'],
  remove: ['Supprimer le compte', 'Supprimer définitivement', '', 'DELETE'],
};

export default function AccountAction({ account, action, onClose, onDone, onUnauthorized }) {
  const box = useRef(null);
  const titleRef = useRef(null);
  const codeRef = useRef(null);
  const { userInfo, login } = useAuth();
  const [pseudo, setPseudo] = useState(action === 'rename' ? account.username : '');
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [title, button, route, method] = operations[action];
  const confirm = ['remove','revoke','grant'].includes(action);
  const name = pseudo.trim().normalize('NFC');
  const valid = !confirm || name === account.username;

  useEffect(() => {
    const modal = box.current;
    const origin = document.activeElement;
    modal.showModal();
    titleRef.current.focus();
    return () => {
      modal.close();
      if (origin?.isConnected) origin.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => { if (password) codeRef.current?.focus(); }, [password]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setError('');
    } catch { setError('Sélectionne le code et copie-le manuellement.'); }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !valid || password) return;
    setError('');
    setBusy(true);
    try {
      const body = action === 'rename' ? { username: name }
        : action === 'grant' || action === 'revoke' ? { role: action === 'grant' ? 'admin' : 'student' } : undefined;
      const result = await apiRequest('/admin/users/' + account._id + (route ? '/' + route : ''), {
        method, headers: { Authorization: 'Bearer ' + userInfo.token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: JSON.stringify(body),
      });
      if (!box.current?.isConnected) return;
      if (action === 'reset') {
        setPassword(result.temporaryPassword);
        onDone?.({ ...account, mustChangePassword: true });
        return;
      }
      if (action === 'rename' && account._id === userInfo._id) login({ ...userInfo, username: result.user.username });
      const messages = {
        rename: 'Le nouveau pseudo est ' + result.user?.username + '.',
        grant: account.username + ' pourra accéder au suivi après reconnexion.',
        revoke: account.username + ' a désormais un accès élève.',
        remove: 'Le compte ' + account.username + ' a été supprimé.',
      };
      onDone?.(action === 'remove' ? null : { ...account, ...result.user }, messages[action]);
      onClose();
    } catch (reason) {
      if (reason.status === 401) onUnauthorized();
      else setError(reason.message);
    } finally { setBusy(false); }
  }

  return <dialog className="account-dialog no-print" ref={box} aria-labelledby="account-operation"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words font-medium text-biogy-800">{account.username}{account.studyGroup && ' · ' + account.studyGroup}</p>
          <h3 ref={titleRef} id="account-operation" tabIndex={-1} className="mt-2 font-display text-[1.7rem] leading-tight outline-none">
            {password ? 'Code temporaire' : title}
          </h3>
        </div>
        <button type="button" className="account-dismiss" aria-label="Fermer" disabled={busy} onClick={onClose}><X size={19} /></button>
      </div>
      {password ? <>
        <p>Remets ce code en privé. Il ne sera plus visible après la fermeture de cette fenêtre.</p>
        <div className="my-4 flex flex-wrap items-center justify-between gap-2 rounded-card bg-biogy-50 px-3 py-2">
          <code ref={codeRef} tabIndex={-1} className="select-all font-mono text-lg font-semibold text-biogy-900">{password}</code>
          <button type="button" aria-label="Copier le code temporaire" onClick={copy} className="study-tool">
            {copied ? <Check size={17} /> : <Copy size={17} />}<span role="status">{copied ? 'Copié' : 'Copier'}</span>
          </button>
        </div>
        <p>L’élève se connecte avec son pseudo et ce code, puis choisit un mot de passe personnel.</p>
        {error && <p role="alert" className="mt-3 text-accent-800">{error}</p>}
        <button type="button" className="btn-primary mt-5" onClick={onClose}>Fermer et masquer le code</button>
      </> : <form onSubmit={submit} aria-busy={busy}>
        {action === 'reset' && <p>Vérifie d’abord que le compte appartient bien à la personne qui te le demande. Le code ou mot de passe actuel cessera de fonctionner. La progression, les groupes et les copies seront conservés.</p>}
        {action === 'grant' && <p>Ce compte pourra consulter les résultats et les copies de tous les élèves, gérer les comptes et modérer les projets. Réserve cet accès à une personne habilitée.</p>}
        {action === 'revoke' && <p>Ce compte perdra l’accès à l’espace enseignant. Son titulaire devra se reconnecter comme élève.</p>}
        {action === 'remove' && <p>Le profil, la progression et les copies déposées seront supprimés définitivement. Les contributions aux projets et au forum resteront sur le site. Les brouillons locaux restent sur les appareils utilisés.</p>}
        {action === 'rename' && <label className="block text-sm font-medium">Nouveau pseudo
          <input required className="input mt-2" value={pseudo} minLength={3} maxLength={60} onChange={e => setPseudo(e.target.value)} autoComplete="off" />
          <span className="mt-2 block font-normal text-ink-600">Choisis un pseudo sans nom de famille. La personne devra l’utiliser dès sa prochaine connexion.</span>
        </label>}
        {confirm && <label className="mt-4 block text-sm font-medium">Recopie le pseudo pour confirmer
          <input required className="input mt-2" value={pseudo} autoCapitalize="none" spellCheck={false} autoComplete="off" onChange={e => setPseudo(e.target.value)} />
        </label>}
        {error && <p role="alert" className="mt-3 text-accent-800">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button type="submit" className={action === 'remove' ? 'account-remove' : 'btn-primary'} disabled={busy || !valid || (action === 'rename' && name === account.username)}>
            {action === 'reset' && <KeyRound size={16} />}{busy ? 'Enregistrement…' : button}
          </button>
          <button type="button" className="btn-secondary" disabled={busy} onClick={onClose}>Annuler</button>
        </div>
      </form>}
    </div>
  </dialog>;
}
