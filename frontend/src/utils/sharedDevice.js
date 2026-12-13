import { readStorage } from './storage';

// Même marqueur dans le TP autonome. Aucun pseudo ni identifiant n’est gardé
// dans ce signal qui empêche un autre onglet de restaurer un brouillon effacé.
export const resetKey = user => 'biogy:poste:' + (user?._id ? 'compte' : 'invite');
const guestDraft = /^biogy:(?:reponse|critique|autoeval|bac|formules|parcours|atelier|carnet-projet|veille:(?:fiche|a-lire)|projet:legende|forum:nouveau|invite:lab)(?::|$)/;
const labDraft = /^biogy:lab:[^:]+:draft$/;
const transfer = /^biogy:lab:[^:]+:reprise$/;

function keys(area) {
  return Array.from({ length: area.length }, (_, i) => area.key(i)).filter(Boolean);
}
function stored(area, key) {
  try { return JSON.parse(area.getItem(key)); } catch { return null; }
}

function inspect(user) {
  if (user && !user._id) throw new Error('Compte incomplet. Reconnecte-toi puis réessaie.');
  const id = user?._id || 'guest';
  const owner = user ? 'eleve:' + encodeURIComponent(id) : 'invite';
  const progress = 'biogy:progress:v1:' + id;
  const local = keys(localStorage);
  const study = key => {
    if (key === progress || key === 'biogy:study:' + id) return true;
    if (user && key.startsWith(progress + ':obsolete:')) return true;
    if (user && labDraft.test(key)) {
      const entry = stored(localStorage, key);
      return (entry?.ownerId || entry?.userId) === id;
    }
    return user ? key.startsWith('biogy:' + owner + ':') : guestDraft.test(key);
  };
  const perTab = key => {
    if (transfer.test(key)) return (stored(sessionStorage, key)?.owner || 'invite') === owner;
    return key.startsWith('biogy:' + owner + ':lab:');
  };
  return {
    waiting: local.some(key => key.startsWith(progress + ':queue:')),
    formulas: user && local.some(key => key.startsWith('biogy:' + owner + ':biogy:formules:v1:envoi:')),
    drafts: local.filter(study),
    tab: keys(sessionStorage).filter(perTab),
  };
}

export function forgetOnDevice(user) {
  try {
    const current = readStorage('userInfo');
    if ((user && !user.token) || (current?.token || null) !== (user?.token || null) ||
        (current?.token && current._id !== user?._id)) {
      return 'La session a changé. Recharge la page avant de continuer.';
    }
    const { waiting, formulas, drafts, tab } = inspect(user);
    if (formulas) return 'Des fiches restent à envoyer. Ouvre « Mes formules » et synchronise ton carnet avant de quitter ce poste.';
    if (waiting) return 'Des résultats attendent encore leur envoi. Actualise ta progression puis réessaie.';
    localStorage.setItem(resetKey(user), String(Date.now()));
    for (const key of drafts) localStorage.removeItem(key);
    for (const key of tab) sessionStorage.removeItem(key);
    if (user) localStorage.removeItem('userInfo');
    return '';
  } catch {
    return 'Ce navigateur bloque l’effacement. Déconnecte-toi et ferme ta session sur cet ordinateur.';
  }
}
