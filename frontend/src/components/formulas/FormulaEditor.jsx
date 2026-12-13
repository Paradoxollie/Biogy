import React, { useEffect, useRef, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { cleanContent, limits } from '../../../../backend/learning/formulas.mjs';
import { Equation } from './FormulaFace';
import { suggestedTerms } from '../../data/formulaDeck';

export function NotebookDialog({ title, children, onCancel, wide = false, printable = false }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    const origin = document.activeElement;
    node.showModal();
    node.querySelector('input, [data-initial]')?.focus({ preventScroll: true });
    // Une modale ouverte rend le reste de la page inerte, y compris les
    // fiches que le navigateur doit baliser pour le lecteur d'écran du PDF.
    let active;
    const prepare = () => {
      if (!node.open) return;
      active = document.activeElement;
      node.close();
    };
    const restore = () => {
      if (node.open || !node.isConnected) return;
      node.showModal();
      active?.focus({ preventScroll: true });
    };
    if (printable) {
      window.addEventListener('beforeprint', prepare);
      window.addEventListener('afterprint', restore);
    }
    return () => {
      window.removeEventListener('beforeprint', prepare);
      window.removeEventListener('afterprint', restore);
      node.close();
      origin?.focus({ preventScroll: true });
    };
  }, [printable]);
  return <dialog className="formula-dialog" data-wide={wide || undefined} aria-labelledby="formula-dialog-heading"
    ref={dialog} onCancel={event => { event.preventDefault(); onCancel(); }}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-2xl font-semibold" id="formula-dialog-heading">{title}</h2>
      <button className="btn-ghost" onClick={onCancel} type="button" aria-label="Fermer"><X size={20}/></button>
    </div>
    {children}
  </dialog>;
}

const blank = { title: '', formula: '', purpose: '', terms: [['', '', '']], example: '', note: '' };
const signs = [
  ['×', 'Multiplier'], ['÷', 'Diviser'], ['−', 'Moins'], ['±', 'Plus ou moins'], ['≈', 'Environ égal à'], ['→', 'Flèche vers la droite'],
  ['Δ', 'Delta majuscule'], ['ρ', 'Rhô'], ['λ', 'Lambda'], ['ε', 'Epsilon'], ['µ', 'Micro'], ['Σ', 'Sigma majuscule'],
  ['₀', 'Indice zéro'], ['₁', 'Indice un'], ['₂', 'Indice deux'], ['⁻¹', 'Puissance moins un'],
  ['²', 'Au carré'], ['³', 'Au cube'],
];

function Symbols({ insert }) {
  const [current, select] = useState(0);
  function move(event, index) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const buttons = event.currentTarget.parentElement.children;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const column = Array.from(buttons).filter(button => button.offsetLeft === event.currentTarget.offsetLeft);
      if (column.length > 1) {
        event.preventDefault();
        column[(column.indexOf(event.currentTarget) + step + column.length) % column.length].focus();
      }
      return;
    }
    const next = {
      ArrowLeft: (index + signs.length - 1) % signs.length,
      ArrowRight: (index + 1) % signs.length,
      Home: 0, End: signs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons[next].focus();
  }
  return <>
    <div className="formula-keyboard" role="toolbar" aria-label="Insérer un symbole dans le champ sélectionné"
      aria-describedby="formula-keyboard-help">
      {signs.map(([sign, meaning], i) => <button key={sign} type="button" title={meaning} aria-label={sign + ' · ' + meaning}
        data-topic={i < 6 ? 'lagoon' : i < 12 ? 'cobalt' : 'berry'}
        tabIndex={i === current ? 0 : -1} onFocus={() => select(i)} onKeyDown={e => move(e, i)}
        onMouseDown={e => e.preventDefault()} onClick={() => insert(sign)}>{sign}</button>)}
    </div>
    <small id="formula-keyboard-help">Utilise les flèches pour choisir, Entrée pour insérer et Tab pour continuer.</small>
  </>;
}
const legend = [['symbol', 'Symbole', 'm'], ['description', 'Signification', 'Masse du soluté'], ['unit', 'Unité', 'g']];
export default function FormulaEditor({ item, onSave, onClose }) {
  const [form, set] = useState(item?.content || blank);
  const [problem, setProblem] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const fields = useRef(null);
  const last = useRef(null);
  const suggestions = suggestedTerms(form.formula, form.terms);
  const unlinked = form.terms.map(([symbol]) => symbol.trim()).filter(symbol => symbol && !form.formula.includes(symbol));
  function prepareTerms() {
    const written = form.terms.filter(row => row.some(cell => cell.trim()));
    change('terms', [...written, ...suggestions.map(symbol => [symbol, '', ''])]);
    requestAnimationFrame(() => fields.current?.querySelector('[data-row="' + written.length + '"][data-column="1"]')?.focus());
  }
  const change = (key, value) => {
    setProblem('');
    setConfirm(false);
    set(prev => ({ ...prev, [key]: value }));
  };
  function field(key, label, placeholder, optional = false) {
    return <label><span>{label}{optional && <small> · facultatif</small>}</span>
      <input type="text" name={key} value={form[key]} autoComplete="off" maxLength={limits[key]}
        placeholder={placeholder} required={!optional} onChange={event => change(key, event.target.value)} />
    </label>;
  }
  function updateTerm(row, column, value) {
    change('terms', form.terms.map((cells, i) => row === i ? cells.map((cell, j) => j === column ? value : cell) : cells));
  }
  function insert(value) {
    const input = last.current?.isConnected ? last.current : fields.current.elements.formula;
    const index = input.selectionStart;
    const text = input.value.slice(0, index) + value + input.value.slice(input.selectionEnd);
    if (text.length > input.maxLength) return;
    if (input.name) change(input.name, text);
    else updateTerm(+input.dataset.row, +input.dataset.column, text);
    input.focus();
    requestAnimationFrame(() => input.setSelectionRange(index + value.length, index + value.length));
  }
  function cancel() {
    if (confirm || JSON.stringify(form) === JSON.stringify(item?.content || blank)) onClose();
    else {
      setConfirm(true);
      requestAnimationFrame(() => fields.current?.querySelector('[data-keep]')?.focus());
    }
  }
  function submit(e) {
    e.preventDefault();
    try { onSave(cleanContent(form), duplicate); }
    catch (error) {
      setProblem(error.message);
      requestAnimationFrame(() => fields.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' }));
    }
  }
  return <NotebookDialog title={item ? 'Modifier ma fiche' : 'Créer une fiche'} onCancel={cancel} wide>
    <p className="my-2 text-sm text-ink-600">Cette fiche est à toi. {item?.original && 'Tu pourras retrouver la version du cours.'} Évite les informations personnelles.</p>
    <form className="formula-editor" ref={fields} onSubmit={submit}
      onFocus={e => { if (e.target.tagName === 'INPUT' && e.target.type === 'text') last.current = e.target; }}>
      {field('title', 'Titre', 'Concentration en masse')}
      {field('formula', 'Formule', 'ρ = m ÷ V')}
      <Symbols insert={insert}/>
      {form.formula && <Equation content={form} />}
      {field('purpose', 'À quoi sert-elle ?', 'Trouver la masse de soluté par litre de solution.')}
      <fieldset>
        <legend>Que signifie chaque symbole ?</legend>
        {!!suggestions.length && <button className="formula-prepare" type="button" onClick={prepareTerms}>
          <Plus size={15} aria-hidden="true"/>Préparer les légendes de {suggestions.join(', ')}
        </button>}
        {form.formula && !!unlinked.length && <p className="mt-2 text-sm text-accent-800">
          Vérifie l’écriture de {unlinked.join(', ')}. Chaque symbole doit apparaître à l’identique dans la formule pour être surligné.
        </p>}
        {form.terms.map((cells, i) => <div key={i} className="formula-term">
          {legend.map(([key, label, help], j) => <label key={key}>
            <span>{label}<span className="sr-only"> {i + 1}</span>{j === 2 && <small> (si utile)</small>}</span>
            <input type="text" data-row={i} data-column={j} autoComplete="off" required={j !== 2} placeholder={help}
              maxLength={limits[key]} value={cells[j]} onChange={e => updateTerm(i, j, e.target.value)} />
          </label>)}
          <button type="button" aria-label={'Supprimer le symbole ' + (i + 1)} disabled={form.terms.length === 1}
            onClick={() => change('terms', form.terms.filter((_, n) => n !== i))}><Trash2 size={16}/></button>
        </div>)}
        {form.terms.length < limits.terms && <button className="study-tool" type="button"
          onClick={() => {
            change('terms', [...form.terms, ['', '', '']]);
            requestAnimationFrame(() => fields.current.querySelector('[data-row="' + form.terms.length + '"]')?.focus());
          }}><Plus size={16}/> Ajouter un symbole</button>}
      </fieldset>
      {field('example', 'Exemple', 'Si m = 5 g et V = 2 L, alors ρ = 2,5 g/L.', true)}
      {field('note', 'Mon moyen de m’en souvenir', 'Je pense à convertir les mL en L.', true)}
      {problem && <div role="alert" className="text-sm font-semibold text-accent-900">{problem}
        {item && <label className="my-2 flex items-center gap-2"><input type="checkbox" checked={duplicate} onChange={e => setDuplicate(e.target.checked)}/> Enregistrer comme nouvelle fiche</label>}
      </div>}
      {confirm ? <div className="formula-dialog-actions">
        <p>Quitter sans enregistrer ?</p>
        <button type="button" className="btn-secondary" onClick={onClose}>Abandonner</button>
        <button type="button" className="btn-primary" data-keep onClick={() => setConfirm(false)}>Continuer à écrire</button>
      </div> : <div className="formula-dialog-actions">
        <button type="button" className="btn-secondary" onClick={cancel}>Annuler</button>
        <button className="btn-primary"><Check size={16}/> Enregistrer</button>
      </div>}
    </form>
  </NotebookDialog>;
}
