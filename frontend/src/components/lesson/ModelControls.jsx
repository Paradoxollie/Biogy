import React, { createContext } from 'react';

export const ReadingQuestion = createContext(false);

export const fr = value => value.toLocaleString('fr-FR', { maximumFractionDigits: 2 });

export function Options({ title, labels, index, change }) {
  return <div className="model-steps no-print" role="group" aria-label={title}>
    {labels.map((label, i) => <button key={label} type="button" aria-pressed={i === index}
      onClick={() => change(i)}>{label}</button>)}
  </div>;
}

export function Control({ title, value, min = 0, max, step = 1, unit = '', change }) {
  const text = (fr(value) + ' ' + unit).trim();
  return <label className="model-controls no-print">
    <span>{title}</span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={title} aria-valuetext={text} onChange={event => change(event.target.valueAsNumber)} />
    <b>{text}</b>
  </label>;
}

export function Explain({ title, note, children }) {
  return <>
    <div className="model-result" role="status" aria-atomic="true">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
    {note && <p className="model-note">{note}</p>}
  </>;
}
