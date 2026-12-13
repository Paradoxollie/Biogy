import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Retrouver la ligne choisie au retour du catalogue, même si sa liste ou le
// contenu d’une leçon arrive après le changement d’URL.
export default function usePageNavigation() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const historyPositions = useRef(new Map());
  const previous = useRef(null);

  useLayoutEffect(() => {
    const original = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = original; };
  }, []);

  useLayoutEffect(() => {
    const main = document.getElementById('main-content');
    if (!main) return;
    const positions = historyPositions.current;
    const old = previous.current;
    previous.current = location;
    const samePage = old?.pathname === location.pathname;
    const restore = navigationType === 'POP' && old?.key !== location.key && positions.get(location.key);
    const keep = samePage && !location.hash && navigationType === 'REPLACE';
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* L’identifiant contient un signe %. */ }

    let y = window.scrollY;
    let link;
    const save = () => { y = window.scrollY; };
    const remember = event => {
      const anchor = event.target.closest('a[href]');
      if (!anchor) return;
      link = { href: anchor.getAttribute('href'), label: anchor.getAttribute('aria-label'), top: anchor.getBoundingClientRect().top };
    };
    window.addEventListener('scroll', save, { passive: true });
    main.addEventListener('click', remember, true);
    let watch;
    let layout;
    let timeout;
    const interactions = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const stop = () => {
      watch?.disconnect();
      layout?.disconnect();
      clearTimeout(timeout);
      interactions.forEach(type => window.removeEventListener(type, stop, true));
    };
    const listen = ms => {
      timeout = setTimeout(stop, ms);
      interactions.forEach(type => window.addEventListener(type, stop, { passive: true, capture: true }));
    };
    const align = target => {
      stop();
      const position = () => target.scrollIntoView({ block: 'start', behavior: 'instant' });
      position();
      const lesson = target.closest('.lesson-grid');
      if (!lesson || !window.ResizeObserver) return;
      // Une illustration ou une police chargée après le texte peut déplacer
      // le passage visé. Dès le premier geste, l’élève reprend la main.
      layout = new ResizeObserver(() => {
        if (!target.isConnected) return stop();
        const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        if (Math.abs(target.getBoundingClientRect().top - top - margin) > 2) position();
      });
      layout.observe(main);
      layout.observe(lesson);
      listen(3000);
    };
    const show = () => {
      if (restore) {
        const { link: origin } = restore;
        if (origin && /^(\/apprendre(\/(premiere|terminale))?|\/quiz|\/laboratoire)$/.test(location.pathname)) {
          const anchor = Array.from(main.querySelectorAll('a[href]')).find(a =>
            a.getAttribute('href') === origin.href && a.getAttribute('aria-label') === origin.label);
          if (!anchor) return false;
          window.scrollBy({ top: anchor.getBoundingClientRect().top - origin.top, behavior: 'instant' });
          anchor.focus({ preventScroll: true });
          return true;
        }
        if (document.documentElement.scrollHeight < restore.y + window.innerHeight - 1) return false;
        window.scrollTo({ top: restore.y, behavior: 'instant' });
        return true;
      }
      if (!id) return true;
      const target = document.getElementById(id);
      if (!target || !main.contains(target)) return false;
      if (target.tabIndex === -1 && target.hasAttribute('tabindex') && (target.closest('.lesson-grid') || id.startsWith('fiche-'))) {
        target.focus({ preventScroll: true });
      }
      align(target);
      return true;
    };
    if (!keep) {
      if (!id && !restore) window.scrollTo({ top: 0, behavior: 'instant' });
      if (!samePage || !old) main.focus({ preventScroll: true });
      if (!show()) {
        watch = new MutationObserver(() => { if (show() && !layout) stop(); });
        watch.observe(main, { childList: true, subtree: true });
        listen(8000);
      }
    }
    save();
    return () => {
      stop();
      window.removeEventListener('scroll', save);
      main.removeEventListener('click', remember, true);
      positions.set(location.key, { y, link });
      if (positions.size > 60) positions.delete(positions.keys().next().value);
    };
  }, [location, navigationType]);

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (!main) return;
    // Le titre peut apparaître avec le chargement à la demande. Une fois
    // trouvé, les saisies, animations et changements de score sont sans effet.
    const update = () => {
      const heading = main.querySelector('h1');
      const title = heading?.innerText.replace(/\s+/g, ' ').trim();
      const isQuiz = location.hash === '#qcm' || new URLSearchParams(location.search).get('onglet') === 'quiz';
      const prefix = isQuiz ? 'Quiz · ' : '';
      document.title = title ? `${prefix}${title} · Biogy` : 'Biogy · STL Biotechnologies';
      return heading;
    };
    const observeTitle = () => {
      const heading = update();
      if (!heading) return;
      observer.disconnect();
      observer.observe(heading, { childList: true, characterData: true, subtree: true });
    };
    const observer = new MutationObserver(observeTitle);
    observer.observe(main, { childList: true, subtree: true });
    observeTitle();
    return () => observer.disconnect();
  }, [location.pathname, location.search, location.hash]);
}
