import React, { lazy, Suspense, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Minus, Plus, Scan, X } from 'lucide-react';
import RichText from './RichText';

const LegacyDiagram = lazy(() => import('../LegacyChapter').then(module => ({ default: module.LegacyDiagram })));
const zoomLevels = [1, 1.5, 2, 3, 4];

export default function ImageLightbox({ image, onClose }) {
  const titleId = useId();
  const dialog = useRef(null);
  const viewport = useRef(null);
  const picture = useRef(null);
  const center = useRef([.5, .5]);
  const drag = useRef(null);
  const [zoom, setZoom] = useState(0);
  const [failed, setFailed] = useState(false);
  const [dimensions, setDimensions] = useState(null);
  const factor = zoomLevels[zoom];
  const title = image.title || image.alt || 'Illustration agrandie';
  const credit = [image.footer, image.credit, image.license].filter(Boolean).join(' · ');

  useLayoutEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    node.showModal();
    node.querySelector('[data-close]').focus({ preventScroll: true });
    return () => {
      node.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const box = viewport.current;
    const node = picture.current;
    if (!node) return;
    const fit = () => {
      if (!node.naturalWidth || !node.naturalHeight) return;
      const ratio = Math.min(box.offsetWidth / node.naturalWidth, box.offsetHeight / node.naturalHeight);
      setDimensions({ width: Math.floor(ratio * node.naturalWidth), height: Math.floor(ratio * node.naturalHeight) });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    node.addEventListener('load', fit);
    fit();
    return () => {
      node.removeEventListener('load', fit);
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const box = viewport.current;
    box.scrollLeft = center.current[0] * box.scrollWidth - box.clientWidth / 2;
    box.scrollTop = center.current[1] * box.scrollHeight - box.clientHeight / 2;
  }, [zoom, dimensions]);

  function changeZoom(next) {
    const box = viewport.current;
    center.current = [
      (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth,
      (box.scrollTop + box.clientHeight / 2) / box.scrollHeight,
    ];
    setZoom(Math.max(0, Math.min(zoomLevels.length - 1, next)));
  }

  return <dialog ref={dialog} className="lesson-zoom no-print" aria-labelledby={titleId}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    onKeyDown={e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '+' || e.key === '=') changeZoom(zoom + 1);
      if (e.key === '-') changeZoom(zoom - 1);
      if (e.key === '0') changeZoom(0);
    }}>
    <div className="lesson-zoom-sheet">
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Réduire" title="Réduire (−)" disabled={!zoom} onClick={() => changeZoom(zoom - 1)}><Minus size={18} /></button>
          <span role="status" className="w-14 text-center font-mono text-sm">{factor * 100} %</span>
          <button type="button" aria-label="Agrandir" title="Agrandir (+)" disabled={zoom === zoomLevels.length - 1} onClick={() => changeZoom(zoom + 1)}><Plus size={18} /></button>
          <button type="button" aria-label="Ajuster à la fenêtre" title="Ajuster à la fenêtre (0)" disabled={!zoom} onClick={() => changeZoom(0)}><Scan size={18} /></button>
        </div>
        <button type="button" data-close="" onClick={onClose} aria-label="Fermer" title="Fermer (Échap)"><X size={20} /></button>
      </div>
      <div ref={viewport} className="lesson-zoom-view" data-zoomed={zoom > 0} tabIndex={zoom ? 0 : undefined}
        role="region" aria-label={zoom ? 'Illustration agrandie, déplace-toi avec les flèches' : 'Illustration'}
        onPointerDown={e => {
          if (!zoom || e.pointerType !== 'mouse' || e.button !== 0) return;
          const box = e.currentTarget;
          if (e.clientX >= box.getBoundingClientRect().left + box.clientWidth || e.clientY >= box.getBoundingClientRect().top + box.clientHeight) return;
          drag.current = { x: e.clientX + box.scrollLeft, y: e.clientY + box.scrollTop };
          box.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          e.currentTarget.scrollLeft = drag.current.x - e.clientX;
          e.currentTarget.scrollTop = drag.current.y - e.clientY;
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <div className="lesson-zoom-media" style={dimensions
          ? { width: dimensions.width * factor, height: dimensions.height * factor }
          : { width: factor * 100 + '%', height: factor * 100 + '%' }}>
          {image.diagramId || image.diagramSpec ? <Suspense fallback={<p role="status">Ouverture du schéma…</p>}>
            <LegacyDiagram diagramId={image.diagramId} diagramSpec={image.diagramSpec} />
          </Suspense> : failed ? <p className="p-6" role="alert">Image indisponible. {image.alt}</p>
            : <img ref={picture} src={image.src} alt={image.alt || title} draggable="false" onError={() => setFailed(true)} />}
        </div>
      </div>
      <div className="lesson-zoom-caption">
        <p id={titleId} className="font-medium"><RichText text={title} /></p>
        {(credit || image.sourceUrl) && <p className="mt-1 text-sm leading-6 text-ink-600">
          {credit}{' '}{image.sourceUrl && <a className="font-medium text-biogy-800 underline underline-offset-2" href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
            Voir la source <ArrowUpRight size={14} className="inline" /><span className="sr-only"> (nouvel onglet)</span>
          </a>}
        </p>}
      </div>
    </div>
  </dialog>;
}
