import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Copy, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { PHOTOS } from '../data/visuals';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import { isDocumentPath, safeRedirect } from '../utils/navigation';
import { classCodeLabel, codeFromLink } from '../utils/classCode';

function AccessCode({ username, code, onContinue }) {
  const [copied, setCopied] = useState(false);
  const title = useRef(null);
  const output = useRef(null);
  useEffect(() => { title.current?.focus(); }, []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); }
    catch { output.current?.select(); }
  };
  return <section className="min-w-0">
    <p className="eyebrow"><KeyRound size={16} /> Première connexion</p>
    <h1 ref={title} tabIndex={-1} className="mt-4 break-words font-display text-display-md">Bienvenue, {username}&nbsp;!</h1>
    <p className="mt-3 leading-7 text-ink-700">Note ton pseudo et ce code personnel. Tu en auras besoin sur un autre appareil ou après déconnexion.</p>
    <label htmlFor="access-code" className="mt-6 block text-sm font-semibold">Ton code de connexion</label>
    <div className="mt-2 flex items-center rounded-card border border-biogy-300 bg-biogy-50 p-2">
      <input id="access-code" className="min-w-0 flex-1 bg-transparent px-1 font-mono text-base font-semibold text-biogy-900 sm:px-3 sm:text-xl" ref={output} readOnly value={code} onFocus={e => e.target.select()} />
      <button type="button" className="btn-secondary min-w-11 p-2" aria-label="Copier mon code" onClick={copy}>{copied ? <Check size={18} /> : <Copy size={18} />}</button>
    </div>
    <p role="status" className="mt-2 text-sm leading-6 text-ink-600">{copied && 'Code copié. '}Ce code ne s’affichera qu’une fois. Garde-le pour toi.</p>
    <button className="btn-primary mt-7 w-full" onClick={onContinue}>J’ai noté mon code <ArrowRight size={17} /></button>
  </section>;
}

export default function AuthForm({ register = false }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [welcome, setWelcome] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { login, userInfo, loadingAuth } = useAuth();
  const invite = codeFromLink(location.hash);
  const [classCode, setClassCode] = useState(invite);
  const [joining, setJoining] = useState(Boolean(invite) || location.hash.startsWith('#classe='));
  const codeHash = joining && classCodeLabel(classCode) ? '#classe=' + classCodeLabel(classCode) : '';
  const target = safeRedirect(new URLSearchParams(location.search).get('redirect') || location.state?.from || '/');
  const alternate = `${register ? '/login' : '/register'}${target !== '/' ? `?redirect=${encodeURIComponent(target)}` : ''}${codeHash}`;
  if (invite && userInfo && !loadingAuth && !welcome && !loading) return <Navigate to={'/progression' + codeHash} replace />;
  function proceed(role) {
    if (!register && codeHash && role !== 'admin') navigate('/progression' + codeHash, { replace: true });
    else if (isDocumentPath(target)) window.location.assign(target);
    else navigate(target === '/' ? (role === 'admin' ? '/admin?onglet=suivi' : '/progression') : target, { replace: true });
  }
  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const { accessCode, ...account } = await apiRequest(register ? '/auth/join' : '/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), ...(!register && { password }),
          ...(register && joining && classCode.trim() && { classCode: classCode.trim() }) }),
      });
      if (!account.token || (register && !accessCode)) throw new Error('La connexion n’a pas pu être confirmée. Réessaie.');
      login(account);
      setPassword('');
      if (register) setWelcome({ username: account.username, id: account._id, code: accessCode });
      else if (account.mustChangePassword) navigate('/change-password', { replace: true, state: { from: codeHash ? '/progression' + codeHash : target } });
      else proceed(account.role);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  const cover = PHOTOS.microscope;
  return <div className="page py-6 sm:py-12">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-card border border-surface-line bg-white lg:grid-cols-[.84fr_1.16fr]">
      <div className="relative hidden min-h-[570px] bg-night lg:block" aria-hidden="true">
        <img src={cover.src} srcSet={cover.srcSet} sizes="440px" alt="" className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className="flex min-w-0 flex-col justify-center p-5 sm:p-10 lg:p-14">
        {welcome && userInfo?._id === welcome.id ? <AccessCode {...welcome} onContinue={() => proceed('student')} /> : <>
          <p className="eyebrow">Mon espace Biogy</p>
          <h1 className="mt-4 font-display text-display-md">{register ? 'Créer mon compte' : 'Se connecter'}</h1>
          <p className="mt-3 leading-7 text-ink-700">{register ? 'Un pseudo suffit. C’est gratuit, sans adresse mail. Tu recevras un code pour te reconnecter.' : 'Retrouve tes cours, tes résultats et tes travaux pratiques.'}</p>
          {(error || location.state?.sessionExpired) && <p role="alert" className="mt-4 rounded-card bg-accent-50 p-4 text-sm text-accent-900">{error || 'Ta session a expiré. Connecte-toi à nouveau.'}</p>}
          <form onSubmit={submit} className="mt-6 space-y-5" aria-busy={loading}>
            <div>
              <label htmlFor="username" className="block text-sm font-semibold">Pseudo {register ? '' : 'ou identifiant'}</label>
              <input id="username" name="username" type="text" className="input mt-2" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={register ? 3 : undefined} maxLength={60} value={username} onChange={(e) => setUsername(e.target.value)} placeholder={register ? 'Par exemple, Lumen27' : ''} />
              {register && <p className="mt-2 text-sm leading-5 text-ink-600">Au moins trois caractères. Évite ton vrai nom. Ton pseudo sera visible sur le forum si tu publies un message.</p>}
            </div>
            {register && <div>
              <button type="button" className="min-h-10 text-left text-sm font-semibold text-biogy-800 underline underline-offset-4"
                aria-expanded={joining} onClick={() => setJoining(!joining)}>
                {joining ? 'Continuer sans code de classe' : 'J’ai un code de classe'}
              </button>
              {joining && <label className="block text-sm font-semibold">Code de classe
                {!invite && location.hash.startsWith('#classe=') && <span className="mt-2 block font-normal text-accent-900">Ce lien est incomplet. Demande à ton enseignante le code de dix caractères.</span>}
                <input id="class-code" className="input mt-2 font-mono uppercase" value={classCode} autoComplete="off"
                  spellCheck={false} required maxLength={20} onChange={event => setClassCode(event.target.value)} />
                <span className="mt-2 block font-normal leading-5 text-ink-600">Ton compte rejoindra le groupe de ton enseignante. Ton code personnel de connexion te sera donné ensuite.</span>
              </label>}
            </div>}
            {register ? <p className="rounded-card bg-biogy-50 p-4 text-sm leading-6 text-biogy-900">Les personnes qui administrent Biogy, dont ton enseignante, voient les cours consultés, les étapes réalisées, tes scores, les erreurs de tes derniers quiz terminés et les TP envoyés. Tes brouillons rédigés restent sur cet appareil.
              {' '}<Link to="/aide#confidentialite" className="font-semibold underline">Comprendre le suivi</Link></p>
              : <div>
                <label htmlFor="password" className="block text-sm font-semibold">Code personnel ou mot de passe</label>
                <div className="relative mt-2">
                  <input id="password" name="password" type={visible ? 'text' : 'password'} className="input pr-12" autoComplete="current-password" required maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" className="absolute right-0 top-0 flex h-full w-11 items-center justify-center text-ink-500" aria-label={visible ? 'Masquer le code' : 'Afficher le code'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                <p className="mt-2 text-sm leading-5 text-ink-600">{invite ? 'Une fois connecté, tu pourras confirmer ton inscription dans le groupe.' : 'Code oublié ? Demande à ton enseignante de réinitialiser ton accès.'}</p>
              </div>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Connexion…' : register ? 'Créer mon compte' : 'Me connecter'}{!loading && <ArrowRight size={17} />}</button>
          </form>
          <p className="mt-5 text-center text-sm text-ink-600">{register ? 'Déjà inscrit ?' : 'Première visite ?'} <Link to={alternate} className="font-semibold text-biogy-800 underline underline-offset-4">{register ? 'Me connecter' : 'Créer mon compte gratuitement'}</Link></p>
        </>}
        <p className="mt-6 flex items-start gap-2 border-t border-surface-line pt-4 text-xs leading-5 text-ink-600"><ShieldCheck size={16} className="mt-0.5 shrink-0" />Sur un ordinateur partagé, pense à te déconnecter en fin de séance.</p>
      </div>
    </div>
  </div>;
}
