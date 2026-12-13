import React, { useState } from 'react';
import { Options, Control, Explain, fr } from './ModelControls';
import { parkExample, parkMap, filesWithMilk, foodLabel, orchard, posters, posterScores } from '../../data/figureMath';

const zones = ['Bordure', 'Intérieur', 'Parc entier'];
export function ParkModel() {
  const [zone,setZone] = useState(0);
  const { mean, n, total } = parkExample(zone);
  return <>
    <svg viewBox="0 0 310 204" role="img" aria-label="Dans le parc, 16 nichoirs se trouvent dans 16 cases intérieures et 20 nichoirs dans 4 cases de bordure.">
      <g fill="currentColor">
        <text x="128" y="15" textAnchor="middle">Intérieur</text>
        <text x="270" y="15" textAnchor="middle">Bordure</text>
        {parkMap.flat().map((count,i) => {
          const edge = i%5 === 4;
          const active = zone === 2 || edge === (zone===0);
          return <g key={i} transform={'translate('+(i%5*58+14)+' '+(Math.floor(i/5)*45+24)+')'} className={edge ? 'text-accent-700' : 'text-biogy-700'}>
            <rect width="54" height="41" rx="4" fillOpacity={active ? .13 : 0} stroke="currentColor" strokeOpacity={active?1:.4} strokeWidth={active?2:1} />
            {Array.from({ length: count }, (_,k) => <g key={k} transform={'translate('+(k%3*15+11)+' '+(Math.floor(k/3)*17+12)+')'}>
              <path d="M-5 5V-2L0-7 5-2V5Z" />
              <circle r="1.7" className="model-point" />
            </g>)}
          </g>;
        })}
      </g>
    </svg>
    <Options title="Partie du parc" labels={zones} index={zone} change={setZone} />
    <Explain title={zones[zone] + ' · ' + total + ' nichoirs dans ' + n + ' cases'}
      note="Plan fictif. Toutes les cases ont la même superficie. Le pictogramme indique la présence d’un nichoir, indépendamment de son occupation.">
      La moyenne vaut {total} ÷ {n} = {fr(mean)} {mean > 1 ? 'nichoirs' : 'nichoir'} par case. {zone === 2
        ? 'L’intérieur occupe quatre fois plus de surface que la bordure. On doit en tenir compte dans la moyenne du parc.'
        : 'Cette valeur décrit la zone sélectionnée. Compare-la à celle du parc entier.'}
    </Explain>
  </>;
}

const labelGroups = ['Recettes avec lait', 'Fiches signalées'];
export function LabelModel() {
  const [choice, setChoice] = useState(0);
  const count = choice ? filesWithMilk[0][0]+filesWithMilk[1][0] : filesWithMilk[0][0]+filesWithMilk[0][1];
  return <>
    <table className="model-matrix">
      <caption>Archives de 30 recettes fictives</caption>
      <thead><tr><th scope="col">Ingrédients</th><th scope="col">Signalée</th><th scope="col">Non signalée</th></tr></thead>
      <tbody>{filesWithMilk.map((row,i) => <tr key={i}>
        <th scope="row">{i===0 ? 'Avec lait' : 'Sans lait'}</th>
        {row.map((n,j) => <td key={j} className={(choice ? j===0 : i===0) ? 'selected' : undefined}>
          {n}{(choice ? j===0 : i===0) && <span className="sr-only"> incluses dans le total</span>}
        </td>)}
      </tr>)}</tbody>
    </table>
    <Options title="Groupe de référence" labels={labelGroups} index={choice} change={setChoice} />
    <Explain title={'8 sur ' + count + ' · ' + fr(800 / count) + ' %'}
      note="Travail documentaire sur un index d’archives. Les résultats décrivent les mots-clés du fichier. Ils ne renseignent pas sur la sécurité d’un aliment.">
      {choice ? 'Parmi les douze recettes que la recherche signale, huit mentionnent effectivement le lait dans leurs ingrédients. Il faut prendre toute la première colonne de résultats.'
        : 'Sur les dix recettes de la première ligne, huit sont retrouvées par la recherche. Les deux autres sont absentes des résultats.'}
    </Explain>
  </>;
}

export function MassModel() {
  const [water,setWater] = useState(80);
  const data = foodLabel(water);
  const segments = [['Fibres',6,'text-biogy-700'],['Autres solides',14,'text-accent-700'],['Eau',water,'text-ink-500']];
  let x = 14;
  return <>
    <svg viewBox="0 0 320 178" role="img" aria-label={'Composition fictive, 6 grammes de fibres, 14 grammes d’autres solides et ' + water + ' grammes d’eau.'}>
      <g fill="currentColor">
        <text x="14" y="17">Masse totale · {data.grams} g</text>
        {segments.map(([label, amount, color],i) => {
          const width = amount*2.85;
          const start = x;
          x += width;
          return <g key={label}>
            <g className={color}>
              <rect x={start} y="30" width={width} height="35" className="model-bar" />
              <rect x="14" y={91+i*29} width="12" height="12" rx="2" />
            </g>
            <text x="36" y={102+i*29}>{label}</text>
            <text x="302" y={102+i*29} textAnchor="end" fontWeight="650">{amount} g</text>
          </g>;
        })}
        <path d="M14 69v6h57v-6" fill="none" stroke="currentColor" />
        <text x="80" y="79">20 g de matière sèche</text>
      </g>
    </svg>
    <Control title="Masse d’eau" value={water} min={10} max={80} step={5} unit="g" change={setWater} />
    <Explain title={'Fibres · ' + fr(data.asSold) + ' % du total, ' + data.dry + ' % de la matière sèche'}
      note="Modèle mathématique d’une portion. Toutes les masses sont données en grammes et les pourcentages sont arrondis si nécessaire.">
      Sur le produit entier, on calcule 6 ÷ {data.grams} × 100. Sur la seule matière sèche, on calcule 6 ÷ 20 × 100. La masse de fibres reste de 6 g.
    </Explain>
  </>;
}

const canopies = {
  A: 'M0 -19C-20 -17 -21 10 0 11C21 10 20 -17 0 -19',
  B: 'M0 -20L-13 9H13Z',
  C: 'M0 -20C-10 -25 -19 -4 -16 3C-12 15 13 14 16 3C19 -4 10 -25 0 -20',
  D: 'M-14 -14Q0 -18 14 -14L13 7Q0 14 -13 7Z',
};
export function OrchardModel() {
  const [count, setCount] = useState(8);
  const number = new Set(orchard.slice(0,count)).size;
  return <>
    <svg viewBox="0 0 320 178" role="img" aria-label={count + ' arbres et ' + number + ' variétés représentées parmi A, B, C et D.'}>
      {orchard.map((code,i) => <g key={i} className={['B','D'].includes(code) ? 'text-accent-700' : 'text-biogy-700'}
        transform={'translate('+(40+80*(i%4))+' '+(28+58*Math.floor(i/4))+')'}>
        <path d="M-26 20H26" stroke="currentColor" strokeDasharray={i<count?undefined:'3 3'} strokeWidth="1.5" />
        <g className="model-motion" style={{ opacity: i<count?1:0 }}>
          <path d="M0 -1V20" stroke="currentColor" strokeWidth="3" />
          <path d={canopies[code]} fill="currentColor" stroke="currentColor" strokeWidth="2" />
          <text y=".5" fontSize="12" fontWeight="650" fill="rgb(var(--card))" textAnchor="middle">{code}</text>
        </g>
      </g>)}
    </svg>
    <Control title="Arbres représentés" min={1} max={orchard.length} value={count} change={setCount} />
    <Explain title={count + (count > 1 ? ' arbres' : ' arbre') + ' · ' + number + (number > 1 ? ' variétés' : ' variété') + ' sur 4'}
      note="Verger fictif. La forme du pictogramme et sa lettre indiquent une variété. Le nombre de variétés ne décrit pas à lui seul toute la diversité génétique.">
      {count<=6 ? 'Tous les arbres visibles ici appartiennent à A. Augmenter leur nombre ne change pas le nombre de variétés.'
        : count===12 ? 'Le douzième arbre est l’unique représentant de D. Son retrait ferait perdre une variété dans cette collection.'
          : 'Chaque lettre différente compte une seule fois. La variété A est représentée six fois et la variété D n’est pas encore présente.'}
    </Explain>
  </>;
}

export function PosterModel() {
  const [minimum, setMinimum] = useState(16);
  const [time, setTime] = useState(40);
  const matches = posters(minimum, time);
  const names = ['A','B','C'].filter((label,i)=>matches[i]);
  return <>
    <table className="model-matrix posters">
      <caption>Trois affiches testées sur des données fictives</caption>
      <thead><tr><th scope="col">Affiche</th><th scope="col">Score<span className="sr-only"> de réponses justes</span></th><th scope="col">Temps médian</th><th scope="col">Deux critères remplis</th></tr></thead>
      <tbody>{posterScores.map(([correct,seconds],i) =>
        <tr key={i} className={matches[i] ? 'selected' : undefined}>
          <th scope="row">{'ABC'[i]}</th><td>{correct}/20</td><td>{seconds} s</td><td>{matches[i] ? 'Oui' : 'Non'}</td>
        </tr>)}</tbody>
    </table>
    <Control title="Score minimal sur 20" value={minimum} min={14} max={18} change={setMinimum} />
    <Control title="Temps médian maximal" value={time} min={25} max={50} unit="s" change={setTime} />
    <Explain title={!names.length ? 'Aucune affiche retenue' : (names.length===1 ? 'Affiche retenue · ' : 'Affiches retenues · ') + names.join(', ')}
      note="Les deux seuils peuvent varier pour étudier la règle. Dans un projet, on les justifie avant de comparer les résultats.">
      La règle demande au moins {minimum} bonnes réponses sur 20 et un temps médian de {time} secondes au plus. {names.length > 1
        ? 'Plusieurs affiches conviennent. Il faudrait une règle supplémentaire pour les départager.'
        : 'Il suffit de manquer un seul critère pour être écarté.'}
    </Explain>
  </>;
}
