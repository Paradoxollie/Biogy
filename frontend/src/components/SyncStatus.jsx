import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CloudCheck, CloudOff, HardDrive, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';

export default function SyncStatus({ compact = false }) {
  const { userInfo } = useAuth();
  const { status, saved, sync } = useProgress();
  const { pathname, search, hash } = useLocation();
  const from = pathname + search + hash;
  const text = {
    loading: 'Ouverture de ta progression…',
    sending: 'Enregistrement…',
    synced: 'Progression synchronisée',
    local: saved ? 'Suivi sur cet appareil' : 'Suivi temporaire sur cette page',
    offline: saved ? 'En attente de connexion' : 'En attente de connexion, garde cette page ouverte',
    outdated: 'Impossible d’envoyer cette étape. Recharge le site.',
    expired: 'Session à renouveler',
  };
  const Icon = status === 'synced' ? CloudCheck : status === 'local' ? HardDrive : ['loading', 'sending'].includes(status) ? RefreshCw : CloudOff;
  if (compact && saved && !['offline', 'expired', 'outdated'].includes(status)) return (
    <Link to="/progression" title={text[status]} aria-label={text[status] + ' · Ma progression'} className="study-tool">
      <Icon size={16} aria-hidden="true" /><span>{['loading','sending'].includes(status) ? 'Enregistrement…' : userInfo ? 'Ma progression' : 'Suivi local'}</span>
    </Link>
  );
  return <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-600">
    <span role="status" className="inline-flex items-center gap-1.5"><Icon size={16} aria-hidden="true" />{text[status]}</span>
    {status === 'offline' && <button className="font-semibold underline" onClick={sync}>Réessayer</button>}
    {status === 'expired' && <Link className="font-semibold underline" to="/login" state={{ from }}>Se reconnecter</Link>}
  </div>;
}
