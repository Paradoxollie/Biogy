import React, { useLayoutEffect, useRef, useState } from 'react';
import { List, MoveHorizontal, Table2 } from 'lucide-react';
import './table-viewport.css';

function RowView({ label, headings, rows, format = value => value, caption }) {
  return <div className="table-by-row no-print" role="group" aria-label={label}>
    {caption && <p className="mb-2 font-semibold">{caption}</p>}
    {rows.map((row, i) => <dl key={i}>
      {headings.map((heading, j) => <div key={j}>
        <dt>{heading}</dt>
        <dd>{format(row[j], j)}</dd>
      </div>)}
    </dl>)}
  </div>;
}

export default function TableViewport({ children, label = 'Tableau de données', className = '', alternative }) {
  const box = useRef(null);
  const [wide, setWide] = useState(false);
  const [byRow, setByRow] = useState(false);
  const reading = byRow && Boolean(alternative);
  useLayoutEffect(() => {
    const element = box.current;
    const measure = () => {
      if (element.clientWidth) setWide(element.scrollWidth > element.clientWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return <>
    {(wide || reading) && <div className="table-tools no-print">
      {!reading && <p><MoveHorizontal size={17} aria-hidden="true" />Fais défiler le tableau pour voir la suite.</p>}
      {alternative && <button type="button" onClick={() => setByRow(!reading)}>
        {reading ? <><Table2 size={16} aria-hidden="true" />Revenir au tableau</>
          : <><List size={16} aria-hidden="true" />Lire ligne par ligne</>}
      </button>}
    </div>}
    <div ref={box} className={`data-viewport overflow-x-auto ${className}`} data-by-row={reading || undefined}
      tabIndex={wide && !reading ? 0 : undefined} role={wide && !reading ? 'region' : undefined}
      aria-label={wide && !reading ? label : undefined}>
      {children}
    </div>
    {reading && <RowView label={label} {...alternative} />}
  </>;
}
