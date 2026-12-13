import { useCallback, useEffect, useRef, useState } from 'react';
import { newsArticles } from '../data/newsEdition';

// Cache en mémoire limité aux quatorze combinaisons domaine/sélection.
// Aucun brouillon, aucun renseignement de compte.
const saved = new Map();
const fresh = key => {
  const entry = saved.get(key);
  return entry && Date.now() - entry.at < 600000 ? entry.data : null;
};

export default function useNewsFeed(topic, biotechOnly, active) {
  const filter = topic + ':' + biotechOnly;
  const request = useRef(null);
  const [state, setState] = useState(() => ({ key: filter, loading: !fresh(filter), error: false, data: fresh(filter) }));
  const fetchFeed = useCallback(async (refresh = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const previous = saved.get(filter)?.data || (topic && fresh(':' + biotechOnly)) || null;
    if (!refresh && fresh(filter)) {
      setState({ key: filter, loading: false, error: false, data: previous });
      return;
    }
    setState({ key: filter, loading: true, error: false, data: previous });
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const query = new URLSearchParams({ biotechOnly: String(biotechOnly), max: '25' });
      if (topic) query.set('color', topic);
      if (refresh) query.set('refresh', 'true');
      const response = await fetch('/.netlify/functions/biotech-veille?' + query, { signal: controller.signal });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data.articles)) throw new Error();
      if (request.current !== controller) return;
      data.articles = newsArticles(data.articles);
      saved.set(filter, { at: Date.now(), data });
      setState({ key: filter, loading: false, error: false, data });
    } catch {
      if (request.current === controller) setState({ key: filter, loading: false, error: true, data: previous });
    } finally {
      clearTimeout(timer);
    }
  }, [topic, biotechOnly, filter]);

  useEffect(() => {
    if (active) fetchFeed();
    return () => { const current = request.current; request.current = null; current?.abort(); };
  }, [active, fetchFeed]);

  return { ...(state.key === filter ? state : { loading: true, error: false, data: null }), refresh: () => fetchFeed(true) };
}
