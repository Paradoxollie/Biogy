import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, LockKeyhole, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { readStorage, writeStorage } from '../utils/storage';
import { apiRequest } from '../services/request';
import AvatarSelector from './AvatarSelector';

const networks = [['website', 'Site web'], ['linkedin', 'LinkedIn'], ['twitter', 'X / Twitter'], ['github', 'GitHub'], ['researchGate', 'ResearchGate']];
const levels = [['autre', 'Non précisé ou autre'], ['lycee', 'Lycée'], ['bts', 'BTS'], ['dut', 'BUT / DUT'], ['licence', 'Licence'], ['master', 'Master'], ['doctorat', 'Doctorat'], ['professionnel', 'Professionnel']];

function ProfileForm({ account, logout }) {
  const navigate = useNavigate();
  const [form, set] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, retry] = useState(0);
  const update = patch => set(previous => ({ ...previous, ...patch }));
  const change = key => event => update({ [key]: event.target.value });
  const sessionEnded = useCallback(() => {
    logout();
    navigate('/login', { state: { from: '/profile/edit', sessionExpired: true }, replace: true });
  }, [logout, navigate]);

  useEffect(() => {
    let active = true;
    setError('');
    apiRequest('/social/profile', { headers: { Authorization: 'Bearer ' + account.token }, cache: 'no-store' }).then(data => {
      if (!active) return;
      const previousAvatar = readStorage('userAvatars')?.[account._id];
      set({
        displayName: data.displayName || '', bio: data.bio || '', institution: data.institution || '',
        level: data.level || 'autre', specialization: data.specialization || '', interests: (data.interests || []).join(', '),
        avatarUrl: data.avatar?.url || previousAvatar || '', socialLinks: data.socialLinks || {},
        settings: { privateProfile: data.settings?.privateProfile ?? true },
      });
    }).catch(err => {
      if (!active) return;
      if (err.status === 401) sessionEnded();
      else setError(err.message);
    });
    return () => { active = false; };
  }, [account._id, account.token, revision, sessionEnded]);

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await apiRequest('/social/profile', {
        method: 'PUT', headers: { Authorization: 'Bearer ' + account.token, 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const local = readStorage('userAvatars');
      if (local?.[account._id]) {
        delete local[account._id];
        writeStorage('userAvatars', local);
      }
      navigate('/profile', { replace: true, state: { updated: true } });
    } catch (err) {
      if (err.status === 401) sessionEnded();
      else setError(err.message);
    } finally { setBusy(false); }
  }

  return <section className="page max-w-4xl py-7 sm:py-12">
    <Link className="study-tool" to="/profile"><ArrowLeft size={16} />Mon profil</Link>
    <h1 className="mt-4 font-display text-display-md">Modifier mon profil</h1>
    <p className="mt-3 max-w-2xl leading-7 text-ink-700">Toutes ces informations sont facultatives. Utilise un pseudo et évite les noms de famille, les coordonnées et les horaires de cours.</p>
    {!form && (error ? <div role="alert" className="notice mt-4">{error} <button type="button" className="underline" onClick={() => retry(n => n + 1)}>Réessayer</button></div>
      : <p className="mt-5" role="status">Ouverture du profil…</p>)}
    {form && <form onSubmit={save} className="mt-6 space-y-6">
      <label className="flex cursor-pointer items-start gap-3 rounded-card bg-biogy-50 p-4 leading-6">
        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-biogy-700"
          checked={form.settings.privateProfile} onChange={event => update({ settings: { privateProfile: event.target.checked } })} />
        <span><span className="flex items-center gap-2 font-semibold"><LockKeyhole size={16} />Profil privé</span>
          <span className="mt-1 block text-sm leading-6 text-ink-700">Avec cette option, seuls toi et l’administration du site pouvez lire ce profil. Ton pseudo reste visible avec tes publications. Tes résultats restent privés dans les deux cas.</span>
        </span>
      </label>
      <AvatarSelector currentAvatarUrl={form.avatarUrl} onAvatarSelect={avatarUrl => update({ avatarUrl })} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold">Nom affiché sur ton profil
          <input className="input mt-2 font-normal" value={form.displayName} onChange={change('displayName')} placeholder={account.username} maxLength={70} />
        </label>
        <label className="text-sm font-semibold">Niveau
          <select className="input mt-2 font-normal" value={form.level} onChange={change('level')}>
            {levels.map(([value, name]) => <option value={value} key={value}>{name}</option>)}
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold">Présentation
        <textarea value={form.bio} rows={4} maxLength={500} onChange={change('bio')} className="input mt-2 block h-auto w-full py-3 font-normal" />
        <span className="mt-1 block text-right text-xs font-normal text-ink-600">{form.bio.length}/500 caractères</span>
      </label>
      <details className="rounded-card border border-surface-line bg-white px-5">
        <summary className="cursor-pointer py-4 font-semibold">Centres d’intérêt, études et liens</summary>
        <div className="grid gap-4 pb-5 sm:grid-cols-2">
          {[['interests', 'Centres d’intérêt, séparés par des virgules'], ['specialization', 'Spécialité'], ['institution', 'Établissement']].map(([key,title]) =>
            <label key={key} className="text-sm font-semibold">{title}
              <input value={form[key]} onChange={change(key)} className="input mt-2 font-normal" />
            </label>)}
          {networks.map(([key,title]) =>
            <label key={key} className="text-sm font-semibold">{title}
              <input type="url" pattern="https?://.+" value={form.socialLinks[key] || ''} placeholder="https://"
                className="input mt-2 font-normal" onChange={event => update({ socialLinks: { ...form.socialLinks, [key]: event.target.value } })} />
            </label>)}
        </div>
      </details>
      {error && <p role="alert" className="notice">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-primary" disabled={busy}><Save size={16} />{busy ? 'Enregistrement…' : 'Enregistrer mon profil'}</button>
        <Link className="btn-secondary" to="/profile">Annuler</Link>
      </div>
    </form>}
  </section>;
}

export default function ProfileEditPage() {
  const { userInfo, loadingAuth, logout } = useAuth();
  if (loadingAuth) return <p className="page py-7" role="status">Chargement…</p>;
  if (!userInfo) return <Navigate to="/login?redirect=%2Fprofile%2Fedit" replace />;
  return <ProfileForm key={userInfo._id} account={userInfo} logout={logout} />;
}
