import React, { useState } from 'react';

// All calculations use hundredths on the y axis to keep ticks exact.
const decimal = n => (n / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
const xPos = x => 49 + x * 24;
const yPos = hundredths => 185 - hundredths * 3;
const ticks = [0, 1, 2, 3, 4, 5];

export default function LineModel() {
  const [signal, setSignal] = useState(30);
  const x = (signal - 10) / 4;
  const xLabel = x.toLocaleString('fr-FR') + ' mg/L';
  const yLabel = decimal(signal);
  return <figure id="figure-interactive" tabIndex={-1} className="my-7 rounded-frame border border-surface-line bg-white p-4 sm:p-6">
    <figcaption className="text-sm leading-6 text-ink-700">
      <strong className="mb-1 block text-base text-ink-900">Lire une concentration sur la droite</strong>
      Déplace le curseur. Pars de l’indice sur l’axe vertical, rejoins la droite, puis redescends vers la concentration.
    </figcaption>
    <svg viewBox="0 0 312 226" className="mx-auto mt-3 block w-full max-w-[500px] text-ink-800" role="img"
      aria-label={`Droite y = 0,04 x + 0,10. Pour un indice de ${yLabel}, on lit ${xLabel}.`}>
      <g fill="currentColor" fontSize="11">
        <text x="49" y="17">Indice de couleur y</text>
        <text x="289" y="222" textAnchor="end">Concentration x (mg/L)</text>
        {ticks.map(n => <g key={n}>
          <path stroke="currentColor" strokeOpacity=".15" d={`M49 ${yPos(n*10)} h240 M${xPos(n*2)} 35 v150`} />
          <text x="39" y={yPos(n*10)+3.5} textAnchor="end">{decimal(n*10)}</text>
          <text x={xPos(n*2)} y="201" textAnchor="middle">{n*2}</text>
        </g>)}
      </g>
      <path d="M49 30 V185 H295" stroke="currentColor" fill="none" />
      <path d="M49 155 L289 35" stroke="currentColor" strokeWidth="2" className="text-biogy-700" />
      <g stroke="currentColor" className="text-accent-700">
        <path d={`M49 ${yPos(signal)} H${xPos(x)} V185`} fill="none" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx={xPos(x)} cy={yPos(signal)} r="4.3" fill="currentColor" />
      </g>
    </svg>
    <label className="no-print mt-4 flex items-center gap-3 text-sm font-medium">
      <span>Indice</span>
      <input type="range" min="10" max="50" step="1" value={signal} aria-valuetext={yLabel}
        onChange={event => setSignal(Number(event.target.value))} className="h-10 min-w-0 flex-1 accent-biogy-700" />
      <span className="tabular-nums">{yLabel}</span>
    </label>
    <p className="mt-3 text-center leading-7 text-ink-900" aria-live="polite">
      ({yLabel} − 0,10) / 0,04 = <strong>{xLabel}</strong>
    </p>
    <p className="mt-3 text-sm text-ink-600">Modèle fictif pour des concentrations de 0 à 10 mg/L.</p>
  </figure>;
}
