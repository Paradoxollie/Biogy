import React, { useState } from 'react';
import { Options, Control, Explain, fr } from './ModelControls';
import { antibodyData, dnaDistribution, communityShare, visitors, chartY, groupsOfLeaves, leafAccuracy } from '../../data/figureMath';

const align = (n, start=34) => start + n * 37;
const height = n => 180 - 3.5*n;
export function MemoryModel() {
  const [time, setTime] = useState(2);
  const a = antibodyData[0][time], b = antibodyData[1][time];
  return <>
    <svg viewBox="0 0 320 224" role="img" aria-label={'Sur ces courbes fictives, la réponse secondaire augmente plus tôt et atteint un niveau plus élevé. Au temps ' + time + ', les valeurs sont ' + a + ' et ' + b + '.'}>
      <g fill="currentColor">
        <text x="34" y="16">Anticorps (unités arbitraires)</text>
        <text x="304" y="220" textAnchor="end">Temps écoulé</text>
        {[0,10,20,30,40].map(n => <g key={n}>
          <text x="26" y={height(n)+4} textAnchor="end">{n}</text>
          <path d={'M34 ' + height(n) + 'H298'} stroke="currentColor" opacity=".22" />
        </g>)}
        {antibodyData[0].map((_,i) => <text key={i} x={align(i)} y="198" textAnchor="middle">{i}</text>)}
      </g>
      <path d="M34 30V180H302" stroke="currentColor" fill="none" />
      {antibodyData.map((series,k) => <g key={k} className={k ? 'text-biogy-700' : 'text-accent-700'}>
        <polyline fill="none" stroke="currentColor" strokeDasharray={k ? undefined : '6 3'} strokeWidth="2.4"
          points={series.map((n,i) => align(i) + ',' + height(n)).join(' ')} />
        {series.map((value,i) => <g key={i} transform={'translate(' + align(i) + ' ' + height(value) + ')'} stroke="currentColor" strokeWidth="1.8">
          {k ? <circle r={i===time ? 5 : 2} className="model-point" /> : <rect x={i===time ? -4 : -2} y={i===time ? -4 : -2} width={i===time ? 8 : 4} height={i===time ? 8 : 4} className="model-point" />}
        </g>)}
      </g>)}
      <path d={'M' + align(time) + ' 30V185'} stroke="currentColor" strokeDasharray="2 2" />
    </svg>
    <div className="model-key">
      <span className="text-accent-700">□ Premier contact · {a}</span>
      <span className="text-biogy-700">○ Nouveau contact · {b}</span>
    </div>
    <Control title="Temps écoulé" value={time} max={7} change={setTime} />
    <Explain title={'Au temps ' + time + ' · écart de ' + (b-a) + ' unités'}
      note="Deux réponses fictives au même antigène. L’origine des temps est recalée sur chaque contact. Ces courbes schématiques ne mesurent pas la protection d’une personne.">
      {time === 0 ? 'Les courbes partent de la même valeur dans cet exemple. Une seule mesure ne suffit pas pour les comparer.'
        : time <= 3 ? 'La réponse secondaire débute plus vite. Les cellules mémoire issues du premier contact peuvent contribuer à cette différence.'
        : 'Dans cet exemple, le maximum de la réponse secondaire atteint 39 unités. Celui de la réponse primaire atteint 19 unités, plus tard.'}
    </Explain>
  </>;
}

const phaseNames = ['Quantité Q', 'Entre Q et 2Q', 'Quantité 2Q'];
const distributionNotes = [
  'On trouve notamment des cellules en G1. Une cellule ayant quitté le cycle peut aussi présenter cette quantité d’ADN.',
  'Les quantités intermédiaires correspondent à la phase S dans ce modèle. Additionne les quatre classes centrales.',
  'Une cellule en G2 et une cellule en début de mitose peuvent toutes deux contenir 2Q d’ADN. Il manque un autre indice pour les distinguer.',
];
export function DistributionModel() {
  const [zone,setZone] = useState(1);
  const counts = [dnaDistribution[0], dnaDistribution.slice(1,-1).reduce((a,b) => a+b,0), dnaDistribution.at(-1)];
  return <>
    <svg viewBox="0 0 320 224" role="img" aria-label="Cent cellules, dont 48 ont une quantité Q d’ADN, 28 une quantité intermédiaire et 24 une quantité 2Q.">
      <g fill="currentColor">
        <text x="34" y="13">Nombre de cellules</text>
        {[0,10,20,30,40,50].map(n => <g key={n}>
          <text x="26" y={178-2.8*n} textAnchor="end">{n}</text>
          <path d={'M34 ' + (174-2.8*n) + 'H308'} stroke="currentColor" opacity=".2" />
        </g>)}
        {dnaDistribution.map((n,i) => {
          const selected = zone === (i===0 ? 0 : i===5 ? 2 : 1);
          return <g key={i} transform={'translate(' + (59 + i*44) + ' 174)'}>
            <rect x="-20" width="40" height={n*2.8} y={-n*2.8} fill="currentColor" opacity={selected ? 1 : .22} className={selected ? 'text-biogy-700' : ''} />
            <text y={-n*2.8-6} textAnchor="middle" fontWeight={selected?650:400}>{n}</text>
          </g>;
        })}
        <g textAnchor="middle">
          <text x="59" y="192">Q</text>
          <text x="169" y="192">Valeurs intermédiaires</text>
          <text x="279" y="192">2Q</text>
          <text x="169" y="218">Quantité d’ADN par cellule</text>
        </g>
      </g>
    </svg>
    <Options title="Quantité d’ADN" labels={phaseNames} index={zone} change={setZone} />
    <Explain title={phaseNames[zone] + ' · ' + counts[zone] + ' cellules sur 100'}
      note="Répartition fictive à un instant donné. Les hauteurs des barres indiquent des effectifs. Elles ne donnent pas directement la durée d’une phase.">
      {distributionNotes[zone]}
    </Explain>
  </>;
}

export function CommunityModel() {
  const [other, setOther] = useState(6);
  const percent = communityShare(other);
  return <>
    <svg viewBox="0 0 320 196" role="img" aria-label={'Quatre arbres de la catégorie A et ' + other + ' arbres de la catégorie B. La part de A est de ' + fr(percent) + ' %.'}>
      {Array.from({ length: 20 }, (_, i) => <g key={i} transform={'translate(' + (34 + (i % 5) * 63) + ' ' + (17 + Math.floor(i/5)*34) + ')'}
        className={i < 4 ? 'text-biogy-700' : 'text-accent-700'}>
        <g className="model-motion" style={{ opacity: i < other+4 ? 1 : 0 }}>
          <path stroke="currentColor" strokeWidth="2.5" d="M0 4V14" />
          {i < 4 ? <circle r="10.5" cy="-2" fill="currentColor" /> :
            <path d="M0 -14L-11 7H11Z" fill="currentColor" />}
          <text x="0" y="3" fill="rgb(var(--card))" fontSize="10" textAnchor="middle">{i<4?'A':'B'}</text>
        </g>
      </g>)}
      <text x="18" y="156" fill="currentColor">A · 4 arbres</text>
      <text x="302" y="156" fill="currentColor" textAnchor="end">B · {other} arbres</text>
      <rect x="18" y="166" width="284" height="22" rx="3" fill="currentColor" className="text-accent-700" />
      <rect x="18" y="166" width={2.84*percent} height="22" rx="3" fill="currentColor" className="text-biogy-700 model-bar" />
    </svg>
    <Control title="Effectif de B" value={other} min={1} max={16} change={setOther} />
    <Explain title={'Part de A · 4 ÷ ' + (4+other) + ' × 100 = ' + fr(percent) + ' %'} note="Chaque pictogramme représente un arbre. La bande du bas montre la composition relative du même ensemble. Les pourcentages sont arrondis si nécessaire.">
      {other === 6 ? 'Quatre arbres sur dix appartiennent à A. Essaie maintenant de doubler la part de A en modifiant seulement le nombre de B.'
        : other === 1 ? 'La part de A a doublé par rapport au groupe initial de dix arbres. Pourtant, il y a toujours quatre arbres de type A.'
        : 'La part de A change parce que le nombre total d’arbres ' + (other > 6 ? 'a augmenté' : 'a diminué') + ' par rapport aux dix arbres de départ.'}
    </Explain>
  </>;
}

export function AxisModel() {
  const [log, setLog] = useState(0);
  const x = i => 56 + 59*i;
  const ticks = log ? [10,100,1000] : [0,250,500,750,1000];
  return <>
    <svg viewBox="0 0 320 214" role="img" aria-label="Nombre d’entrées du musée pour cinq week-ends successifs, 10, 30, 100, 300 puis 1 000.">
      <g fill="currentColor">
        <text x="49" y="13">Entrées au musée</text>
        {ticks.map(n => <g key={n}>
          <text x="41" y={chartY(n,log)+4} textAnchor="end">{fr(n)}</text>
          <path d={'M47 '+chartY(n,log)+'H312'} stroke="currentColor" opacity=".22" />
        </g>)}
        <path d="M47 25V177H312" fill="none" stroke="currentColor" />
        <polyline points={visitors.map((n,i) => x(i) + ',' + chartY(n,log)).join(' ')}
          stroke="currentColor" strokeWidth="2" className="text-biogy-700" fill="none" />
        {visitors.map((n,i) => <g key={n}>
          <circle cx={x(i)} cy={chartY(n,log)} r="4" fill="currentColor" />
          <text x={x(i)} y={chartY(n,log)-10} textAnchor="middle">{fr(n)}</text>
          <text x={x(i)} y="194" textAnchor="middle">{i+1}</text>
        </g>)}
        <text x="310" y="212" textAnchor="end">Week-end</text>
      </g>
    </svg>
    <Options title="Axe vertical" labels={['Linéaire','Logarithmique']} index={log} change={setLog} />
    <Explain title={log ? 'Une graduation correspond à une multiplication par 10' : 'Une graduation correspond à 250 entrées de plus'}
      note="Fréquentation fictive. L’axe logarithmique de ce graphique n’accepte que des valeurs strictement positives.">
      {log ? 'Les points 10, 100 et 1 000 sont régulièrement espacés en hauteur. À chaque fois, le rapport de la valeur haute à la valeur basse vaut 10.'
        : 'De 10 à 100, on ajoute 90 entrées. De 100 à 1 000, on en ajoute 900. Le second écart vertical est dix fois plus grand.'}
    </Explain>
  </>;
}

const leafLabels = ['Ensemble', 'Arrondies', 'Allongées'];
const leaves = ['Arrondie','Allongée'];

export function LeafModel() {
  const [zone, setZone] = useState(0);
  const { correct, total, percent } = leafAccuracy(zone);
  return <>
    <svg viewBox="0 0 310 184" role="img" aria-label="Sur 80 feuilles arrondies, 79 sont bien classées. Sur 20 allongées, 8 sont bien classées.">
      <g fill="currentColor" textAnchor="middle">
        <text x="210" y="15">Classement proposé</text>
        <text x="54" y="44">Référence</text>
        {leaves.map((label,i)=><text key={label} x={160+100*i} y="44">{label}</text>)}
        {groupsOfLeaves.map((row,i) => <g key={i}>
          <g transform={'translate(52 ' + (72+65*i)+') scale('+(i===0?1:.5)+' 1) rotate(25)'}>
            <path d="M0 -16Q26 2 0 13Q-26 2 0 -16" className="text-biogy-700" />
            <path d="M0 14V-10" stroke="rgb(var(--card))" strokeWidth="1.5" />
          </g>
          <text x="53" y={102+65*i}>{leaves[i]}</text>
          {row.map((n,j) => <g key={j} transform={'translate(' + (160+100*j)+' '+(83+65*i)+')'} className={j===i?'text-biogy-700':'text-accent-700'}>
            <rect x="-47" y="-29" width="93" height="58" rx="4" fillOpacity={!zone || zone===i+1 ? .12 : 0} strokeWidth={zone===i+1 ? 2 : 1} strokeOpacity={!zone || zone===i+1 ? 1 : .45} stroke="currentColor" />
            <text fontSize="18" fontWeight="650">{n}</text>
            <text y="18">{i===j?'Juste':'Erreur'}</text>
          </g>)}
        </g>)}
      </g>
    </svg>
    <Options title="Feuilles de référence à inclure" labels={leafLabels} index={zone} change={setZone} />
    <Explain title={correct + ' sur ' + total + ' · ' + fr(percent) + ' % de réponses justes'}
      note="Jeu fictif. La référence se lit en ligne. Les deux cases de la diagonale correspondent aux feuilles bien classées.">
      {zone === 0 ? 'Les 80 feuilles arrondies pèsent quatre fois plus que les 20 feuilles allongées dans le résultat global.'
        : zone === 1 ? 'Une seule feuille arrondie sur 80 a été classée à tort dans l’autre groupe.'
        : 'Sur les 20 feuilles allongées, 12 ont été classées dans l’autre groupe. La majorité des feuilles allongées sont mal reconnues.'}
    </Explain>
  </>;
}
