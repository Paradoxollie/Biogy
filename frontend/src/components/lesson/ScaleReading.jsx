import React, { useId, useState } from 'react';
import { Ruler } from 'lucide-react';

export default function ScaleReading() {
  const [zoom, setZoom] = useState(100);
  const [show, setShow] = useState(false);
  const uid = useId();
  const bar = zoom * 0.6;
  const length = bar * 3;
  const left = 160 - length / 2;
  const label = 'Profil de ' + length + ' pixels et barre de ' + bar + ' pixels pour 10 µm.';
  return <figure id="figure-interactive" tabIndex={-1} className="my-7 overflow-hidden rounded-frame border border-surface-line bg-white">
    <figcaption className="px-5 pb-3 pt-5">
      <p className="font-semibold text-ink-900">Quelle longueur mesure le profil ?</p>
      <p className="mt-1 text-sm leading-6 text-ink-700">Change le zoom du document. Compare la longueur du profil avec celle de la barre de 10 µm.</p>
    </figcaption>
    <svg viewBox="0 0 320 158" className="mx-auto block w-full max-w-[500px]" role="img" aria-label={label}>
      <defs>
        <pattern id={uid} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M1 0v6" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
        </pattern>
      </defs>
      <g transform={`translate(160 66) scale(${zoom/100})`} className="text-biogy-700">
        <path d="M-90 0Q-54 -20 0 -20T90 0Q54 20 0 20T-90 0Z" fill={`url(#${uid})`} stroke="currentColor" strokeWidth="1.6" />
        <path d="M-90 0 Q-45 -6 0 0 T90 0" fill="none" stroke="currentColor" strokeWidth="2" />
        <ellipse rx="7" ry="3" fill="currentColor" />
      </g>
      <g className="text-ink-800" stroke="currentColor" fill="none">
        <path d={`M${left} 33 v-9 h${length} v9 M${left} 118 v-6 h${bar} v6`} strokeWidth="1.6" />
        {show && [0,1,2,3].map(n => <path key={n} d={`M${left+n*bar} 32 V106`} strokeDasharray="3 3" />)}
      </g>
      <g fill="currentColor" fontSize="12" textAnchor="middle" className="text-ink-800">
        <text x="160" y="17">{length} px</text>
        <text x={left+bar/2} y="135">10 µm</text>
        <text x={left+bar/2} y="150">{bar} px</text>
        {show && [1,2].map(n => <text key={n} x={left+(n+0.5)*bar} y="135">10 µm</text>)}
      </g>
    </svg>
    <div className="px-5 pb-5 pt-4">
      <label className="no-print flex items-center gap-3 text-sm font-medium">
        <span>Zoom</span>
        <input type="range" min="70" max="150" step="10" value={zoom} aria-valuetext={zoom + ' %'}
          onChange={event => setZoom(Number(event.target.value))} className="h-10 min-w-0 flex-1 accent-biogy-700" />
        <span className="w-14 text-right tabular-nums">{zoom} %</span>
      </label>
      <button type="button" className="btn-secondary no-print mt-2" aria-expanded={show} onClick={() => setShow(!show)}>
        <Ruler size={16} />{show ? 'Masquer le calcul' : 'Vérifier mon calcul'}
      </button>
      {show && <p className="no-print mt-4 leading-7 text-ink-800" aria-live="polite">
        {length} / {bar} × 10 µm = <strong>30 µm</strong>. La barre tient trois fois dans le profil, quel que soit le zoom.
      </p>}
      <p className="mt-3 text-xs leading-5 text-ink-600">Schéma d’entraînement. Les pixels indiqués sont ceux du document simulé.</p>
    </div>
  </figure>;
}
