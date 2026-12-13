import React from 'react';

// Vignettes de marge, sans données quantitatives. Les mesures et leurs unités
// sont réservées aux figures et documents légendés de la leçon.
const repeats = (n, render) => Array.from({ length: n }, (_, i) => <g key={i}>{render(i)}</g>);
const translate = (x, y) => `translate(${x} ${y})`;

function Plot({ type }) {
  const traces = {
    s1: ['M23 90 C70 90 61 19 101 19 S130 65 183 65', 'M23 90 C63 90 65 51 98 51 S133 65 183 65'],
    s2: ['M22 105 C37 105 45 74 61 76 S71 105 97 105 C114 105 113 20 135 20 S147 84 186 84'],
    t2: ['M22 110 C91 110 75 29 141 29 H188'],
    t8: ['M22 98 L183 18'],
    l4: ['M22 100 L42 84 L70 88 L160 43 L182 32'],
  };
  return <>
    <path d="M22 13V117H194 M18 17l4-5 4 5m163 96 5 4-5 4" />
    {repeats(4, i => <path d={`M18 ${29+22*i}h4 M${50+i*40} 117v4`} />)}
    {traces[type].map((d,i) => <path key={d} d={d} className={i ? 'sketch-warm' : 'sketch-trace'} strokeWidth="2.4" strokeDasharray={i ? '4 5' : undefined} />)}
    {type === 's1' && <path d="M98 22v24m-4-4 4 4 4-4" strokeDasharray="2 3" />}
    {type === 's2' && <path d="M23 113v-6 M97 113v-6 M135 28v80" className="sketch-warm" strokeDasharray="2 4" />}
    {type === 't8' && <g className="sketch-warm">
      <path d="M22 53H113V117" strokeDasharray="3 4" />
      {repeats(6, i => <circle cx={29+i*29} cy={95-i*14.5} r="3" fill="currentColor"/>)}
    </g>}
    {type === 'l4' && [[22,100],[42,84],[70,88],[160,43],[182,32]].map(([x,y]) =>
      <g key={x}><path d={`M${x} ${y}V117`} strokeDasharray="2 3" /><circle className="sketch-warm" cx={x} cy={y} r="3.5" fill="currentColor"/></g>)}
  </>;
}

function Rosette({ x, y, angle, scale }) {
  return <g transform={translate(x,y) + ` rotate(${angle}) scale(${scale} 1)`}>
    <circle r="42" /><circle r="37" /><circle r="14" /><circle r="6" className="sketch-warm"/>
    {repeats(24, i => <g transform={'rotate(' + i*15 + ')'}>
      <path d="M0 17V34" strokeDasharray="1 3" strokeWidth="2.4" />
      <path d="M0 38v3"/>
    </g>)}
  </g>;
}

function Plant() {
  return <>
    <path d="M98 122Q103 70 141 18M106 91Q78 77 63 48" strokeWidth="2.4" />
    <path d="M116 66C91 13 147 16 172 6C171 60 136 59 116 66ZM103 89C93 28 57 42 23 25C27 61 43 90 103 89Z" />
    <path d="M116 66Q144 39 166 13M104 90Q70 63 28 31M103 106Q136 67 183 84Q157 119 103 106ZM105 106L175 87" />
    <g className="sketch-warm">
      <path d="M125 54L129 29M134 46L152 42M146 33L148 18M85 76L57 76M76 67L71 51M55 55L39 55M122 101L146 87M139 98L153 103" />
    </g>
  </>;
}

function Motif({ type }) {
  switch (type) {
    case 'c8b': return <>
      <path d="M22 76L65 32L120 76L76 122Z" fill="currentColor" fillOpacity=".08" />
      <path d="M65 32L104 15L162 57L120 76M76 122L119 105L162 57" />
      <path d="M11 45L109 64L198 29M109 64L198 50M109 64L198 73" className="sketch-warm" />
      <path d="M109 64L191 98M109 64L174 118" />
      {repeats(4, i => <path d={`M${71+i*6} ${40+i*5}l19 -8`} opacity=".55" />)}
    </>;
    case 's1': case 's2': case 't2': case 't8': case 'l4': return <Plot type={type} />;
    case 's3': return <g transform="translate(11 106) rotate(-23)">
      {repeats(31, i => {
        const height = 28*Math.cos(i * Math.PI / 10);
        return <path className={i%3 ? '' : 'sketch-warm'} d={`M${i*6.6} ${-height}v${2*height}`} opacity=".72"/>;
      })}
      <path d="M0-28C33-28 33 28 66 28S99-28 132-28S165 28 198 28" strokeWidth="3" />
      <path d="M0 28C33 28 33-28 66-28S99 28 132 28S165-28 198-28" strokeWidth="3" className="sketch-warm"/>
    </g>;
    case 's4': return <>
      <circle cx="92" cy="68" r="51"/><circle cx="92" cy="68" r="24"/>
      <path className="sketch-warm" strokeWidth="3" d="M92 44V17A51 51 0 0 1 122 109L106 87A24 24 0 0 0 92 44Z" />
      <path d="M68 68H41 M80 89L66 112 M130 54L160 32H192 M125 86L156 102H189" />
      {repeats(13, i => <path transform={'translate(92 68) rotate('+i*10+')'} d="M-29 0h-18" opacity=".55" />)}
    </>;
    case 't1': case 't3': return <>
      <Rosette x={64} y={57} angle={0} scale={1} />
      <Rosette x={143} y={80} angle={38} scale={.52} />
      {type === 't1' && <path d="M18 111V119H75V111 M26 114v5m8-5v5m8-5v5m8-5v5m8-5v5m8-5v5" />}
    </>;
    case 't4': return <g transform="translate(23 24)">
      {repeats(5, i => <path d={`M0 ${22*i}H160`}/>)}
      {repeats(6, i => <path d={`M${32*i} 0v88`}/>)}
      {repeats(20, i => <circle className={i%3 === 0 ? 'sketch-warm' : ''} cx={10+(i*83%142)} cy={5+(i*31%79)} r={3+i%3}/>)}
    </g>;
    case 't5': return <>
      <path d="M33 21H94V30H86V105Q86 123 67 123H62Q43 123 43 105V30H33Z" />
      {repeats(9, i => <path d={`M45 ${38+i*8}h${i%2?9:19}`}/>)}
      <path className="sketch-warm" d="M43 69 Q65 78 86 69M98 71h20" strokeWidth="2.6"/>
      <g fill="currentColor" stroke="none" style={{ fontFamily: 'Georgia,serif', fontSize: 24 }}><text x="126" y="58">mL</text><text x="128" y="97">µL</text></g>
    </>;
    case 't6': return <g transform="translate(14 0)">
      <path d="M28 34L75 84V121H100V84L147 34 134 21 87 69 41 21ZM87 69V121" strokeWidth="2.2"/>
      <path d="M20 52L57 91L65 83 28 44ZM156 52L119 91L111 83 148 44Z"/>
      <path className="sketch-warm" d="M31 9L17 23M21 5L8 18M138 7L151 20M151 7L164 20" strokeWidth="4"/>
    </g>;
    case 't7': return <>
      {repeats(3, i => <g transform={translate(26+i*59,12+i*11)}>
        <path d={`M0 0h40v${103-i*11}H0Z`}/>
        {repeats(8-i, j => <path className={j<4 ? 'sketch-warm' : ''} d={`M6 ${96-j*12-i*11}h28`} strokeWidth={j<4?5:1}/>)}
      </g>)}
    </>;
    case 't9': return <>
      <path d="M99 48Q103 17 89 10 M100 47C38 5 11 83 64 119Q81 128 101 117Q129 130 145 112C187 54 152 22 100 47Z"/>
      <path d="M101 35Q110 4 154 12Q137 33 101 35ZM119 25L143 15M100 48V116" />
      <path className="sketch-warm" d="M98 81C72 51 68 90 98 81ZM105 81C123 56 136 91 105 81Z" strokeWidth="2.4"/>
    </>;
    case 't10': return <Plant />;
    case 'l1': return <>
      {repeats(2, i => <g transform={translate(47+76*i,10)}>
        <path d="M14 0H41V27Q55 35 55 53V110H0V53Q0 35 14 27ZM15 9H40 M1 58H54"/>
        {i === 0 ? repeats(14,j=><path key={j} className="sketch-warm" d={`M4 ${62+j*3.2}h47`}/>) : <path d="M9 49Q8 38 18 34 M9 68V102" className="sketch-warm" />}
      </g>)}
    </>;
    case 'l2': return <>
      <path d="M25 25H128V36L120 42V64L104 57 112 78 90 85 102 98 90 117H42Q33 117 33 107V39ZM33 45H88 M33 58H54 M33 70H68 M33 82H54 M33 94H68" />
      <path d="M145 73L169 92 142 102ZM118 114L129 88 135 119ZM184 102L179 124 163 115Z" className="sketch-warm" />
    </>;
    case 'l3': return <>
      {repeats(4, i => <circle cx="96" cy="67" r={13+i*14}/>)}
      <path d="M27 67H165M96 3V131" strokeDasharray="2 4"/>
      <g className="sketch-warm">{[[121,40],[129,45],[117,49]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.3" fill="currentColor"/>)}</g>
    </>;
    default: return null;
  }
}

export default function LessonIllustration({ id }) {
  return <svg className="lesson-sketch" viewBox="0 0 210 136" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <Motif type={id.split('-')[0]} />
  </svg>;
}
