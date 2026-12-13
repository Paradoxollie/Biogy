import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { curve, intervalSlope, compareInterval, tolerance, carbonBalance, dataMean, suppliedValues } from '../../data/figureMath';

const fr = n => n.toLocaleString('fr-FR');
const length = n => (n / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2 });
const tick = [0, 1, 2, 3, 4];

export function SlopeModel() {
  const [index, setIndex] = useState(1);
  const x = i => 36 + 42 * i;
  const y = n => 188 - 9 * n;
  const { start, end, delta, slope } = intervalSlope(index);
  const description = delta === 0 ? 'La hauteur reste stable.' : delta > 0 ? 'La hauteur augmente.' : 'La hauteur diminue.';
  return <>
    <svg viewBox="0 0 310 235" role="img" aria-label="Hauteur d’eau en centimètres relevée toutes les deux minutes. Les valeurs sont disponibles sous le graphique.">
      <g fill="currentColor">
        <text x="36" y="16">Hauteur d’eau (cm)</text>
        <text x="288" y="229" textAnchor="end">Temps (min)</text>
        {tick.map(i => <g key={i}>
          <path stroke="currentColor" opacity=".18" d={`M36 ${y(i*4)}h252`} />
          <text x="28" y={y(4*i)+4} textAnchor="end">{4*i}</text>
        </g>)}
        {curve.map((_, i) => <g key={i}>
          <path stroke="currentColor" opacity=".16" d={`M${x(i)} 36V188`} />
          <text x={x(i)} y="205" textAnchor="middle">{2*i}</text>
        </g>)}
      </g>
      <path d="M36 32V188H297" fill="none" stroke="currentColor" />
      <path d={`M${x(index)} 28h42V188h-42Z`} fill="currentColor" opacity=".11" className="text-accent-700" />
      <polyline points={curve.map((n, i) => x(i) + ',' + y(n)).join(' ')} className="text-biogy-700" stroke="currentColor" strokeWidth="2.4" fill="none" />
      {curve.map((n, i) => <circle key={i} cx={x(i)} cy={y(n)} r="3" className="text-biogy-700" fill="currentColor" />)}
      <g className="text-accent-700" stroke="currentColor" fill="none">
        <path strokeDasharray="3 2" d={`M${x(index)} ${y(curve[index])}h42V${y(curve[index+1])}`} />
        <path strokeWidth="4" strokeLinecap="round" d={`M${x(index)} ${y(curve[index])}l42 ${-9*delta}`} />
        {[index, index + 1].map(i => <circle key={i} cx={x(i)} cy={y(curve[i])} r="5" strokeWidth="2" className="model-point" />)}
      </g>
    </svg>
    <div className="model-controls no-print">
      <button type="button" className="model-nav" aria-label="Intervalle précédent" disabled={!index} onClick={() => setIndex(index - 1)}><ArrowLeft size={18} /></button>
      <input type="range" min="0" max={curve.length - 2} step="1" value={index} aria-label="Intervalle de temps"
        aria-valuetext={`De ${start} à ${end} minutes`} onChange={event => setIndex(Number(event.target.value))} />
      <button type="button" className="model-nav" aria-label="Intervalle suivant" disabled={index === curve.length - 2} onClick={() => setIndex(index + 1)}><ArrowRight size={18} /></button>
    </div>
    <div className="model-result" role="status">
      <strong>De {start} à {end} min · {description}</strong>
      <p>La pente vaut ({curve[index + 1]} − {curve[index]}) / ({end} − {start}) = <b>{fr(slope)} cm/min</b>.</p>
      {delta < 0 && <p>Le signe négatif décrit ici le sens de variation. La hauteur reste positive.</p>}
    </div>
    <p className="model-note">Données simulées. À partir de 0 min, on relève toutes les 2 min les hauteurs suivantes en cm, dans l’ordre du temps.</p>
    <p className="mt-1 text-center text-sm font-medium">{curve.join(' · ')}</p>
  </>;
}

export function IntervalModel() {
  const [center, setCenter] = useState(2010);
  const [spread, setSpread] = useState(8);
  const { left, right, inside, outside } = compareInterval(center, spread);
  const x = n => 160 + (n - 2000) * 3.25;
  return <>
    <svg viewBox="0 0 320 158" role="img" aria-label={`Plage acceptée de 19,80 à 20,20 mm. Intervalle de mesure de ${length(left)} à ${length(right)} mm.`}>
      <text x="160" y="15" textAnchor="middle" fill="currentColor">Plage de spécification (mm)</text>
      <rect x={x(tolerance.min)} y="24" width={x(tolerance.max)-x(tolerance.min)} height="92" className="text-biogy-600" fill="currentColor" opacity=".13" />
      {[tolerance.min,tolerance.max].map(n => <path key={n} d={`M${x(n)} 25v91`} stroke="currentColor" strokeDasharray="3 3" className="text-biogy-700" />)}
      <g stroke="currentColor" strokeWidth="2" className="text-biogy-700">
        <path d={`M${x(tolerance.min)} 28H${x(tolerance.max)}`} />
        {[tolerance.min,tolerance.max].map(n => <circle key={n} cx={x(n)} cy="28" r="2.5" />)}
      </g>
      <g fill="currentColor">
        <path d="M30 116H290" stroke="currentColor" />
        {tick.map(i => <g key={i}>
          <path d={`M${x(1960+i*20)} 116v6`} stroke="currentColor" />
          <text textAnchor="middle" x={x(1960+i*20)} y="138">{length(1960 + i*20)}</text>
        </g>)}
      </g>
      <g className="text-accent-700" stroke="currentColor" strokeWidth="2.2">
        <path d={`M${x(left)} 81H${x(right)} M${x(left)} 74v14 M${x(right)} 74v14`} />
        <circle cx={x(center)} cy="81" r="4" fill="currentColor" />
        <text x={x(center)} y="62" textAnchor="middle" stroke="none" fill="currentColor">{length(center)}</text>
      </g>
    </svg>
    <label className="model-controls no-print">Valeur
      <input type="range" min="1975" max="2025" value={center} aria-valuetext={length(center) + ' mm'} onChange={e => setCenter(Number(e.target.value))} />
      <span>{length(center)} mm</span>
    </label>
    <label className="model-controls no-print">Incertitude U
      <input type="range" min="2" max="15" value={spread} aria-valuetext={length(spread) + ' mm'} onChange={e => setSpread(Number(e.target.value))} />
      <span>{length(spread)} mm</span>
    </label>
    <div className="model-result" role="status">
      <strong>({length(center)} ± {length(spread)}) mm</strong>
      <p>De {length(left)} à {length(right)} mm. {inside ? 'L’intervalle entier est dans la plage, bornes incluses. La règle est satisfaite.' :
        outside ? 'L’intervalle est entièrement à l’extérieur de la plage. La règle n’est pas satisfaite.' :
          'L’intervalle recoupe une limite. Cette règle ne permet pas de confirmer la conformité.'}</p>
    </div>
    <p className="model-note">La plage reste fixe. La longueur du segment de mesure vaut 2 × U. Le point au centre est la valeur mesurée.</p>
  </>;
}

export function CarbonModel() {
  const [harvest, setHarvest] = useState(1000);
  const delta = carbonBalance(harvest);
  return <>
    <dl className="model-flows">
      {[['Photosynthèse', 9400], ['Respiration', 6800], ['Récolte', harvest]].map(([label, amount], i) => <div key={label}>
        <dt>{label}</dt>
        <dd><span aria-hidden="true"><i style={{ width: amount / 94 + '%' }} /></span><b>{i ? '−' : '+'}{fr(amount)}</b></dd>
      </div>)}
    </dl>
    <label className="model-controls no-print">Récolte
      <input type="range" min="0" max="3500" value={harvest} step="100" onChange={e => setHarvest(Number(e.target.value))}
        aria-valuetext={fr(harvest) + ' kg de carbone par hectare et par an'} />
      <span>{fr(harvest)} kg</span>
    </label>
    <div className="model-result" role="status">
      <strong>{delta === 0 ? 'Le stock reste stable.' : delta > 0 ? 'Le stock augmente.' : 'Le stock diminue.'}</strong>
      <p>9 400 − 6 800 − {fr(harvest)} = <b>{fr(delta)} kg de carbone</b> sur un hectare en un an.</p>
    </div>
    <p className="model-note">Bilan fictif d’une prairie sur un hectare et une année. Seuls ces trois échanges sont pris en compte. Les deux premiers restent constants dans ce modèle.</p>
  </>;
}

export function GapModel() {
  const [zero, setZero] = useState(false);
  const { count, total, mean } = dataMean(zero);
  const points = suppliedValues.map(n => n === null && zero ? 0 : n);
  const x = i => 46 + i * 78;
  const y = n => 170 - n * 6.2;
  return <>
    <svg viewBox="0 0 320 205" role="img" aria-label={'Quatre relevés successifs en degrés Celsius. ' + points.map(n => n === null ? 'Valeur absente' : n).join(', ')}>
      <g fill="currentColor">
        <text x="46" y="16">Température (°C)</text>
        {tick.map(i => <g key={i}>
          <path stroke="currentColor" opacity=".19" d={`M46 ${y(i*5)}H280`} />
          <text x="35" y={y(i*5)+4} textAnchor="end">{i*5}</text>
        </g>)}
        <path stroke="currentColor" fill="none" d="M46 35V170H290" />
        {points.map((n,i) => <g key={i}>
          <text x={x(i)} y="191" textAnchor="middle">n° {i + 1}</text>
          {n !== null && <g className={i === 2 ? 'text-accent-700' : 'text-biogy-700'}>
            <circle cx={x(i)} cy={y(n)} r="4" />
            <text x={x(i)} y={y(n)-9} textAnchor="middle">{n}</text>
          </g>}
        </g>)}
        {points[2] === null && <text x={x(2)} y="112" textAnchor="middle" className="text-accent-800">Absente</text>}
      </g>
      <path d={`M46 ${y(points[0])}L124 ${y(points[1])}`} stroke="currentColor" strokeWidth="1.8" className="text-biogy-700" />
      {zero && <path d={`M124 ${y(points[1])}L202 170L280 ${y(points[3])}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="4 2" className="text-accent-700" />}
    </svg>
    <div className="no-print flex flex-wrap gap-2" role="group" aria-label="Traitement du relevé absent">
      <button type="button" className={zero ? 'btn-secondary' : 'btn-primary'} aria-pressed={!zero} onClick={() => setZero(false)}>Laisser la case vide</button>
      <button type="button" className={!zero ? 'btn-secondary' : 'btn-primary'} aria-pressed={zero} onClick={() => setZero(true)}>Remplacer par zéro</button>
    </div>
    <div className="model-result" role="status"><strong>{total} / {count} = {fr(mean)} °C</strong>
      <p>{zero ? 'Le zéro ajouté crée une chute fictive et abaisse la moyenne. Il représente une mesure qui n’a jamais eu lieu.' :
        'La moyenne utilise les trois températures disponibles. Le graphique laisse visible l’absence du troisième relevé.'}</p>
    </div>
  </>;
}
