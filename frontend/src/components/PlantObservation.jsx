import React, { useState } from 'react';
import onionEpidermis from '../assets/courses/open/epiderme-oignon-hunter.webp';

const source = 'https://commons.wikimedia.org/wiki/File:Cells_from_a_red_onion_epidermal_peel.tif';
const estimates = [10, 100, 1000];

export default function PlantObservation() {
  const [markers, setMarkers] = useState(true);
  const [estimate, setEstimate] = useState(null);
  return (
    <section aria-labelledby="titre-observation-oignon" className="card mt-8 min-w-0 p-4 sm:p-6">
      <p className="eyebrow">Observation complémentaire · Micrographie authentique</p>
      <h2 id="titre-observation-oignon" className="mt-2 font-display text-3xl leading-tight text-ink-900">Mesurer une cellule d’oignon rouge</h2>
      <p className="mt-2 max-w-prose text-sm leading-6 text-ink-700">Observe l’épiderme du bulbe au microscope optique. Les parois claires délimitent les cellules pigmentées. La barre noire et blanche, en bas à droite, représente 200 µm sur toute sa longueur.</p>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <figure className="min-w-0">
          <div className="relative overflow-hidden rounded-frame">
            <img src={onionEpidermis} width="960" height="671" loading="lazy"
              alt="Cellules de l’épiderme d’un bulbe d’oignon rouge. Des parois claires délimitent des cellules roses allongées et jointives. En bas à droite, cinq segments alternés forment la barre de 200 micromètres."
              className="block h-auto w-full" />
            {markers && <svg viewBox="0 0 960 671" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <g fill="none" strokeLinecap="round">
                <path d="M408 295 H573 M408 285 V305 M573 285 V305" stroke="white" strokeWidth="7" />
                <path d="M408 295 H573" stroke="#173644" strokeWidth="3" strokeDasharray="9 6" />
                <path d="M408 285 V305 M573 285 V305" stroke="#173644" strokeWidth="3" />
              </g>
              <g fill="#173644" stroke="white" strokeWidth="5" paintOrder="stroke" fontFamily="Arial, sans-serif" fontSize="31" fontWeight="bold" textAnchor="middle">
                <text x="408" y="278">A</text><text x="573" y="278">B</text>
              </g>
            </svg>}
          </div>
          <label className="mt-1 flex min-h-10 items-center gap-2 text-sm font-semibold text-ink-800">
            <input type="checkbox" checked={markers} onChange={event => setMarkers(event.target.checked)} className="h-4 w-4 accent-biogy-700" />
            Afficher le repère A–B
          </label>
          <figcaption className="text-xs leading-5 text-ink-600">
            Adrian J. Hunter, 2014. <a className="underline" href={source} target="_blank" rel="noopener noreferrer">Photographie originale sur Wikimedia Commons</a>
            {' · '}<a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>. Aperçu converti en WebP, champ entier. A–B est une annotation pédagogique superposée.
          </figcaption>
        </figure>
        <div className="rounded-frame border border-surface-line bg-paper-50 p-4 sm:p-5">
          <h3 className="font-display text-xl text-ink-900">Quelle distance sépare A et B ?</h3>
          <p className="mt-2 text-sm leading-6 text-ink-700">Compare la distance entre les deux parois au niveau du segment pointillé avec la barre entière. Choisis l’estimation la plus proche.</p>
          <div role="group" aria-label="Estimation de la distance A–B" className="mt-3 flex flex-wrap gap-2">
            {estimates.map(value => (
              <button key={value} type="button" aria-pressed={estimate === value} onClick={() => setEstimate(value)}
                className={estimate === value ? 'btn-primary min-h-11' : 'btn-secondary min-h-11'}>
                {value.toLocaleString('fr-FR')} µm
              </button>
            ))}
          </div>
          <details className="mt-2 text-sm leading-6 text-ink-700">
            <summary className="cursor-pointer py-2 font-semibold">Lire les mesures en pixels</summary>
            <p>Dans le fichier affiché, A–B mesure environ 165 pixels et la barre d’échelle 343 pixels.</p>
          </details>
          <div role="status" aria-live="polite">
            {estimate !== null && <div className="mt-3 rounded-frame border-l-[3px] border-biogy-600 bg-biogy-50 px-3 py-2 text-sm leading-6 text-ink-900">
              <p className="font-semibold">{estimate === 100 ? 'Bonne estimation.' : 'Observe à nouveau les deux longueurs.'}</p>
              <p>{estimate === 100 ? 'A–B mesure un peu moins de la moitié de la barre. Le calcul donne (165 ÷ 343) × 200 µm ≈ 96 µm, soit environ 100 µm. Cette distance décrit la cellule à la hauteur du repère.' : 'La barre entière vaut 200 µm. Le segment A–B occupe presque la moitié de cette longueur. Tu peux modifier ton choix.'}</p>
            </div>}
          </div>
        </div>
      </div>
    </section>
  );
}
