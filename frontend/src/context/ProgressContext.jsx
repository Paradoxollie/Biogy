import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useAuth } from './AuthContext';
import { createProgressStore } from '../services/progress';

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const { userInfo } = useAuth();
  const { _id, token, mustChangePassword } = userInfo || {};
  const store = useMemo(() => createProgressStore({ _id, token, mustChangePassword }), [_id, token, mustChangePassword]);
  useEffect(() => store.start(), [store]);
  return <ProgressContext.Provider value={store}>{children}</ProgressContext.Provider>;
}

export const useTrack = () => useContext(ProgressContext).track;

export function useProgress() {
  const store = useContext(ProgressContext);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return { ...state, track: store.track, sync: store.sync };
}

// Seuls l’accueil et la page de progression attendent une consigne.
// Ne pas interroger le serveur depuis un cours, un quiz ou un onglet masqué.
export function useClassUpdates() {
  const { userInfo } = useAuth();
  const store = useContext(ProgressContext);
  const student = userInfo?.token && !userInfo.mustChangePassword && userInfo.role !== 'admin';
  useEffect(() => {
    if (!student) return undefined;
    const update = () => {
      if (!document.hidden && navigator.onLine !== false && store.getSnapshot().status === 'synced') store.sync();
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, [store, student]);
}
