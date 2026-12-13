import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { newsArticles } from '../data/newsEdition';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';

function load(key) {
  const saved = readStorage(key, []);
  return Array.isArray(saved) ? newsArticles(saved.slice(0, 50)) : [];
}

export default function useReadingList() {
  const { userInfo } = useAuth();
  const key = studentStorageKey(userInfo, 'biogy:veille:a-lire');
  const [bookmarks, setBookmarks] = useState(() => load(key));
  const [notice, setNotice] = useState('');
  const dismiss = useCallback(() => setNotice(''), []);
  useEffect(() => {
    const refresh = event => { if (!event || event.key === key) setBookmarks(load(key)); };
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [key]);
  function toggle({ title, link, source, pubDate, biotechColor }) {
    const current = load(key);
    const remove = current.some(item => item.link === link);
    if (!remove && current.length >= 50) {
      setNotice('Ta liste contient déjà 50 articles. Retire un titre pour en conserver un autre.');
      return;
    }
    const next = remove ? current.filter(item => item.link !== link)
      : [{ title, link, source, pubDate, biotechColor }, ...current];
    if (writeStorage(key, next)) {
      setBookmarks(load(key));
      setNotice(remove ? 'Titre retiré de ta liste. Ta fiche de lecture reste dans ce navigateur.' : 'Titre enregistré dans « À lire » sur cet appareil.');
    } else setNotice('Stockage local indisponible. Tu peux télécharger ta fiche de lecture.');
  }
  return { bookmarks, toggle, notice, dismiss };
}
