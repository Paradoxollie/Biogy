import React from 'react';

export function FibreScale({ scale }) {
  const left = 44;
  const right = left + scale.specimen;
  return <figure className="rounded-frame bg-paper-50 px-2 py-3">
    <svg viewBox="0 0 300 145" role="img" aria-label="Dessin d’une fibre de papier avec une barre d’échelle. Le tableau donne les longueurs des deux segments." className="w-full text-ink-700">
      <text x="15" y="23" fill="currentColor" fontSize="12">Fibre de papier</text>
      <path d={`M${left} 62 Q72 51 98 57 T158 53 T205 56 L${right} 55 Q232 61 203 64 T154 62 T96 65 Q64 64 ${left} 62Z`} fill="rgb(var(--biogy-300))" stroke="rgb(var(--biogy-700))" />
      {[left, right].map(n => <line key={n} x1={n} x2={n} y1="39" y2="83" stroke="currentColor" strokeDasharray="3 3" />)}
      <path d={`M${left} 102v6h${scale.reference}v-6`} fill="none" stroke="currentColor" strokeWidth="2.5" />
      <text x={left + scale.reference / 2} y="128" fill="currentColor" fontSize="13" textAnchor="middle">{scale.referenceLabel}</text>
    </svg>
    <figcaption className="px-2 text-xs text-ink-600">Dessin d’observation à l’échelle.</figcaption>
  </figure>;
}

export function PlotAnswer({ plot, value, disabled, onChange }) {
  const [a = '', b = ''] = value.split('|');
  const coordinates = a !== '' && b !== '';
  const x = n => 40 + 244 * n / plot.xTicks.at(-1);
  const y = n => 154 - 121 * n / plot.yTicks.at(-1);
  return <fieldset disabled={disabled} aria-labelledby="workshop-prompt" className="min-w-0">
    <div className="flex flex-wrap gap-3">
      {[[plot.xLabel, plot.xTicks, a], [plot.yLabel, plot.yTicks, b]].map(([label, ticks, selected], i) => <label key={label} className="flex flex-col gap-1 text-sm font-semibold">
        {label}
        <select value={selected} onChange={event => onChange(i === 0 ? `${event.target.value}|${b}` : `${a}|${event.target.value}`)} className="min-h-11 rounded-frame border border-ink-300 bg-paper-50 px-3 text-ink-900">
          <option value="">Choisir</option>
          {ticks.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>)}
    </div>
    <figure className="mt-4 rounded-frame border border-surface-line bg-paper-50 p-2">
      <svg viewBox="0 0 310 204" role="img" aria-label={coordinates ? `Point placé à l’abscisse ${a} et à l’ordonnée ${b}.` : 'Repère à compléter avec les coordonnées choisies.'} className="mx-auto w-full max-w-[360px] text-ink-700">
        <text x="8" y="17" fontSize="12" fill="currentColor">{plot.yLabel}</text>
        {plot.yTicks.map(tick => <g key={tick}><line x1="40" x2="284" y1={y(tick)} y2={y(tick)} stroke="rgb(var(--ink-200))" /><text x="33" y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor">{tick}</text></g>)}
        {plot.xTicks.map(tick => <g key={tick}><line x1={x(tick)} x2={x(tick)} y1="33" y2="154" stroke="rgb(var(--ink-200))" /><text x={x(tick)} y="171" textAnchor="middle" fontSize="11" fill="currentColor">{tick}</text></g>)}
        <path d="M40 33V154H284" fill="none" stroke="currentColor" />
        {coordinates && <g stroke="rgb(var(--biogy-700))"><path d={`M40 ${y(+b)}H${x(+a)}V154`} strokeDasharray="4 3" fill="none" /><circle cx={x(+a)} cy={y(+b)} r="5" strokeWidth="2" fill="rgb(var(--biogy-100))" /></g>}
        <text x="163" y="193" textAnchor="middle" fontSize="12" fill="currentColor">{plot.xLabel}</text>
      </svg>
    </figure>
  </fieldset>;
}
