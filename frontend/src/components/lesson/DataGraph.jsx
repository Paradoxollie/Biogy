import React, { useState } from 'react';
import { ChartNoAxesColumn, Table2 } from 'lucide-react';

export default function DataGraph({ block, table }) {
  const [values, setValues] = useState(false);
  const max = Math.max(...block.rows.map(row => row[1]));
  return <div className="my-5">
    <div className="no-print mb-4 flex flex-wrap gap-2" role="group" aria-label="Présentation des données">
      <button className={values ? 'btn-secondary' : 'btn-primary'} aria-pressed={!values} onClick={() => setValues(false)}><ChartNoAxesColumn size={15} />Graphique</button>
      <button className={values ? 'btn-primary' : 'btn-secondary'} aria-pressed={values} onClick={() => setValues(true)}><Table2 size={15} />Tableau</button>
    </div>
    {!values ? <figure>
      <figcaption className="mb-4 text-sm font-semibold text-ink-800">
        {block.caption && <span className="mb-2 block">{block.caption}</span>}
        <span className="grid grid-cols-[30%_1fr] items-end gap-3">
          <span className="text-right">{block.head[0]}</span><span>{block.head[1]}</span>
        </span>
      </figcaption>
      <dl className="grid gap-3">
        {block.rows.map(([label, amount]) => <div key={label} className="grid grid-cols-[30%_1fr] items-center gap-3 text-sm">
          <dt className="text-right font-medium">{label}</dt>
          <dd className="flex items-center gap-2">
            <span className="flex-1 border-l border-ink-400 py-1" aria-hidden="true">
              <span className="block h-5 rounded-r-sm bg-biogy-600 print:border-t-[1.25rem] print:border-biogy-700" style={{ width: (100 * amount / max) + '%' }} />
            </span>
            <span className="min-w-12 text-right font-semibold tabular-nums">{amount.toLocaleString('fr-FR')}</span>
          </dd>
        </div>)}
      </dl>
      <p className="mt-4 text-xs leading-5 text-ink-600">Chaque barre part de zéro. Les nombres à droite donnent les valeurs exactes.</p>
    </figure> : table}
  </div>;
}
