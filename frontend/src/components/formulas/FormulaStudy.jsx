import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, Printer, RotateCcw } from 'lucide-react';
import { formulas } from '../../data/formulas';
import { revisionPdf } from '../../data/revisionPdf.mjs';
import { FormulaFace, Rating, Calculation } from './FormulaFace';
import { NotebookDialog } from './FormulaEditor';

export function PrintFormulas({ items, selected, close }) {
  const [picked, setPicked] = useState([selected.id]);
  const all = items.filter(item => picked.includes(item.id));
  const [print, setPrint] = useState(false);
  useEffect(() => {
    if (!print) return undefined;
    const finish = () => setPrint(false);
    window.addEventListener('afterprint', finish);
    const frame = requestAnimationFrame(() => { window.print(); });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('afterprint', finish); };
  }, [print]);
  return <>
    <NotebookDialog title="Fiches à découper" onCancel={close} printable>
      <p className="my-3 text-sm text-ink-700">Fiches de la liste affichée, avec tes notes. Choisis le format A4 et désactive les en-têtes du navigateur.</p>
      <div className="mb-3">
        <a className="study-tool" download href={revisionPdf('formules')}>
          <Download size={16} aria-hidden="true"/>{formulas.length} fiches de cours sans tes notes · PDF
        </a>
      </div>
      <button className="study-tool" onClick={() => setPicked(all.length === items.length ? [] : items.map(i => i.id))}>
        {all.length === items.length ? 'Tout désélectionner' : 'Tout sélectionner'}
      </button>
      <div className="formula-print-list">{items.map(item => <label key={item.id}>
        <input type="checkbox" checked={picked.includes(item.id)} onChange={e => setPicked(e.target.checked ? [...picked, item.id] : picked.filter(id => id !== item.id))} />
        {item.content.title}
      </label>)}</div>
      <div className="formula-dialog-actions"><button className="btn-secondary" onClick={close}>Annuler</button>
        <button className="btn-primary" disabled={!all.length} onClick={() => { if (print) window.print(); else setPrint(true); }}>
          <Printer size={16}/> Imprimer ({all.length})</button>
      </div>
    </NotebookDialog>
    <div className="bristol-print" data-printing={print || undefined}>{all.map((item, index) =>
      <FormulaFace key={item.id} item={item} number={index + 1} print />)}</div>
  </>;
}

export function Drill({ items, finish, rate }) {
  const [list, setList] = useState(items);
  const [i, setIndex] = useState(0);
  const [again, setAgain] = useState([]);
  const [answer, setAnswer] = useState(false);
  const [calculation, setCalculation] = useState(false);
  const heading = useRef(null);
  const item = list[i];
  useEffect(() => {
    if (heading.current) {
      heading.current.focus({ preventScroll: true });
      heading.current.scrollIntoView({ block: 'nearest' });
    }
  }, [i]);
  function next(rating) {
    if (!rate(item, rating)) return;
    if (rating === 'review') setAgain([...again, item]);
    setIndex(i + 1);
    setCalculation(false);
    setAnswer(false);
  }
  return <section className="formula-drill">
    <div className="formula-drill-head">
      <button type="button" className="study-tool" onClick={finish}><ArrowLeft size={16}/> Mes formules</button>
      <h1 className="text-sm font-semibold" tabIndex={-1} ref={heading}>{item ? 'Fiche ' + (i + 1) + ' sur ' + list.length : 'Série terminée'}</h1>
    </div>
    <progress max={list.length} value={i} aria-label="Fiches révisées" />
    {item ? <>
      <FormulaFace item={item} number={i + 1} key={i} front={!answer} hidePrompt={calculation} onTurn={() => setAnswer(true)}>
        {!answer && !calculation && item.practice && <button className="formula-try" onClick={() => setCalculation(true)}>Essayer un calcul sans la fiche <ArrowRight size={16}/></button>}
        {calculation && !answer && <><Calculation practice={item.practice}/><button className="study-tool" onClick={() => setAnswer(true)}>Voir la fiche <ArrowRight size={16}/></button></>}
      </FormulaFace>
      {answer && <Rating reviewing onRate={next}/>}
    </> : <div className="bristol text-center" data-topic="lagoon">
      <h2>{list.length - again.length} sur {list.length} {list.length - again.length > 1 ? 'mémorisées' : 'mémorisée'}</h2>
      <p className="mt-4">{again.length ? 'Tu peux reprendre uniquement les fiches qui te résistent.' : 'Ressaie demain sans relire les formules.'}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!!again.length && <button className="btn-primary" onClick={() => { setList(again); setAgain([]); setIndex(0); }}>
          <RotateCcw size={15}/> Revoir ({again.length})</button>}
        <button className="btn-secondary" onClick={finish}><Check size={16}/> Terminer</button>
      </div>
    </div>}
  </section>;
}
