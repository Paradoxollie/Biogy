import React, { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { families } from '../../data/formulas';
import { checkNumber, formulaTokens } from '../../data/formulaDeck';

const colors = ['lagoon', 'cobalt', 'berry', 'umber', 'iris', 'marine', 'orchard', 'rust'];
export function SymbolText({ symbol }) {
  // Les indices alphabétiques n’existent pas tous dans Unicode.
  return /^(CA|CB|VA|VE|Rf)$/.test(symbol) ? <>{symbol[0]}<sub>{symbol[1]}</sub></> : symbol;
}

function ink(index, active) {
  return { 'data-topic': colors[index], 'data-marked': index === active || undefined };
}

export function Equation({ content, active }) {
  const { formula, terms } = content;
  function paint(text) {
    return formulaTokens(text, terms).map(({ text, index }, i) => index === undefined ? text :
      <span {...ink(index, active)} key={i}><SymbolText symbol={text} /></span>);
  }
  // Présenter un quotient simple avec une vraie barre de fraction. Les
  // écritures libres restent intactes, sans évaluation ni interprétation.
  const fraction = formula.match(/^([^=]{1,6}) = ([^=÷]{1,12}) ÷ ([\p{L}\p{N}₀₁₂₃]{1,3})( × 100)?$/u);
  const size = formula.length > 36 ? 'long' : !fraction && formula.length > 17 ? 'medium' : 'short';
  return <div className="formula-equation" data-size={size}>
    <span className="sr-only">{formula}</span>
    <div aria-hidden="true">{fraction ? <>{paint(fraction[1])} = <span className="formula-fraction">
      <span>{paint(fraction[2])}</span><span>{paint(fraction[3])}</span>
    </span>{fraction[4]}</> : paint(formula)}</div>
  </div>;
}

export function FormulaFace({ item, number, print = false, front = false, hidePrompt, onTurn, children }) {
  const { title, formula, purpose, terms, example, note } = item.content;
  const [family, topic] = families[item.family];
  const [active, setActive] = useState(null);
  const length = [title, formula, purpose, example, note, ...terms.flat()].join('').length;
  return <article className="bristol" data-topic={topic} data-long={length > 425 || terms.length > 5 || undefined}
    data-front={front || undefined} aria-label={title}>
    <div className="bristol-header">
      <span><span className="bristol-hole" />{family}</span>
      <span>{item.custom && item.original ? 'Personnalisée · ' : ''}{number}</span>
    </div>
    <h2>{title}</h2>
    <p className="bristol-purpose">{purpose}</p>
    {front ? !hidePrompt && <div className="bristol-front">
      <p>Retrouve la formule, puis nomme chaque symbole et son unité.</p>
      <button className="btn-primary" onClick={onTurn}><Eye size={17} />Retourner la fiche</button>
    </div> : <>
      <Equation content={item.content} active={active} />
      <dl className="symbol-key">
        {terms.map(([symbol, meaning, unit], i) => <div key={i} {...ink(i, active)}>
          <dt>{print ? <SymbolText symbol={symbol} /> :
            <button type="button" aria-pressed={i === active} aria-label={'Repérer ' + symbol + ' dans la formule'}
              onClick={() => setActive(i === active ? null : i)}>
              <SymbolText symbol={symbol} />
            </button>}</dt>
          <dd><span>{meaning}</span>{unit && <span className="symbol-unit">{unit}</span>}</dd>
        </div>)}
      </dl>
      {example && <p className="bristol-example"><strong>Exemple</strong> {example}</p>}
      {note && <p className="bristol-note"><Lightbulb size={17} aria-hidden="true" /><span><b>Mon mémo</b> {note}</span></p>}
      {print && !note && <div className="bristol-handwritten">Mon mémo</div>}
    </>}
    {children}
  </article>;
}

export function Calculation({ practice }) {
  const [second, setSecond] = useState(false);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [show, reveal] = useState(false);
  const input = useRef(null);
  const { task, unit, hint, correction, result } = second ? practice.transfer : practice;
  const correct = checkNumber(answer, result);
  function changeExercise() {
    setAnswer('');
    setChecked(false);
    reveal(false);
    setSecond(!second);
    input.current?.focus();
  }
  return <form className="formula-calc" onSubmit={e => { e.preventDefault(); setChecked(true); }}>
    <p className="formula-calc-heading">{second ? '2 / 2 · Changer de situation' : '1 / 2 · Appliquer la formule'}</p>
    <label htmlFor="formula-result">{task}</label>
    <div>
      <input id="formula-result" ref={input} type="text" inputMode={result < 0 ? 'text' : 'decimal'} autoComplete="off"
        className="input" placeholder="Ton résultat" value={answer} maxLength={24} aria-describedby="formula-unit"
        onChange={event => { setAnswer(event.target.value); setChecked(false); reveal(false); }} />
      <span id="formula-unit">{unit}</span>
      <button className="btn-primary">Vérifier <ArrowRight size={15}/></button>
    </div>
    <div role="status" aria-atomic="true">{checked && (correct === null
      ? 'Écris un nombre seul, avec une virgule ou un point si besoin.'
      : <p><strong>{correct ? 'Bien calculé.' : show ? 'Calcul détaillé.' : 'Reprends le calcul.'}</strong>
        {' '}{correct || show ? correction : hint}</p>)}</div>
    {checked && correct === false && !show && <div>
      <button className="study-tool" type="button" onClick={() => { input.current?.focus(); input.current?.select(); }}>Réessayer</button>
      <button className="study-tool" type="button" onClick={() => reveal(true)}>Voir le calcul détaillé</button>
    </div>}
    {checked && (correct || show) && <button type="button" className="study-tool" onClick={changeExercise}>
      {second ? 'Reprendre le premier calcul' : 'Essayer le deuxième calcul'} <ArrowRight size={15}/>
    </button>}
  </form>;
}

export function Rating({ current, onRate, reviewing = false }) {
  return <div className="formula-rating" role="group" aria-label="Ma mémorisation">
    <button aria-pressed={reviewing ? undefined : current === 'review'} onClick={() => onRate('review')}><RotateCcw size={15}/> À revoir</button>
    <button aria-pressed={reviewing ? undefined : current === 'known'} onClick={() => onRate('known')}><Check size={17}/> Je la sais{reviewing && <ArrowUpRight size={14}/>}</button>
  </div>;
}
