import React, { useLayoutEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function TableViewport({ children, label = 'Tableau de données', className = '' }) {
  const box = useRef(null);
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const element = box.current;
    const measure = () => setWide(element.scrollWidth > element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return <>
    {wide && <p className="no-print mb-2 flex items-center gap-2 text-sm text-ink-600">
      <MoveHorizontal size={17} className="shrink-0" aria-hidden="true" />Fais défiler le tableau pour voir la suite.
    </p>}
    <div ref={box} className={`overflow-x-auto ${className}`} tabIndex={wide ? 0 : undefined}
      role={wide ? 'region' : undefined} aria-label={wide ? label : undefined}>
      {children}
    </div>
  </>;
}
