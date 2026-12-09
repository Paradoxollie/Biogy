// Les anciennes clés sans propriétaire restent celles de la séance invitée.
export function studentStorageKey(userInfo, guestKey) {
  if (!userInfo) return guestKey;
  if (!userInfo._id) return null;
  return `biogy:eleve:${encodeURIComponent(userInfo._id)}:${guestKey}`;
}

// School browsers may disable storage or run out of space. Reading must still work.
export function readStorage(key, fallback = null) {
  if (!key) return fallback;
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch { return fallback; }
}

export function writeStorage(key, value) {
  if (!key) return false;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
