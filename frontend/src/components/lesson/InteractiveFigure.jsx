import React, { useEffect, useState } from 'react';
import { modelLoaders } from './modelLoaders';
import './figure.css';

const cache = new Map();

// Une figure utilise un seul groupe de modèles, quelle que soit la taille du catalogue.
// Un échec réseau local à ce groupe laisse tout le reste du cours utilisable.
export default function InteractiveFigure({ block, lessonId, assigned, next }) {
  const name = block.model || block.type;
  const [view, setView] = useState(() => cache.get(name));
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (cache.has(name)) {
      setView(cache.get(name));
      return undefined;
    }
    let active = true;
    Promise.all([modelLoaders[name](), import('./FigurePractice')])
      .then(([Model, { default: Practice }]) => {
        const ready = { name, Model, Practice };
        cache.set(name, ready);
        if (active) setView(ready);
      })
      .catch(() => { if (active) setView({ name, error: true }); });
    return () => { active = false; };
  }, [name, retry]);

  if (!view || view.name !== name || view.error) return <div data-figure-loading className="lesson-model">
    {view?.error ? <div role="alert">
      <p>La figure n’a pas pu être chargée.</p>
      <button type="button" className="btn-secondary mt-2" onClick={() => { setView(null); setRetry(n => n + 1); }}>Réessayer</button>
    </div> : <p className="grid min-h-96 place-items-center text-ink-600" role="status">Ouverture de la figure…</p>}
  </div>;
  const { Model, Practice } = view;
  return <Practice lessonId={lessonId} assigned={assigned} next={next}>
    {block.type === 'explore' ? <figure className="lesson-model" id="figure-interactive" tabIndex={-1}>
      <figcaption className="mb-2">
        <strong className="block font-display text-[1.4rem] font-medium leading-tight">{block.title}</strong>
        <span className="mt-2 block text-[.96rem] leading-6 text-ink-700">{block.instruction}</span>
      </figcaption>
      <Model />
    </figure> : <Model />}
  </Practice>;
}
