import React, { useContext, useEffect, useState } from 'react';
import { ReadingQuestion } from './ModelControls';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { combinations, parentTypes, particleFrame } from '../../data/figureMath';

export function Sequence({ steps, index, select }) {
  const [playing, setPlaying] = useState(false);
  const question = useContext(ReadingQuestion);
  const last = steps.length - 1;
  useEffect(() => {
    if (question) {
      if (playing) setPlaying(false);
      return;
    }
    if (!playing) return;
    const timer = setTimeout(() => {
      if (index + 1 >= last) setPlaying(false);
      select(Math.min(last, index + 1));
    }, 3500);
    return () => clearTimeout(timer);
  }, [index, last, playing, question, select]);
  function go(page) {
    setPlaying(false);
    select(page);
  }
  return <div className="no-print">
    <div className="model-steps" role="group" aria-label="Étapes de la figure">
      {steps.map((step, i) => <button key={step} type="button" aria-pressed={i === index} onClick={() => go(i)}>{step}</button>)}
    </div>
    <div className="model-controls justify-center">
      <button className="model-nav" type="button" aria-label="Étape précédente" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={17} /></button>
      <button className="btn-secondary" type="button" onClick={() => {
        if (index === last) select(0);
        setPlaying(!playing);
      }}>
        {playing ? <><Pause size={15} />Pause</> : index === last ? <><RotateCcw size={15} />Rejouer</> : <><Play size={15} />Animer</>}
      </button>
      <button className="model-nav" type="button" aria-label="Étape suivante" disabled={index === last} onClick={() => go(index + 1)}><ArrowRight size={17} /></button>
    </div>
  </div>;
}

const phases = ['G1', 'G2', 'Métaphase', 'Cellules filles'];
const captions = [
  'Avant la réplication, chaque chromosome possède une chromatide. On appelle Q la quantité d’ADN de cette cellule en G1.',
  'La réplication a eu lieu pendant la phase S. Les deux chromatides sœurs restent associées. La quantité d’ADN a doublé.',
  'En métaphase de mitose, les chromosomes à deux chromatides sont alignés. Leur nombre n’a pas changé depuis G1.',
  'Les chromatides sœurs se sont séparées. Après la division du cytoplasme, chaque cellule fille retrouve la quantité d’ADN initiale.',
];
const leftPositions = [[-29,-28], [25,-24], [-25,31], [30,27]];
function Chromosome({ index, second, phase }) {
  const large = index < 2;
  const length = large ? 17 : 11;
  const double = phase === 1 || phase === 2;
  const [dx, dy] = leftPositions[index];
  const x = phase === 3 ? (second ? 238 : 82) + dx * .82 : phase === 2 ? 103 + 38 * index : 160 + dx;
  const y = phase === 2 ? 84 : 84 + dy * (phase === 3 ? .85 : 1);
  const angle = phase === 2 ? 0 : (index % 2 ? -13 : 17);
  const rotation = (second ? 1 : -1) * (double ? 22 : 0);
  return <g className={'model-motion ' + (index % 2 ? 'text-accent-700' : 'text-biogy-700')}
    style={{ transform: `translate(${x}px,${y}px) rotate(${angle + rotation}deg)`, opacity: second && phase === 0 ? 0 : 1 }}>
    <path d={`M0 ${-length}V${length}`} stroke="currentColor" strokeWidth="5.6" strokeLinecap="round" />
    <circle r="1.7" className="model-point" />
    {index % 2 === 1 && <path d={`M-2 ${length-3}h4`} className="model-stroke" strokeWidth="1.5" />}
  </g>;
}

export function CycleModel() {
  const [phase, setPhase] = useState(0);
  const divided = phase === 3, double = phase === 1 || phase === 2;
  const quantity = double ? '2Q' : 'Q';
  return <>
    <svg viewBox="0 0 320 180" role="img" aria-label={phases[phase] + '. ' + (divided ? 'Deux cellules. ' : 'Une cellule. ') +
      'Chaque cellule a quatre chromosomes à ' + (double ? 'deux chromatides.' : 'une chromatide.')}>
      {[false,true].map(second => <g key={String(second)} className="model-motion text-biogy-700"
        style={{ transform: `translate(${divided ? second ? 238 : 82 : 160}px,84px) scale(${divided ? .8 : 1})`, opacity: second && !divided ? 0 : 1 }}>
        <circle r="78" fill="currentColor" fillOpacity=".06" stroke="currentColor" strokeWidth="1.8" />
        {phase !== 2 && <circle r="63" stroke="currentColor" strokeOpacity=".6" strokeDasharray="4 2" fill="none" />}
      </g>)}
      {phase === 2 && <path d="M92 84H228" stroke="currentColor" opacity=".55" strokeDasharray="4 3" />}
      {[0,1,2,3].map(i => <Chromosome index={i} key={i} phase={phase} />)}
      {[0,1,2,3].map(i => <Chromosome index={i} key={i} phase={phase} second />)}
      <g fill="currentColor" textAnchor="middle">
        <text x={divided ? 82 : 160} y="177">{quantity}</text>
        {divided && <text x="238" y="177">{quantity}</text>}
      </g>
    </svg>
    <Sequence steps={phases} index={phase} select={setPhase} />
    <div className="model-result" role="status">
      <strong>{phases[phase]} · Par cellule, 4 chromosomes, {double ? 8 : 4} chromatides et {quantity} d’ADN</strong>
      <p>{captions[phase]}</p>
    </div>
    <p className="model-note">Modèle de comptage pour une espèce à 2n = 4. Chaque paire réunit deux chromosomes de même longueur. Les bâtonnets sont symboliques. En interphase, l’ADN est décondensé.</p>
  </>;
}

const moments = ['Départ', 'Temps 1', 'Temps 2', 'Temps 3', 'Temps 4'];
export function ExchangeModel() {
  const [step, setStep] = useState(0);
  const { left, right, moves } = particleFrame(step);
  const net = moves.right.length - moves.left.length;
  return <>
    <svg viewBox="0 0 320 182" role="img" aria-label={left.length + ' particules dans A et ' + right.length + ' dans B. Douze particules au total.'}>
      <rect x="10" y="30" width="300" height="135" rx="13" fill="currentColor" fillOpacity=".035" stroke="currentColor" strokeOpacity=".5" />
      <path d="M160 30V165" stroke="currentColor" strokeDasharray="5 6" strokeWidth="2" opacity=".65" />
      <g fill="currentColor" textAnchor="middle">
        <text x="85" y="19">A · {left.length} particules</text>
        <text x="235" y="19">B · {right.length} particules</text>
      </g>
      {Array.from({ length: 12 }, (_, i) => {
        const toRight = right.includes(i);
        const position = (toRight ? right : left).indexOf(i);
        const moved = moves.left.includes(i) || moves.right.includes(i);
        const x = (toRight ? 195 : 45) + (position % 3) * 40;
        const y = 55 + Math.floor(position / 3) * 42;
        return <g key={i} className={'model-motion ' + (moved ? 'text-accent-700' : 'text-biogy-700')}
          style={{ transform: `translate(${x}px,${y}px)` }}>
          <circle r="10" fill="currentColor" />
          {moved && <circle r="14" stroke="currentColor" fill="none" />}
          <text y="3.7" textAnchor="middle" className="model-point" fontSize="10.5" fontWeight="600">{i + 1}</text>
        </g>;
      })}
    </svg>
    <Sequence steps={moments} index={step} select={setStep} />
    <div className="model-result" role="status">
      <strong>{moments[step]} · {left.length} dans A et {right.length} dans B</strong>
      {!step ? <p>Les deux compartiments ont le même volume. Observe le trajet du point 4 au premier changement.</p> :
        <p>De A vers B, {moves.right.length} passages. De B vers A, {moves.left.length} passage{moves.left.length > 1 ? 's' : ''}. {net ?
          'B gagne ' + net + (net === 1 ? ' particule.' : ' particules.') :
          'Le bilan net est nul malgré les passages dans les deux sens.'}</p>}
    </div>
    <p className="model-note">La ligne représente une membrane perméable à ces particules. Un anneau signale un changement de côté. Cette suite d’instantanés illustre un bilan d’échanges. Les positions et les temps sont schématiques.</p>
  </>;
}

export function InheritanceModel() {
  const [first, setFirst] = useState('Aa');
  const [second, setSecond] = useState('Aa');
  const [guess, setGuess] = useState(null);
  const { grid, recessive } = combinations(first, second);
  const probability = recessive * 25;
  return <>
    <div className="no-print my-4 grid grid-cols-2 gap-3">
      {[first, second].map((selection, i) => <label key={i} className="min-w-0 text-sm font-medium">Parent {i + 1}
        <select className="input mt-1 w-full" value={selection} onChange={event => {
          (i ? setSecond : setFirst)(event.target.value);
          setGuess(null);
        }}>
          {parentTypes.map(pair => <option key={pair}>{pair}</option>)}
        </select>
      </label>)}
    </div>
    <table className="model-cross">
      <caption>Combinaisons issues de {first} × {second}</caption>
      <thead><tr>
        <th scope="col" className="text-sm font-medium">Gamètes</th>
        {[...second].map((allele,i) => <th scope="col" key={i}><span className="sr-only">Parent 2, option {i+1}, </span>{allele}</th>)}
      </tr></thead>
      <tbody>{grid.map((cells, i) => <tr key={i}>
        <th scope="row"><span className="sr-only">Parent 1, option {i+1}, </span>{first[i]}</th>
        {cells.map((pair,j) => <td key={j} className={pair === 'aa' ? 'model-aa' : ''}>{pair}</td>)}
      </tr>)}</tbody>
    </table>
    <p className="model-note">Les quatre cases ont le même poids. Pour un parent homozygote, la même possibilité figure deux fois. Une majuscule désigne l’allèle A et une minuscule l’allèle a.</p>
    <p className="mt-4 font-medium">Quelle est la probabilité d’obtenir le génotype aa ?</p>
    <div className="model-steps no-print mt-2" role="group" aria-label="Probabilité de aa">
      {[0,25,50,75,100].map(n => <button key={n} type="button" aria-pressed={guess === n} onClick={() => setGuess(n)}>{n} %</button>)}
    </div>
    <div role="status" className="no-print">
      {guess !== null && <div className="model-result">
        <strong>{guess === probability ? 'C’est exact.' : 'Compte uniquement les cases aa.'}</strong>
        <p>{recessive} {recessive === 1 ? 'case sur 4 correspond' : 'cases sur 4 correspondent'} au génotype aa, soit {probability} %. Le modèle suppose des transmissions indépendantes et équiprobables pour chaque allèle d’un parent hétérozygote.</p>
      </div>}
    </div>
  </>;
}
