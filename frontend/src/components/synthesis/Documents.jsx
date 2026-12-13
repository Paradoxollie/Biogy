import React, { useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import TableViewport from '../ui/TableViewport';

function Protein() {
  return <svg className="syn-protein" viewBox="0 0 360 128" role="img" aria-label="Schéma d’une chaîne protéique repliée portant un chromophore">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M25 92 Q44 67 37 40 C32 8 99 6 94 32 S57 46 65 72 S103 110 127 85 S161 32 137 21 S100 26 117 44 S192 100 149 107 Q123 111 120 90" stroke="currentColor" opacity=".19" strokeWidth="16"/>
      <path d="M25 92 Q44 67 37 40 C32 8 99 6 94 32 S57 46 65 72 S103 110 127 85 S161 32 137 21 S100 26 117 44 S192 100 149 107 Q123 111 120 90" stroke="currentColor" strokeDasharray=".1 8" strokeWidth="8"/>
      <path d="M127 33 203 21h16M86 76l121 14h12" stroke="currentColor"/>
      <path d="M68 74l9-10 15 3 3 13-13 9-12-5Z" fill="#287bd0" stroke="#11387d" strokeWidth="1.5" />
    </g>
    <g fill="currentColor" fontFamily="Inter,sans-serif" fontSize="12" fontWeight="580">
      <text x="226" y="23">Chaîne d’acides</text><text x="226" y="38">aminés</text><text x="226" y="94">Chromophore</text>
    </g>
  </svg>;
}

const number = v => Number(v.replace(',', '.'));

function DataChart({ doc }) {
  const spectrum = doc.figure === 'spectrum';
  const ticks = spectrum ? [0, 0.2, 0.4, 0.6] : [0.3, 0.35, 0.4, 0.45, 0.5];
  const labels = spectrum ? ['Pigment', 'Arôme'] : ['T', 'O', 'D'];
  const values = doc.table.slice(1);
  const x = spectrum ? values.map(row => +row[0]) : [0, 7, 14];
  const series = spectrum ? labels.map((_, i) => values.map(row => number(row[i + 1]))) :
    values.map(row => row.slice(1).map(number));
  const X = t => 55 + (t - x[0]) * 310 / (x.at(-1) - x[0]);
  const Y = y => 180 - (y - ticks[0]) * 135 / (ticks.at(-1) - ticks[0]);
  const dash = ['', '8 4', '2 3'];
  const mark = (i, a, b) => i === 0 ? <circle cx={a} cy={b} r="4" /> : i === 1 ?
    <rect x={a - 3.5} y={b - 3.5} width="7" height="7"/> :
    <path d={`M${a} ${b - 5}l5 8h-10Z`}/>;
  return <svg viewBox="0 0 395 235" className="syn-data-chart" aria-hidden="true" fontFamily="Inter,sans-serif" fontSize="12" fill="currentColor">
    <text x="10" y="20" fontWeight="650">{spectrum ? 'Absorbance' : 'Absorbance nette'}</text>
    {ticks.map(v => <g key={v}><path d={'M55 ' + Y(v) + 'H365'} stroke="currentColor" opacity=".23"/>
      <text x="45" y={Y(v) + 4} textAnchor="end">{v.toFixed(2).replace('.', ',')}</text></g>)}
    <path d="M55 34V180H374" fill="none" stroke="currentColor"/>
    {x.map(v => <g key={v}><path d={'M' + X(v) + ' 180v5'} stroke="currentColor"/>
      <text x={X(v)} y="201" textAnchor="middle">{spectrum ? v : 'J' + v}</text></g>)}
    <text x="210" y="226" textAnchor="middle">{spectrum ? 'Longueur d’onde (nm)' : 'Durée (jours)'}</text>
    {series.map((row, i) => <g key={i} data-topic={['indigo', 'rust', 'lagoon'][i]} style={{ color: 'rgb(var(--topic))' }}>
      <g transform={`translate(${spectrum ? 193 + i * 114 : 208 + i * 63} 16)`}>
        <path d="M0 0h27" stroke="currentColor" strokeWidth="2" strokeDasharray={dash[i]}/>
        {mark(i, 13, 0)}<text x="34" y="4" fontWeight="640">{labels[i]}</text>
      </g>
      <polyline points={row.map((v, j) => X(x[j]) + ',' + Y(v)).join(' ')} fill="none" stroke="currentColor"
        strokeWidth="2.25" strokeDasharray={dash[i]}/>
      {row.map((v, j) => <g key={j}>{mark(i, X(x[j]), Y(v))}</g>)}
    </g>)}
  </svg>;
}

function Figure({ doc, print }) {
  const [large, zoom] = useState(false);
  const protein = doc.figure === 'protein';
  const content = protein ? <Protein/> : <DataChart doc={doc}/>;
  if (print) return content;
  const label = protein ? 'le schéma' : 'le graphique';
  return <div className="syn-figure">
    <div className="syn-figure-frame" data-large={large || undefined} tabIndex={large ? 0 : undefined}
      role={large ? 'region' : undefined} aria-label={large ? 'Défilement horizontal · ' + doc.title : undefined}>
      {content}
    </div>
    <button className="study-tool" onClick={() => zoom(!large)} aria-expanded={large}>
      {large ? <ZoomOut size={15}/> : <ZoomIn size={15}/>} {large ? 'Réduire ' : 'Agrandir '}{label}
    </button>
    {large && <p className="syn-hint">Fais défiler {label} de gauche à droite.</p>}
  </div>;
}

export function Document({ doc, print = false }) {
  const [headings, ...rows] = doc.table || [];
  const label = 'Document ' + doc.n + ' · ' + doc.title;
  const table = headings && <table aria-label={label}>
    <thead><tr>{headings.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
    <tbody>{rows.map(([name, ...data], i) => <tr key={i}>
      <th scope="row">{name}</th>{data.map((cell, j) => <td key={j}>{cell}</td>)}
    </tr>)}</tbody>
  </table>;
  return <article className="syn-doc" aria-label={label}>
    <p className="syn-kicker">Document {doc.n}</p><h3>{doc.title}</h3>
    <p>{doc.body}</p>
    {doc.figure && <Figure doc={doc} print={print}/>}
    {table && (print ? table : <TableViewport label={label} alternative={{ headings, rows }}>{table}</TableViewport>)}
    {doc.note && <p>{doc.note}</p>}
    {doc.rule && <p className="syn-rule">{doc.rule}</p>}
    {doc.foot && <p className="syn-foot">{doc.foot}</p>}
  </article>;
}

// Les fragments #question-N choisissent la série du bac blanc. Les allers-retours
// entre une question et les documents ne doivent pas modifier cette adresse.
export function focusRegion(id) {
  const el = document.getElementById(id);
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: 'start' });
}

export function Reader({ documents, n, onChange, children, back, question }) {
  const [selected, select] = useState(documents[0].n);
  const doc = documents.find(entry => entry.n === (n ?? selected)) || documents[0];
  const setDoc = value => {
    (onChange || select)(value);
    document.getElementById('syn-reader-paper')?.scrollTo(0, 0);
  };
  return <aside className="syn-reader" aria-label="Dossier documentaire" id="syn-reader" tabIndex="-1">
    <div className="syn-reader-toolbar">
      <span><BookOpen size={16} aria-hidden="true"/> Documents</span>
      <div role="group" aria-label="Choisir le document">{documents.map(entry =>
        <button key={entry.n} type="button" aria-label={'Document ' + entry.n + ' · ' + entry.title}
          aria-pressed={doc.n === entry.n} onClick={() => setDoc(entry.n)}>{entry.n}</button>)}</div>
    </div>
    <div className="syn-reader-paper" id="syn-reader-paper" tabIndex="0" role="region" aria-label="Document à lire">
      <Document doc={doc} key={doc.n}/>
      {children}
    </div>
    {back ? <button className="syn-mobile-jump syn-go-back" onClick={back}><Undo2 size={14}/>Revenir à mon passage</button> :
      <button className="syn-mobile-jump" onClick={() => focusRegion(question ? 'question-' + question : 'syn-work')}>
        Aller à ma copie{question && ' · Q' + question} <ArrowDown size={14} />
      </button>}
  </aside>;
}

export function jumpReader(n, setN) {
  setN(n);
  const reader = document.getElementById('syn-reader');
  document.getElementById('syn-reader-paper')?.scrollTo(0, 0);
  if (!reader) return;
  reader.focus({ preventScroll: true });
  const box = reader.getBoundingClientRect();
  if (box.top < 70 || box.top > window.innerHeight * 0.35) reader.scrollIntoView({ block: 'start' });
}

export function BackToReader({ question, remember }) {
  return <button className="syn-mobile-jump" onClick={() => { remember?.(); focusRegion('syn-reader'); }}
    aria-label={question ? 'Relire les documents pour la Q' + question : undefined}>
    <ArrowUp size={14}/> Relire les documents
  </button>;
}
