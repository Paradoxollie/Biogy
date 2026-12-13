import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MonitorX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { forgetOnDevice } from '../utils/sharedDevice';

export default function SharedDevice() {
  const { userInfo } = useAuth();
  const { status, pending, sync } = useProgress();
  const { hash, key } = useLocation();
  const panel = useRef(null);
  const [checked, setChecked] = useState(false);
  const [issue, setIssue] = useState('');
  const blocked = Boolean(userInfo && (status !== 'synced' || pending));
  useEffect(() => {
    if (hash !== '#poste') return;
    panel.current.open = true;
    panel.current.querySelector('summary').focus({ preventScroll: true });
    panel.current.scrollIntoView({ block: 'center' });
  }, [hash, key]);

  function finish() {
    if (!checked || blocked) return;
    const message = forgetOnDevice(userInfo);
    if (message) setIssue(message);
    else window.location.replace(userInfo ? '/login' : '/progression');
  }
  return <details className="no-print mt-7 max-w-2xl scroll-mt-24 border-t border-surface-line text-sm leading-6" ref={panel} id="poste"
    onToggle={event => { if (!event.currentTarget.open) { setChecked(false); setIssue(''); } }}>
    <summary className="cursor-pointer py-3 font-semibold text-ink-800">J’utilise un poste partagé</summary>
    <p>{userInfo
      ? <>Tu vas déconnecter <strong className="break-all">{userInfo.username}</strong> et effacer ses brouillons, son carnet, ses favoris et son historique local sur ce navigateur. Ton compte, tes résultats synchronisés et tes TP envoyés seront conservés.</>
      : <>Tous les brouillons, favoris et résultats du mode visiteur sur ce navigateur vont être effacés. Les comptes des élèves garderont leurs données.</>}</p>
    <p className="mt-2">Garde une copie des textes qui te seront utiles et ferme les autres onglets Biogy avant de continuer. Les fichiers téléchargés restent sur l’ordinateur.</p>
    {blocked ? <p className="mt-3 text-accent-900" role="status">Attends la synchronisation pour éviter de perdre tes résultats.{' '}
      <button type="button" className="min-h-10 font-semibold underline" onClick={sync}>Réessayer l’envoi</button></p> : <>
      <label className="my-3 flex w-fit cursor-pointer items-start gap-2 font-medium">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-biogy-800" checked={checked} onChange={event => setChecked(event.target.checked)} />
        {userInfo ? 'J’accepte de perdre mes brouillons sur cet appareil.' : 'Je confirme l’effacement du travail de visiteur.'}
      </label>
      <button type="button" className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50" onClick={finish} disabled={!checked}>
        <MonitorX size={17} aria-hidden="true" />{userInfo ? 'Effacer et me déconnecter' : 'Effacer le travail de visiteur'}
      </button>
    </>}
    {issue && <p className="mt-3 text-accent-900" role="alert">{issue}</p>}
  </details>;
}
