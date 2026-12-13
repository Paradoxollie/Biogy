import React from 'react';

// Petites gravures dessinées pour les quatre dossiers.
const detail = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Apple({ cut }) {
  return <g {...detail}>
    <path d="M37 24C23 15 8 20 7 37S18 75 29 73C36 71 38 71 45 73C56 75 68 56 68 38S52 15 37 24Z" fill={cut ? 'var(--sheet)' : 'currentColor'} fillOpacity={cut ? '1' : '.19'}/>
    <path d="M37 27C39 20 39 13 34 8M38 20Q43 4 59 7Q56 20 38 20Z" fill="currentColor" fillOpacity=".42"/>
    <path d="M31 26Q37 30 43 26M17 29Q11 36 14 43M52 62Q60 57 62 44"/>
    {cut ? <><path d="M37 30Q31 39 25 43T31 60L37 68 45 58Q55 47 45 42Z" opacity=".5" strokeDasharray="1 3"/><path d="M32 44q-5 10 1 9t-1-9M43 44q5 10-1 9t1-9" fill="currentColor"/></> :
      <path d="M22 61l7 6M18 53l10 10M16 47l8 8M54 26l5 4M48 26l4 4" opacity=".58"/>}
  </g>;
}

function Bottle({ filled }) {
  return <g {...detail}>
    <path d="M24 13H48V24Q48 29 53 35L59 41Q62 44 62 55V88Q62 93 56 93H16Q10 93 10 88V55Q10 44 13 41L20 34Q24 29 24 24Z" fill="var(--sheet)"/>
    <path d="M11 49Q23 44 37 49T61 49V87Q61 92 56 92H15Q11 92 11 87Z" fill="currentColor" fillOpacity={filled ? '.72' : '.16'} stroke="none"/>
    <rect x="21" y="6" rx="3" width="30" height="9" fill="currentColor" fillOpacity=".32"/>
    <path d="M26 9v4M30 9v4M34 9v4M38 9v4M42 9v4M46 9v4M25 21H47M27 29Q27 34 20 41" />
    <path d="M15 52Q15 48 18 47M15 58V82M19 87H50" stroke={filled ? 'var(--sheet)' : 'currentColor'}/>
    <path d="M36 55Q17 79 36 79T36 55Z" fill="var(--sheet)" />
    <path d="M31 70Q30 74 35 75"/>
  </g>;
}

export function Spot({ id }) {
  return <svg viewBox="0 0 160 120" className="syn-spot" aria-hidden="true">
    <g {...detail}>
      <ellipse cx="80" cy="104" rx="64" ry="5" fill="currentColor" stroke="none" opacity=".10"/>
      <path d="M12 103H148M33 109h60m5 0h14" opacity=".55"/>
    </g>
    {id === 'pommes' && <>
      <g transform="translate(15 8) scale(1.3)"><Apple/></g>
      <g transform="translate(72 29)"><Apple cut/></g>
    </>}
    {id === 'lactose' && <>
      <g transform="translate(15 4) scale(1.06)"><Bottle/></g>
      <g {...detail}><path d="M80 53 85 99Q106 106 127 99L132 53" fill="var(--sheet)"/>
        <ellipse cx="106" cy="53" rx="26" ry="5.5" fill="var(--sheet)"/>
        <path d="M83 68Q106 75 129 68L126 97Q106 104 86 97Z" fill="currentColor" fillOpacity=".18"/>
        <path d="M87 61l3 29M90 95l8 2M91 69Q110 63 125 69"/>
        <path d="M107 13Q87 39 107 39T107 13ZM102 29Q101 33 105 34"/>
      </g>
    </>}
    {id === 'pots' && <g {...detail}>
      <path d="M76 61C66 31 88 10 132 10C135 44 110 64 76 61Z" fill="currentColor" fillOpacity=".2"/>
      <path d="M55 76 122 18M93 43v-15M103 35h13M83 52v-9M96 42h10M69 62C72 33 47 21 24 25C24 47 38 62 69 62L34 31M47 42H37M54 49V39"/>
      <path d="M40 56 50 96Q78 110 112 96L122 56" fill="var(--sheet)"/>
      <path d="M42 59 52 96Q78 108 112 96L122 58" fill="currentColor" opacity=".12"/>
      <rect x="35" y="51" width="92" height="9" rx="4" fill="var(--sheet)"/>
      <path d="m49 64 5 25M54 67l5 24M61 79l4 13M104 93l6-24M80 90v-8c11 0 16-6 15-12-9-1-15 4-15 12-9 0-13-5-13-10 8 0 13 6 13 10Z"/>
    </g>}
    {id === 'bleu' && <>
      <g transform="translate(15 9)"><Bottle/></g>
      <g transform="translate(69 0) scale(1.09)"><Bottle filled/></g>
      <g {...detail}><path d="M14 11v17M6 20h17M137 27l9-10M140 34h13M129 23V10"/></g>
    </>}
  </svg>;
}

export function FieldNotes({ active }) {
  const colors = ['#176055', '#953249'];
  return <svg viewBox="0 0 370 123" className="syn-field" role="img" aria-label="Les gourdes A et B passent de 80 degrés Celsius à respectivement 48 et 62 degrés après deux heures.">
    <g fontSize="12" fontFamily="Inter,sans-serif" fill="currentColor">
      {[16, 46, 76].map(y => <path key={y} d={'M13 ' + y + 'H350'} stroke="currentColor" opacity=".12" strokeDasharray="4 4"/>)}
      <path d="M89 16V97H264" stroke="currentColor" fill="none" opacity=".5"/>
      <text x="79" y="20" textAnchor="end">80 °C</text>
      {[[80, '48 °C', 'A'], [52, '62 °C', 'B']].map(([y, t, label], i) => <g key={label} fill={colors[i]}>
        <path d={'M89 16L252 ' + y} stroke={colors[i]} strokeWidth="2.35" strokeDasharray={i ? undefined : '6 3'}/>
        <circle cx="252" cy={y} r={active === 0 ? 5 : 3.8}/>
        <text x="264" y={y + 4} fontWeight="680">{label} · {t}</text>
        {active === 1 && <g transform={'translate(' + (i ? 156 : 104) + ' ' + (i ? 16 : 68) + ')'}>
          <text fontWeight="640">{i ? '−18 °C' : '−32 °C'}</text>
        </g>}
      </g>)}
      <circle cx="89" cy="16" r="4" fill="currentColor"/>
      <text x="89" y="114" textAnchor="middle">Départ</text>
      <text x="251" y="114" fontWeight={active === 2 ? 750 : 450} textAnchor="middle">Après 2 h</text>
    </g>
  </svg>;
}
