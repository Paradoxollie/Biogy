import React, { useId, useState } from 'react';
import { portion, excretion, thermostat, cellStages } from '../../data/figureMath';
import { Sequence } from './LivingModels';
import { Options, Control, Explain, fr } from './ModelControls';

export function PortionModel() {
  const [grams, setGrams] = useState(50);
  const a = portion(grams);
  const b = 18;
  return <>
    <svg viewBox="0 0 310 204" role="img" aria-label={'Les portions de A et de B apportent respectivement ' + fr(a) + ' et 18 grammes de glucides.'}>
      <g textAnchor="middle" fill="currentColor">
        <text x="77" y="13">Produit A</text><text x="233" y="13">Produit B</text>
        {[[77,a,24,grams], [233,b,36,50]].map(([x, value, per100, weight], i) => <g key={i}>
          <text x={x} y="32">{per100} g pour 100 g</text>
          <g className={i ? 'text-accent-700' : 'text-biogy-700'} stroke="currentColor">
            <path d={'M' + (x-42) + ' 44h84l-4 9 4 82-3 11 3 10h-84l3-10-3-11 4-82Z'} fill="currentColor" fillOpacity=".06" />
            <path d={'M'+ (x-36) + ' 49h72M' + (x-36) + ' 150h72'} strokeDasharray="2 2" />
            <rect x={x-31} y={143 - 2.3 * value} width="62" height={2.3 * value} stroke="none" fill="currentColor" rx="3" />
            <text x={x} y={136 - 2.3 * value} stroke="none" fontWeight="650" fontSize="15">{fr(value)} g</text>
          </g>
          <text x={x} y="176">Portion de {weight} g</text>
        </g>)}
        <text x="155" y="201">Masse de glucides par portion</text>
      </g>
    </svg>
    <Control title="Portion de A" min={25} max={125} step={5} unit="g" value={grams} change={setGrams} />
    <Explain title={a === b ? 'Même masse de glucides dans les deux portions' :
      'La portion de ' + (a > b ? 'A' : 'B') + ' apporte ' + fr(Math.abs(a - b)) + ' g de glucides de plus'}
      note="Exemple fictif. La hauteur colorée représente la masse de glucides, indépendamment de la taille dessinée du sachet.">
      A contient 24 × {grams} ÷ 100 = {fr(a)} g de glucides dans la portion choisie. Pour B, on garde 36 × 50 ÷ 100 = 18 g.
    </Explain>
  </>;
}

const routeSteps = ['Intestin', 'Dans la villosité', 'Trajet', 'Arrivée'];
const routeNotes = [
  [
    'Le glucose traverse l’épithélium de l’intestin grêle. Suis le disque depuis l’entérocyte.',
    'Le glucose absorbé rejoint les capillaires sanguins de la villosité.',
    'Le sang venu de l’intestin arrive au foie par la veine porte hépatique.',
    'Le foie peut capter une partie du glucose. Le sang quitte le foie et rejoint la circulation générale.',
  ],
  [
    'Dans l’entérocyte, des lipides issus d’acides gras à longue chaîne sont incorporés à des chylomicrons.',
    'Les chylomicrons passent dans le vaisseau lymphatique de la villosité, appelé vaisseau chylifère.',
    'La lymphe intestinale conduit ces particules vers le canal thoracique.',
    'La lymphe rejoint le sang veineux près de la base du cou. Les chylomicrons gagnent ainsi la circulation générale avant un premier passage hépatique.',
  ],
];
const routeSpots = [[[66,47],[58,92],[61,147],[155,214]], [[66,47],[117,91],[231,147],[155,214]]];
export function RouteModel() {
  const [route, setRoute] = useState(0);
  const [stage, setStage] = useState(0);
  const [x,y] = routeSpots[route][stage];
  const id = useId();
  return <>
    <Options title="Molécule ou particule à suivre" labels={['Glucose', 'Chylomicron']} index={route} change={choice => { setRoute(choice); setStage(0); }} />
    <svg viewBox="0 0 320 252" role="img" aria-label={(route ? 'Chylomicron' : 'Glucose') + '. ' + routeNotes[route][stage]}>
      <defs><marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0 0L6 3 0 6Z" fill="currentColor" /></marker></defs>
      <path d="M25 113Q40 108 40 85V48C40 4 125 3 139 39Q147 50 146 86Q146 108 157 113" stroke="currentColor" strokeWidth="13" strokeOpacity=".22" fill="none" strokeDasharray="5 1" />
      <path d="M64 46L58 92C58 119 26 118 48 144L60 148Q96 173 151 213"
        className="text-biogy-700" fill="none" stroke="currentColor" strokeWidth={route ? 1.5 : 3.5} markerEnd={'url(#' + id + ')'} />
      <path d="M68 47Q117 48 117 91T230 147Q241 183 161 213"
        className="text-accent-700" fill="none" stroke="currentColor" strokeDasharray="6 3" strokeWidth={!route ? 1.5 : 3.5} markerEnd={'url(#' + id + ')'} />
      <path d="M17 159Q15 135 36 133C77 129 72 141 98 136C90 157 82 160 59 159C43 158 24 177 17 159Z"
        className="text-biogy-700" fill="currentColor" fillOpacity=".14" stroke="currentColor" strokeWidth="1.5" />
      <g fill="currentColor">
        <text x="168" y="20">Villosité</text>
        <text x="168" y="36">intestinale</text>
        <text x="172" y="79">Vaisseau</text>
        <text x="172" y="95">lymphatique</text>
        <text x="0" y="80">Sang</text>
        <text x="56" y="115">Veine porte</text>
        <text x="35" y="181">Foie</text>
        <text x="246" y="139">Canal</text>
        <text x="246" y="155" fontSize="11">thoracique</text>
        <text x="160" y="239" textAnchor="middle">Circulation générale</text>
      </g>
      <g stroke="currentColor" strokeOpacity=".55" fill="none">
        <path d="M157 22H133M162 85H126M17 85H48M52 111H39M240 143H231" />
      </g>
      <g className="model-motion" style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}>
        <circle r="8" fill="currentColor" className="model-stroke" strokeWidth="2" />
        <circle r="2" className="model-point" />
      </g>
    </svg>
    <Sequence steps={routeSteps} index={stage} select={setStage} />
    <Explain title={(route ? 'Chylomicron' : 'Glucose') + ' · ' + routeSteps[stage]}
      note="Les deux traits indiquent des voies de transport. Les positions et les distances sont symboliques.">
      {routeNotes[route][stage]}
    </Explain>
  </>;
}

export function NephronModel() {
  const [back, setBack] = useState(30);
  const [secretion, setSecretion] = useState(5);
  const output = excretion(back, secretion);
  return <>
    <svg viewBox="0 0 320 198" role="img" aria-label={'Sur 40 unités filtrées, ' + back + ' sont réabsorbées. ' + secretion + ' autres sont sécrétées. Il en sort ' + output + '.'}>
      <g fill="currentColor">
        <text x="12" y="13">Sang</text>
        <text x="12" y="189">Liquide dans le néphron</text>
        <text x="314" y="189" textAnchor="end">Urine</text>
        <rect x="11" y="21" width="298" height="23" rx="8" fillOpacity=".16" />
        <path d="M296 26L305 32 296 38Z" />
      </g>
      <g className="text-biogy-700" fill="currentColor">
        <rect x="11" y="141" width="298" height="23" rx="8" opacity=".12" />
        <path d="M296 147L305 153 296 159Z" />
        <text x="251" y="158" textAnchor="end" fontWeight="650">{output}</text>
      </g>
      {[[51,'Filtration',40],[158,'Réabsorption',back],[263,'Sécrétion',secretion]].map(([x,label,n],i) =>
        <g key={label} textAnchor="middle" fill="currentColor">
          <g transform={'translate(' + x + ' 92) scale(1 ' + (i === 1 ? -1 : 1) + ')'} className={i === 1 ? 'text-accent-700' : 'text-biogy-700'}>
            {n > 0 && <>
              <path d="M0 -51V40" stroke="currentColor" strokeWidth={2 + n * .28} />
              <path d="M-11 38H11L0 54Z" />
            </>}
          </g>
          <rect x={x - 49} y="72" width="98" height="40" rx="6" className="model-point" />
          <text x={x} y="87">{label}</text>
          <text x={x} y="106" fontWeight="650">{n}</text>
        </g>)}
    </svg>
    <Control title="Quantité réabsorbée" value={back} max={40} step={5} change={setBack} />
    <Control title="Quantité sécrétée" value={secretion} max={20} step={5} change={setSecretion} />
    <Explain title={'Excrétion · 40 − ' + back + ' + ' + secretion + ' = ' + output + ' unités'}
      note="Bilan simplifié pour un soluté fictif, pendant un même intervalle de temps. La quantité dans le néphron en début et en fin d’intervalle est supposée identique.">
      {output === 40 ? 'Le retour vers le sang et la sécrétion se compensent. La quantité éliminée égale la quantité filtrée.'
        : output > 40 ? 'La quantité éliminée dépasse la quantité filtrée. Le sang a aussi apporté du soluté par sécrétion tubulaire.'
          : 'La quantité éliminée est inférieure à la quantité filtrée. Le retour vers le sang dépasse la sécrétion tubulaire.'}
    </Explain>
  </>;
}

const loopSteps = ['Perturbation','Comparaison','Action','Retour'];
export function FeedbackModel() {
  const [start, setStart] = useState(16);
  const [step, setStep] = useState(0);
  const { temperature, action, offset } = thermostat(start, step);
  const explanation = [
    'Un changement extérieur écarte la température de la pièce de sa valeur de consigne.',
    'Le thermostat compare la valeur du capteur à la consigne. Il détecte un écart de ' + (offset > 0 ? '+' : '') + offset + ' °C.',
    start < 20 ? 'L’appareil chauffe et s’oppose à la baisse de température.' : 'L’appareil refroidit et s’oppose à la hausse de température.',
    'La température mesurée atteint la consigne. Le système cesse de corriger l’écart. Un nouvel écart pourra déclencher une nouvelle réponse.',
  ];
  return <>
    <Options title="Perturbation initiale" labels={['Baisse à 16 °C','Hausse à 24 °C']} index={start < 20 ? 0 : 1}
      change={choice => { setStart(choice ? 24 : 16); setStep(0); }} />
    <svg viewBox="0 0 320 194" role="img" aria-label={'Consigne de 20 °C. Mesure ' + temperature + ' °C. Appareil · ' + action}>
      <g transform="translate(160 110)" stroke="currentColor" fill="none">
        <path d="M-100 0A100 100 0 0 1 100 0" opacity=".17" strokeWidth="9" strokeLinecap="round" />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={i===6 ? 'M0 -111V-94':'M0 -106V-96'} transform={'rotate(' + ((i-6)*15)+')'} />)}
        <g fill="currentColor" textAnchor="middle" stroke="none">
          <text x="-120" y="4">14</text><text x="120" y="4">26</text>
          <text x="0" y="-75" fontWeight="650">20</text>
        </g>
        <g className="model-motion text-biogy-700" fill="currentColor" stroke="currentColor" style={{ transform: 'rotate(' + offset*15 + 'deg)' }}>
          <path d="M-4 0L0 -66 4 0Z" />
          <circle r="8" />
        </g>
      </g>
      {['Capteur', 'Consigne', 'Appareil'].map((label, i) => <g key={label} transform={'translate(' + (55 + i * 105) + ' 160)'} textAnchor="middle">
        <rect x="-47" y="-24" width="94" height="51" rx="8" fill="currentColor" opacity={i === (step % 3) ? .13 : .04} stroke="currentColor" />
        <text fill="currentColor" y="-4">{label}</text>
        <text fill="currentColor" y="16" fontWeight="650">{[temperature + ' °C', '20 °C', action][i]}</text>
      </g>)}
    </svg>
    <Sequence steps={loopSteps} index={step} select={setStep} />
    <Explain title={loopSteps[step]} note="Analogie avec une pièce équipée d’un thermostat. Dans l’organisme, les grandeurs régulées peuvent fluctuer autour d’une plage de référence.">
      {explanation[step]}
    </Explain>
  </>;
}

const meiosisSteps = ['Avant S', 'Après S', 'Méiose I', 'Méiose II'];
const positions = [
  [[160,99]], [[160,99]], [[83,99],[237,99]], [[83,51],[83,151],[237,51],[237,151]],
];
const meioticText = [
  'On suit deux paires de chromosomes homologues. La lettre Q désigne la quantité d’ADN dans la cellule initiale, avant la phase S.',
  'La réplication double la quantité d’ADN. Chaque chromosome possède alors deux chromatides sœurs.',
  'Les homologues se sont séparés. Chaque cellule possède un chromosome de chaque paire, toujours à deux chromatides.',
  'Les chromatides sœurs se sont séparées sans nouvelle réplication. Ici, chacune des quatre cellules reçoit deux chromosomes à une chromatide.',
];

export function MeiosisModel() {
  const [step, setStep] = useState(1);
  const current = cellStages[step];
  const info = current.chromosomes + ' chromosomes à ' + (current.copies === 2 ? 'deux chromatides' : 'une chromatide');
  return <>
    <svg viewBox="0 0 320 202" role="img" aria-label={current.title + '. ' +current.count + ' cellule(s). Par cellule, ' + info + '.'}>
      {positions[step].map(([x,y], i) => <g key={i} className="model-motion text-biogy-700"
        style={{ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + (step <= 1 ? 1 : step === 2 ? .74 : .53) + ')' }}>
        <circle r="88" stroke="currentColor" fill="currentColor" fillOpacity=".06" strokeWidth="2" />
      </g>)}
      {[0,1,2,3].flatMap(index => [0,1].map(copy => {
        const long = index < 2;
        const origin = index % 2;
        const side = long ? origin : 1 - origin;
        const halfLength = long ? 21 : 13;
        const group = step < 2 ? 0 : step === 2 ? side : 2*side + copy;
        const [cx,cy] = positions[step][group];
        const x = step < 2 ? cx + (origin ? 32 : -32) : cx + (long ? -1 : 1)*(step === 2 ? 25 : 16);
        const y = step < 2 ? cy + (long ? -27 : 32) : cy;
        const angle = current.copies === 2 ? (copy ? 20 : -20) : 0;
        return <g key={index + '_' + copy} className={'model-motion ' + (origin ? 'text-accent-700' : 'text-biogy-700')}
          style={{ transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'deg)', opacity: copy && !step ? 0 : 1 }}>
          <path d={'M0 -' + halfLength + 'V' + halfLength} strokeWidth="6.5" stroke="currentColor" strokeLinecap="round" />
          {origin === 1 && <path d={'M-3.3 ' + (halfLength - 5) + 'h6.6'} className="model-stroke" strokeWidth="2.4" />}
          <circle r="1.6" className="model-point" />
        </g>;
      }))}
    </svg>
    <Sequence steps={meiosisSteps} index={step} select={setStep} />
    <Explain title={current.title + ' · ' + info + ' et ' + current.dna + ' d’ADN par cellule'}
      note="Exemple à 2n = 4, sans représentation des échanges de segments. Les homologues ont la même longueur. Une encoche distingue l’une des deux origines parentales. Les bâtonnets servent au comptage, y compris quand l’ADN est décondensé.">
      {meioticText[step]}
    </Explain>
  </>;
}
