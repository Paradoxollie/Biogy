import { useEffect } from 'react';

export const loadLibrary = () => import('../components/ApprendrePage');
export const loadChapter = () => import('../components/CourseChapterPage');

// Préparer seulement les fichiers publics de la destination. Le composant
// qui marque une visite n’est monté qu’après la navigation.
function prepare(path) {
  const match = /^\/apprendre\/(premiere|terminale)\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?\/?$/.exec(path);
  const ignore = () => {}; // La page gère ses erreurs une fois ouverte.
  if (match) {
    loadChapter().catch(ignore);
    import('../data/lessonRegistry').then(({ loadLesson }) => loadLesson(match[3] || match[2])).catch(ignore);
  } else if (/^\/(quiz|apprendre(?:\/(premiere|terminale))?)\/?$/.test(path)) {
    loadLibrary().catch(ignore);
  }
}

export function useStudyLinks() {
  useEffect(() => {
    const connection = navigator.connection;
    if (connection?.saveData || /2g/.test(connection?.effectiveType) || navigator.onLine === false) return undefined;
    prepare(location.pathname);
    let timer;
    function enter(event) {
      const link = event.target.closest?.('a[href]');
      if (!link || link.origin !== location.origin || link.pathname === location.pathname ||
          (event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) || (event.type === 'pointerover' && event.pointerType !== 'mouse')) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (link.isConnected && (link.matches(':hover') || link.matches(':focus-visible'))) prepare(link.pathname);
      }, 80);
    }
    function click(event) {
      const link = event.target.closest?.('a[href]');
      clearTimeout(timer);
      if (link?.origin === location.origin && link.pathname !== location.pathname &&
        !link.target && !event.ctrlKey && !event.metaKey && !event.shiftKey) prepare(link.pathname);
    }
    document.addEventListener('pointerover', enter);
    document.addEventListener('focusin', enter);
    document.addEventListener('click', click, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerover', enter);
      document.removeEventListener('focusin', enter);
      document.removeEventListener('click', click, true);
    };
  }, []);
}
