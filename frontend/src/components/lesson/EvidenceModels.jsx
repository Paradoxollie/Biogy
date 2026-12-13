import React, { useId, useState } from 'react';
import { Options, Explain } from './ModelControls';

function Mosaic({ cells, x, y, width }) {
  const size = width / cells;
  return <g transform={'translate(' + x + ' ' + y + ')'} className="text-biogy-700">
    <rect width={width} height={width} fill="currentColor" fillOpacity=".08" stroke="currentColor" />
    {Array.from({ length: cells - 1 }, (_, index) => {
      const pos = size * (index + 1);
      return <path key={index} d={'M0 ' + pos + 'h' + width + 'M' + pos + ' 0v' + width} fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth=".6" />;
    })}
    {(cells === 5 ? [2] : [6,8]).map(pos =>
      <rect key={pos} x={pos*size} y={size*(cells-1)/2} width={size} height={size} fill="currentColor" />)}
  </g>;
}

export function PixelModel() {
  const [detail, setDetail] = useState(0);
  const cells = detail ? 15 : 5;
  const count = detail ? 'Deux pixels colorés' : 'Un seul pixel coloré';
  return <>
    <svg viewBox="0 0 320 214" role="img" aria-label={count + ' dans chacune des images. L’image de droite est agrandie deux fois.'}>
      <Mosaic cells={cells} x={15} y={66} width={90} />
      <Mosaic cells={cells} x={130} y={21} width={180} />
      <g fill="currentColor" textAnchor="middle">
        <text x="60" y="185">Taille initiale</text>
        <text x="220" y="13">Zoom × 2</text>
      </g>
    </svg>
    <Options title="Définition numérique de l’image de départ" labels={['5 × 5 pixels','15 × 15 pixels']} index={detail} change={setDetail} />
    <Explain title={count + ' · ' + cells + ' × ' + cells + ' pixels'} note="Exemple numérique. Le modèle isole la taille des pixels. En microscopie, la résolution de l’optique limite aussi les détails visibles.">
      {detail ? 'Chaque point occupe une case distincte. Un agrandissement change la taille affichée de ces cases sans révéler un troisième point.'
        : 'Les deux points du motif tombent dans la même case. L’agrandissement seul ne permet pas de retrouver leur nombre.'}
    </Explain>
  </>;
}

export function BaselineModel() {
  const [short, setShort] = useState(0);
  const start = short ? 90 : 0;
  const y = n => 188 - 148 * (n-start) / (100-start);
  return <>
    <svg viewBox="0 0 310 223" role="img" aria-label={'Deux barres pour 92 % et 96 %. La base de l’axe vaut ' + start + ' %.'}>
      <g fill="currentColor">
        <text x="44" y="14">Part des réponses justes (%)</text>
        {Array.from({ length: 6 }, (_, i) => {
          const value = start + i * (100-start)/5;
          return <g key={i}>
            <text x="34" y={y(value)+4} textAnchor="end">{value}</text>
            <path d={'M41 ' + y(value) + 'H295'} stroke="currentColor" opacity=".22" />
          </g>;
        })}
        {[92,96].map((value, i) => <g key={i} transform={'translate(' + (106 + i*121) + ' 0)'} textAnchor="middle">
          <rect x="-32" y={y(value)} width="64" height={188-y(value)} className={(i ? 'text-accent-700' : 'text-biogy-700') + ' model-bar'} />
          <text y={y(value)-7} fontWeight="650">{value} %</text>
          <text y="210">Classe {i ? 'B' : 'A'}</text>
        </g>)}
        <path d="M41 32V188H297" fill="none" stroke="currentColor" />
        {short === 1 && <g><path d="M41 188v17" stroke="currentColor" /><path d="M35 197l12-5m-12 10 12-5" stroke="currentColor" strokeWidth="2" /></g>}
      </g>
    </svg>
    <Options title="Origine de l’axe vertical" labels={['Départ à 0 %','Départ à 90 %']} index={short} change={setShort} />
    <Explain title="96 % − 92 % = 4 points de pourcentage" note="Données fictives. Pour représenter des quantités par la longueur de barres, choisis une base à zéro.">
      {short ? 'Au-dessus de 90 %, les hauteurs visibles valent 2 et 6 points. La seconde barre paraît trois fois plus grande. Vérifie les valeurs inscrites au sommet.'
        : 'Les deux barres partent de zéro. La classe A a 92 réponses justes sur 100 et la classe B en a 96 sur 100.'}
    </Explain>
  </>;
}

const cells = [
  ['M-29 1L119 9 111 62-27 53Z',86,30],
  ['M120 9L285 3 276 59 112 62Z',148,34],
  ['M-10 54L50 57 53 119-5 119Z',20,97],
  ['M51 57L111 63 219 61 213 122 54 119Z',174,86],
  ['M220 61L318 57 321 118 214 122Z',240,91],
  ['M-20 120L137 121 132 180-20 176Z',69,150],
  ['M138 121L280 123 287 193 133 180Z',211,161],
];
const visualSteps = ['Champ simulé','Dessin','Schéma'];
const visualAdvice = [
  'Observe les traits qui séparent les cellules et les taches foncées à l’intérieur. Le champ fictif est décrit comme un épiderme végétal dont les noyaux sont visibles.',
  'Les contours, les positions et les proportions du champ sont conservés. Les traits de légende aboutissent précisément aux éléments identifiés.',
  'Le schéma isole une cellule et simplifie sa forme. Les mentions « paroi » et « noyau » correspondent aux deux éléments retenus pour ce schéma.',
];
export function DrawingModel() {
  const [level,setLevel] = useState(0);
  const id = useId();
  return <>
    <svg viewBox="0 0 320 214" role="img" aria-label={level === 2 ? 'Schéma simplifié d’une cellule végétale, paroi et noyau légendés.' :
      'Champ illustratif de cellules végétales jointives. Plusieurs noyaux sont visibles.'}>
      <defs><clipPath id={id}><rect x="4" y="12" width="207" height="168" rx="4" /></clipPath></defs>
      <g clipPath={'url(#' + id + ')'} key={level} className="figure-fade">
        {level < 2 ? <g transform="translate(-10 2)">
          {cells.map(([d,x,y],i) => <g key={d} className={level ? '' : 'text-biogy-700'}>
            <path d={d} stroke="currentColor" strokeWidth={level ? 1:2.5} fill="currentColor" fillOpacity={level ? 0 : .10 + (i % 3) * .08} />
            <ellipse cx={x} cy={y} rx="10" ry="7.5" stroke="currentColor" strokeWidth={level ? 1 : 2}
              fill="currentColor" fillOpacity={level ? 0 : .36} />
            {!level && <>
              <circle cx={x-2} cy={y} r="2.4" fill="currentColor" opacity=".8" />
              {Array.from({length: 10},(_,k)=><circle key={k} cx={x+Math.sin(k*4+1)*20} cy={y+Math.cos(k+i)*14}
                r={.7+(k%4)*.24} fill="currentColor" opacity=".32" />)}
            </>}
          </g>)}
        </g> : <g className="text-biogy-700">
          <rect x="17" y="43" width="181" height="107" rx="10" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity=".06" />
          <ellipse cx="145" cy="91" rx="18" ry="14" className="text-accent-700" stroke="currentColor" strokeWidth="2.5" fill="currentColor" fillOpacity=".23" />
        </g>}
      </g>
      {level < 2 && <rect x="4" y="12" width="207" height="168" rx="4" stroke="currentColor" fill="none" opacity=".35" />}
      {level ? <g fill="currentColor">
        <path d={level === 1 ? 'M199 63H246M174 88H246' : 'M199 63H246M164 91H246'} stroke="currentColor" fill="none" />
        <text x="251" y="67">Paroi</text><text x="251" y={level===1 ? 92 : 95}>Noyau</text>
      </g> : <g fill="currentColor" textAnchor="middle"><text x="264" y="91">Repère les</text><text x="264" y="109">contours.</text></g>}
      <text x="158" y="205" fill="currentColor" textAnchor="middle">{level === 2 ? 'Une cellule, deux repères' : 'Épiderme végétal · illustration'}</text>
    </svg>
    <Options title="Type de représentation" labels={visualSteps} index={level} change={setLevel} />
    <Explain title={visualSteps[level]} note="Exemple dessiné sans échelle. Dans un véritable compte rendu, ajoute la référence du document et l’échelle fournie avec l’observation.">{visualAdvice[level]}</Explain>
  </>;
}
