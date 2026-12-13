import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb } from 'lucide-react';
import { evidenceDocs } from '../../data/synthesis/work';

export function StepHead({ title, children }) {
  return <div className="syn-step-head"><h2>{title}</h2><p>{children}</p></div>;
}

export function StepLinks({ prev, next, label, disabled, children }) {
  return <div className="syn-step-links">
    {prev && <button className="study-tool" onClick={prev}><ArrowLeft size={15}/>Retour</button>}
    {children}
    {next && <button className="btn-primary" onClick={next} disabled={disabled}>{label}<ArrowRight size={16}/></button>}
  </div>;
}

export function Understand({ item, work, update, go }) {
  const { choice } = work;
  const correct = choice === item.target;
  return <>
    <StepHead title="Qu’attend-on de toi ?">Choisis la reformulation qui couvre toute la consigne.</StepHead>
    <div role="group" aria-label="Reformulations" className="syn-choices">
      {item.choices.map(([text], i) => <button key={text} aria-pressed={i === choice} onClick={() => update({ choice: i })}>
        <span aria-hidden="true">{i === choice && correct ? <Check size={17}/> : 'ABC'[i]}</span>{text}
      </button>)}
    </div>
    {choice >= 0 && <div className="syn-note" data-topic={correct ? 'lagoon' : 'rust'} role="status">
      <strong>{correct ? 'C’est bien la demande.' : 'Relis la consigne.'}</strong> {item.choices[choice][1]}
    </div>}
    <details className="syn-tip">
      <summary><Lightbulb size={16} aria-hidden="true"/>Comprendre les verbes de la consigne</summary>
      <dl>{item.verbs.map(([verb, hint]) => <div key={verb}><dt>{verb}</dt><dd>{hint}</dd></div>)}</dl>
    </details>
    <label className="syn-label" htmlFor="syn-goal">Avec mes mots, je dois…</label>
    <textarea id="syn-goal" rows="2" maxLength="900" value={work.goal} placeholder="À qui dois-je répondre et sur quoi ?"
      onChange={event => update({ goal: event.target.value })}/>
    <StepLinks next={() => go(1)} label="Choisir mes preuves" disabled={!correct}/>
  </>;
}

export function DocLinks({ item, index, show }) {
  return <span className="syn-doc-links">{evidenceDocs(item, index).map(n =>
    <button className="syn-doc-link" key={n} onClick={event => show(n, event.currentTarget)} title={'Relire le document ' + n}>
      <BookOpen size={13} aria-hidden="true"/>Doc. {n}
    </button>)}</span>;
}

export function Evidence({ item, work, update, go, show }) {
  const { kept, checked } = work;
  const isMatch = (slot, i) => (slot >= 0) === kept.includes(i);
  const matched = item.facts.every(([, , s], i) => isMatch(s, i));
  const toggle = i => update({
    kept: kept.includes(i) ? kept.filter(n => n !== i) : [...kept, i],
    checked: false, sorted: false,
  });
  return <>
    <StepHead title="Quels faits garder ?">Lis les documents et vérifie les calculs proposés. Coche les éléments utiles pour répondre à la question. Un fait peut être exact et secondaire.</StepHead>
    {work.goal && <p className="syn-goal">{work.goal}</p>}
    <div className="syn-facts">
      {item.facts.map(([n, line, slot, why], i) => {
        const used = kept.includes(i);
        const match = isMatch(slot, i);
        const tag = slot < 0 ? (used ? 'À écarter ici' : 'Secondaire') : used ? 'À conserver' : 'À considérer aussi';
        return <div key={line} className="syn-fact" data-kept={used}>
          <div className="syn-fact-line">
            <label><input type="checkbox" checked={used} onChange={() => toggle(i)}/><span>{line}</span></label>
            <DocLinks item={item} index={i} show={show}/>
          </div>
          {checked && <div className="syn-note" data-topic={match ? 'lagoon' : 'rust'}>
            <h4>{tag}</h4>{why}
          </div>}
        </div>;
      })}
    </div>
    <div className="syn-facts-summary" role="status">
      {checked ? matched ? 'Ta sélection réunit les arguments essentiels de la proposition de correction.' :
        'Compare ta sélection aux explications ci-dessus. Tu peux modifier tes choix ou défendre un autre tri.' :
        kept.length + (kept.length > 1 ? ' éléments sélectionnés' : ' élément sélectionné')}
    </div>
    <StepLinks prev={() => go(0)} next={checked && kept.length ? () => go(2) : null} label="Construire mon plan">
      {!checked && <button className="btn-primary" disabled={!kept.length} onClick={() => update({ checked: true })}>Vérifier mon choix</button>}
      {checked && !matched && <button className="study-tool" onClick={() => update({
        kept: item.facts.flatMap(([, , s], i) => s >= 0 ? [i] : []), sorted: false,
      })}>Utiliser le tri proposé</button>}
    </StepLinks>
  </>;
}

export function Plan({ item, work, update, go, show }) {
  const { kept, slots, sorted, ideas } = work;
  const change = (i, value) => update({ slots: slots.map((slot, j) => i === j ? Number(value) : slot), sorted: false });
  const putInOrder = () => update({ slots: item.facts.map(([, , slot]) => slot) });
  const ready = kept.length > 0 && kept.every(i => slots[i] >= 0);
  const other = kept.some(i => slots[i] !== item.facts[i][2]);
  return <>
    <StepHead title="Une idée par argument">Place tes preuves dans un plan, puis écris une phrase par idée. Pour chaque chiffre, demande-toi ce qu’il permet de conclure.</StepHead>
    {!kept.length ? <button className="btn-secondary mt-4" onClick={() => go(1)}>Sélectionner mes preuves</button> :
      <div className="syn-sort">
        <h3>Où utiliser chaque preuve ?</h3>
        {item.facts.map(([n, line, slot, why], i) => !kept.includes(i) ? null : <div key={line}>
          <label htmlFor={'syn-slot-' + i}>{line}</label>
          <div><select id={'syn-slot-' + i} value={slots[i]} onChange={event => change(i, event.target.value)}>
            <option value="-1">Choisir une idée</option>
            {item.plan.map(([heading], j) => <option value={j} key={heading}>{j + 1}. {heading}</option>)}
          </select><DocLinks item={item} index={i} show={show}/></div>
          {sorted && <div className="syn-note" data-topic={slots[i] === slot ? 'lagoon' : 'umber'}>
            <h4>{slot < 0 ? 'Détail secondaire' : 'Place proposée · ' + item.plan[slot][0]}</h4>{why}
          </div>}
        </div>)}
        {!sorted && <button className="btn-secondary" disabled={!ready} onClick={() => update({ sorted: true })}>Comparer mon plan</button>}
        {sorted && <p className="syn-facts-summary" role="status">{other ?
          'Un autre ordre est possible. Vérifie le lien de chaque preuve avec ton idée.' : 'Ton regroupement correspond au plan proposé.'}</p>}
        {sorted && other && <button className="study-tool" onClick={putInOrder}>Reprendre les regroupements proposés</button>}
      </div>}
    <div className="syn-outline">
      {item.plan.map(([title, tip, start], i) => <section key={title}>
        <label htmlFor={'syn-idea-' + i}>{i + 1}. {title}</label>
        <p>{tip}</p>
        <ul>{item.facts.map(([n, text], j) => kept.includes(j) && slots[j] === i &&
          <li key={j}>Doc. {n} · {text}</li>)}</ul>
        <textarea id={'syn-idea-' + i} rows="3" maxLength="1350" value={ideas[i]}
          onChange={e => update({ ideas: ideas.map((a, j) => i === j ? e.target.value : a) })}/>
        <details><summary>Une amorce de phrase</summary><p>{start}</p></details>
      </section>)}
    </div>
    <StepLinks prev={() => go(1)} next={() => go(3)} label="Rédiger mon paragraphe"/>
  </>;
}
