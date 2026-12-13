import React, { useState } from 'react';
import { filterLight } from '../../data/figureMath';
import { Control, Explain, fr } from './ModelControls';

const fraction = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 4 });
const absorb = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 3 });

export default function FilterModel() {
  const [count, setCount] = useState(2);
  const { transmission, percent, absorbance } = filterLight(count);
  const title = count === 0 ? 'Sans filtre' : count + (count === 1 ? ' filtre' : ' filtres');
  const plates = Array.from({ length: count }, (_, n) => 160 + (n - (count - 1) / 2) * 47);
  const edges = [39, ...plates, 281];
  const cells = Array.from({ length: 16 }, (_, n) => n);
  return <>
    <svg viewBox="0 0 320 201" role="img"
      aria-label={title + '. Le capteur reçoit ' + fr(percent) + ' % de la puissance de référence.'}>
      <g fill="currentColor" textAnchor="middle">
        <text x="32" y="17">Source</text>
        <text x="287" y="17">Capteur</text>
        <text x="160" y="17" fontWeight="600">{title}</text>
      </g>
      <g stroke="currentColor" strokeLinejoin="round" fill="none" strokeWidth="1.6">
        <path d="M7 68H20L36 56V110L20 98H7ZM20 68V98M10 73H15M10 79H15M10 85H15M10 91H15" />
        <path d="M282 55H300L312 65V102L300 112H282ZM300 55V112" />
        <path strokeWidth="4" d="M36 58V108M282 58V108" className="text-accent-700" />
      </g>
      {edges.slice(1).map((end, i) => <g key={i} className="text-accent-600">
        <rect x={edges[i]} y="63" width={end - edges[i]} height="40" fill="currentColor" opacity={0.45 * 0.5 ** i} />
        {[65, 83, 101].map(y => <path key={y} d={`M${edges[i]} ${y}H${end}`} stroke="currentColor"
          strokeWidth="1.5" opacity={0.2 + 0.8 * 0.5 ** i} strokeDasharray={i ? (8-i) + ' ' + (1+2*i) : 'none'} />)}
      </g>)}
      {plates.map((x, i) => <g key={i} transform={`translate(${x} 83)`} className="text-biogy-700">
        <path d="M-10 -38L5 -48L10 -46V37L-5 47L-10 45Z" fill="currentColor" fillOpacity=".24" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
        <path d="M-10 -38L-5 -36L10 -46M-5 -36V47" stroke="currentColor" fill="none" />
        <path d="M-1 -24L7 -32M-1 -16L7 -24" stroke="currentColor" strokeWidth="1.2" />
      </g>)}
      <g fill="currentColor" textAnchor="middle">
        <text x="160" y="151" fontWeight="600">Puissance transmise · {fr(percent)} %</text>
        <text x="160" y="195">{16 * transmission} / 16 de la puissance initiale</text>
      </g>
      {cells.map(n => <rect key={n} x={25 + 17 * n} y="160" rx="1.6" width="14" height="14"
        fill={n < 16 * transmission ? 'currentColor' : 'none'} stroke="currentColor" className="text-biogy-700" />)}
    </svg>
    <Control title="Nombre de filtres" min={0} max={4} value={count} change={setCount} />
    <Explain title={'T = ' + fraction(transmission) + (count ? ' · A ≈ ' : ' · A = ') + absorb(absorbance)}
      note="Modèle idéal à une longueur d’onde. Chaque case représente un seizième de la puissance initiale.">
      {count ? 'Avec ' + title + ', la puissance est divisée par ' + 2 ** count + '. Chaque filtre ajoute environ 0,301 à l’absorbance.' :
        'Toute la lumière de référence atteint le capteur. L’absorbance est nulle.'}
    </Explain>
  </>;
}
