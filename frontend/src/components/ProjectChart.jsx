import React, { useState } from 'react';
import { compareMeasures, formatted } from '../data/notebookData';

const choices = ['Moyennes', 'Portion 1', 'Portion 2', 'Portion 3'];
export default function ProjectChart({ rows, source }) {
  const [selection, setSelection] = useState(0);
  const result = compareMeasures(rows, selection - 1);
  if (!result) return null;
  const { min, max, origin, bars, differences } = result;
  return <figure className="project-chart">
    <figcaption className="font-semibold leading-6">
      Absorbance à 0 et à 24 heures
      <span className="mt-1 block text-sm font-normal text-ink-700">{source === 'simule' ? 'Données simulées' : 'Mesures de la classe'} · {selection ? choices[selection] : 'Moyennes des trois portions'}</span>
    </figcaption>
    <div role="group" aria-label="Valeurs représentées" className="no-print my-3 flex flex-wrap gap-1">
      {choices.map((label, index) => <button type="button" aria-pressed={index === selection}
        onClick={() => setSelection(index)} key={label}>{label}</button>)}
    </div>
    <dl>{[0, 2, 1, 3].map(index => {
      const row = bars[index];
      return <div key={index}>
        <dt>{row.label.replace(' h', ' h')}</dt>
        <dd>
          <span aria-hidden="true" className="project-track">
            <i style={{ left: row.left + '%', width: row.width + '%' }} />
            <span style={{ left: origin + '%' }} />
          </span>
          <b>{formatted(row.value)}</b>
        </dd>
      </div>;
    })}</dl>
    <p className="mt-3 text-xs leading-5 text-ink-600">Échelle commune de {formatted(min)} à {formatted(max)}. La barre part de zéro. L’absorbance est sans unité.</p>
    <details className="no-print mt-2">
      <summary className="cursor-pointer py-3 text-sm font-semibold text-biogy-800">Vérifier mes calculs d’évolution</summary>
      <p className="text-sm leading-6">Pour chaque condition, soustrais la valeur de départ à la valeur finale. Une différence négative indique une diminution.</p>
      <ul className="mt-2 text-sm leading-7">
        {['Lumière', 'Obscurité'].map((name, i) => <li key={name}>
          <b>{name}</b> · {formatted(bars[i + 2].value)} − ({formatted(bars[i].value)}) ≈ {formatted(differences[i])}
        </li>)}
      </ul>
      <p className="mt-2 text-xs leading-5 text-ink-600">Les écarts sont calculés avant arrondi. Compare les trois portions avant de généraliser.</p>
    </details>
  </figure>;
}
