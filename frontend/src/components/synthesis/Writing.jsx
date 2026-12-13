import React, { useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Eye, EyeOff, PencilLine } from 'lucide-react';
import { connectors, countWords, differentText, languageChecks } from '../../data/synthesis/work';
import { relecture } from '../../data/synthesis/relecture';
import { DocLinks, StepHead, StepLinks } from './Guide';
import { DownloadSheet, PrintButton } from './Tools';

function WordCount({ text }) {
  const count = countWords(text);
  return <p className="syn-count">{count} mot{count > 1 ? 's' : ''} · Repère personnel</p>;
}

function Toolbox() {
  return <details className="syn-tip">
    <summary>Quel connecteur choisir ?</summary>
    <dl>{connectors.map(([goal, word, tip]) => <div key={goal}><dt>{goal} · « {word} »</dt><dd>{tip}</dd></div>)}</dl>
  </details>;
}

export function Write({ item, work, update, go, handIn, guided }) {
  const editor = useRef(null);
  const ownWords = work.ideas.map(text => text.trim()).filter(Boolean).join(' ');
  const canWrite = !work.handed;
  const text = work.first;
  function assemble() {
    const next = [text.trimEnd(), ownWords].filter(Boolean).join(' ');
    update({ first: next });
    editor.current?.focus();
    editor.current?.setSelectionRange(next.length, next.length);
  }
  return <>
    <StepHead title={work.handed ? 'Mon premier jet' : 'À toi de rédiger'}>
      {work.handed ? 'Cette version est conservée pour la comparaison. Tu peux la retravailler à l’étape de relecture.' :
        guided ? 'Compose un seul paragraphe. Enchaîne les idées et relie chaque chiffre à ce qu’il démontre.' :
          'Rédige ta réponse sans les aides du parcours. Le minuteur est facultatif. Ta copie reste ouverte à la fin du temps.'}
    </StepHead>
    {guided && canWrite && <>
      {work.goal && <p className="syn-goal">{work.goal}</p>}
      <details className="syn-tip">
        <summary>Retrouver mon plan et mes preuves</summary>
        <ol>{item.plan.map(([title], i) => <li key={title}>
          <strong>{i + 1}. {title}</strong>
          {work.ideas[i] && <p>{work.ideas[i]}</p>}
          {item.facts.map(([n, line], j) => work.kept.includes(j) && work.slots[j] === i &&
            <p key={j} className="syn-hint">Doc. {n} · {line}</p>)}
        </li>)}</ol>
        <button className="study-tool" onClick={() => go(2)}>Modifier mon plan</button>
      </details>
      <Toolbox/>
      {ownWords && !text.includes(ownWords) && text.length + ownWords.length < 7000 &&
        <button className="study-tool" onClick={assemble}><PencilLine size={15}/>{text.trim() ? 'Ajouter mes phrases à la fin' : 'Assembler mes phrases'}</button>}
    </>}
    {canWrite ? <>
      <label className="syn-label" htmlFor="syn-first">Mon paragraphe</label>
      <textarea className="syn-writing" id="syn-first" value={text} ref={editor} rows="11" maxLength="7000" lang="fr"
        onChange={event => update({ first: event.target.value, step: 3 })} placeholder="Écris ici ta réponse à la consigne."/>
      <WordCount text={text}/>
      <p className="syn-hint">Une fois le premier jet conservé, tu peux l’améliorer dans une deuxième version.</p>
      <StepLinks prev={guided ? () => go(2) : null} next={() => handIn(false)} label="Conserver et relire" disabled={!countWords(text)}/>
      <details className="syn-paper-option">
        <summary>J’ai rédigé ma réponse sur papier</summary>
        <p>Cette action déclare un premier jet sur papier dans ta progression. Garde ta feuille à côté pour la relecture.</p>
        <button className="btn-secondary" onClick={() => handIn(true)}>Confirmer mon travail sur papier</button>
      </details>
    </> : <>
      <FirstDraft work={work}/>
      <StepLinks prev={guided ? () => go(2) : null} next={() => go(4)} label="Retrouver ma relecture"/>
    </>}
  </>;
}

function InspectText({ text }) {
  const [open, show] = useState(false);
  const tokens = open ? relecture(text) : [];
  const found = key => tokens.some(token => token.kind === key);
  return <details className="syn-inspect" onToggle={event => show(event.currentTarget.open)}>
    <summary>Repérer les données et les connecteurs dans mon texte</summary>
    {open && <>
      <p className="syn-hint">Ces repères surlignent les chiffres et quelques expressions courantes. Ils ne vérifient ni les calculs ni le sens de ta réponse.</p>
      <p className="syn-ink">{tokens.map(({ kind, text: value }, i) => kind ?
        <mark key={i} data-pen={kind}>{value}</mark> : value)}</p>
      <ul>
        <li><mark data-pen="number">Valeurs</mark> {found('number') ?
          'Quelles valeurs soutiennent vraiment ta réponse ? Vérifie les unités, la date et les conditions comparées.' :
          'Aucun chiffre repéré. Quel résultat du dossier donnerait du poids à ta réponse ?'}</li>
        <li><mark data-pen="link">Liens</mark> {found('link') ?
          'Lis ce qui précède et ce qui suit un mot souligné. La deuxième idée explique-t-elle, complète-t-elle ou nuance-t-elle la première ?' :
          'Aucun des connecteurs proposés n’a été repéré. Vérifie le passage du résultat à ton interprétation.'}</li>
        {found('phrase') && <li><mark data-pen="phrase">Précision</mark> Peux-tu remplacer l’expression pointillée par le nom de la grandeur et le sens de la variation ?</li>}
      </ul>
    </>}
  </details>;
}

function FirstDraft({ work }) {
  return <div className="syn-manuscript">
    <h3>Mon premier jet{work.paper ? ' sur papier' : ''}</h3>
    {work.paper && <p>Relis ton paragraphe sur ta feuille.</p>}
    {work.first && <p>{work.first}</p>}
    {work.first && work.handed && <InspectText text={work.first}/>}
  </div>;
}

const markColors = ['lagoon', 'cobalt', 'iris', 'umber', 'berry', 'orchard'];

export function Exemplar({ item, show, print }) {
  const [sentence, choose] = useState(0);
  const [plain, setPlain] = useState(false);
  const [role, , proof, reason] = item.model[sentence];
  const analysis = useRef(null);
  const active = useRef(null);
  function read(i) {
    choose(i);
    requestAnimationFrame(() => {
      const el = analysis.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight * .72) {
        el.scrollIntoView({ block: 'center' });
        el.focus({ preventScroll: true });
      }
    });
  }
  return <section className="syn-exemplar">
    <div className="syn-model-head">
      <h3>Une réponse possible</h3>
      <button className="study-tool" onClick={() => setPlain(!plain)}>{plain ?
        <><Eye size={16}/>Afficher les annotations</> : <><EyeOff size={16}/>Lire sans annotations</>}</button>
    </div>
    {!plain && <p className="syn-hint">Choisis un passage pour voir d’où viennent les informations et comment l’auteur les utilise.</p>}
    <div className="syn-model">
      {plain ? <p>{item.model.map(([, text]) => text).join(' ')}</p> :
        <p>{item.model.map(([name, text], i) => <React.Fragment key={name}>
          <span role="button" tabIndex="0" ref={i === sentence ? active : null} className="syn-mark" data-topic={markColors[i]} aria-pressed={i === sentence}
            onClick={() => read(i)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); read(i); }
            }} aria-controls="syn-annotation" title={name}>
            <sup aria-hidden="true">{i + 1}</sup>{text}
          </span>{' '}
        </React.Fragment>)}</p>}
    </div>
    {!plain && <div className="syn-annotation" id="syn-annotation" data-topic={markColors[sentence]} ref={analysis} tabIndex="-1">
      <div className="syn-model-head">
        <p className="syn-kicker">{sentence + 1}/{item.model.length} · {role}</p>
        <div>
          <button aria-label="Passage précédent" disabled={!sentence} onClick={() => choose(sentence - 1)}><ChevronLeft size={17}/></button>
          <button aria-label="Passage suivant" disabled={sentence + 1 === item.model.length} onClick={() => choose(sentence + 1)}><ChevronRight size={17}/></button>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p>{reason}</p>
        <h4>Les informations utilisées</h4>
        <ul>{proof.map(i => {
          const [n, fact, , why] = item.facts[i];
          return <li key={i}>
            <DocLinks item={item} index={i} show={show}/> {fact}
            <details><summary>Du document à l’argument</summary><p>{why}</p></details>
          </li>;
        })}</ul>
      </div>
      <button className="study-tool" onClick={() => {
        active.current?.scrollIntoView({ block: 'center' });
        active.current?.focus({ preventScroll: true });
      }}>Retrouver ce passage dans la réponse</button>
    </div>}
    <div className="syn-weak">
      <h3>Une phrase à retravailler</h3>
      <div data-topic="rust"><p className="syn-kicker">Premier essai</p><p>{item.weak[0]}</p></div>
      <div data-topic="lagoon"><p className="syn-kicker">Après relecture</p><p>{item.weak[1]}</p></div>
      <p>{item.weak[2]}</p>
    </div>
    <div className="syn-launch">
      <DownloadSheet id={item.id} kind="key"/>
      <PrintButton print={print} kind="key">Imprimer le corrigé annoté</PrintButton>
    </div>
  </section>;
}

export function ReadingGrid({ item, work, update, milestone }) {
  const criteria = [...item.checks.map(text => ['', text]), ...languageChecks];
  const count = work.review.filter(Boolean).length;
  return <section className="syn-rubric" id="syn-rubric">
    <h3>Ma grille de relecture</h3>
    <p className="syn-hint">Pour chaque critère, indique où tu en es. Tu peux valider ta relecture même si des points restent à améliorer. Aucune note automatique.</p>
    {criteria.map(([name, text], i) => <React.Fragment key={text}>
      {i === 0 && <p className="syn-kicker">C5 · Construire la synthèse</p>}
      {i === item.checks.length && <p className="syn-kicker">C6 · Communiquer à l’écrit</p>}
      <fieldset>
        <legend>{name && <strong>{name}. </strong>}{text}</legend>
        <div>{[['ok', 'Vérifié'], ['edit', 'À revoir']].map(([value, label]) => <label key={value} data-topic={value === 'ok' ? 'lagoon' : 'rust'}>
          <input type="radio" name={'syn-check-' + i} value={value} checked={work.review[i] === value}
            onChange={() => update({ review: work.review.map((old, j) => i === j ? value : old) })}/>
          {label}
        </label>)}</div>
      </fieldset>
    </React.Fragment>)}
    <div className="syn-step-links">
      <p role="status">{count}/{criteria.length} critères relus</p>
      {work.reviewed ? <p className="syn-confirm"><Check size={17}/>Relecture déclarée</p> :
        <button className="btn-primary" disabled={count < criteria.length}
          onClick={() => { update({ reviewed: true }); milestone(1); document.getElementById('syn-rewrite')?.focus(); }}>Valider ma relecture<ArrowRight size={16}/></button>}
    </div>
    {work.review.includes('edit') && <div className="syn-note" data-topic="umber">
      <h4>Mes priorités de réécriture</h4><ul>{criteria.map(([name, text], i) => work.review[i] === 'edit' &&
        <li key={text}>{name || text}</li>)}</ul>
    </div>}
  </section>;
}

export function Review(props) {
  const { work, item, update, milestone, go, print } = props;
  const [reveal, toggle] = useState(false);
  const canDeclare = work.reviewed && (work.paper || (countWords(work.final) && differentText(work.first, work.final)));
  return <>
    <StepHead title="Relis et améliore ta copie">Repère d’abord ce qui manque. Compare ensuite les deux raisonnements et retravaille ta propre réponse.</StepHead>
    <FirstDraft work={work}/>
    <div className="syn-launch">
      <button className="btn-secondary" aria-expanded={reveal} aria-controls="syn-model" onClick={() => toggle(!reveal)}>
        {reveal ? 'Masquer le corrigé' : 'Comparer au corrigé annoté'}</button>
      <a className="syn-inline" href="#syn-rubric">Ma grille de relecture</a>
    </div>
    <div id="syn-model" hidden={!reveal}>{reveal && <Exemplar item={item} show={props.show} print={print}/>}</div>
    <ReadingGrid {...props}/>
    <section className="syn-rewrite">
      <label className="syn-label" htmlFor="syn-rewrite">Ma deuxième version</label>
      {work.first && <details>
        <summary>Relire mon premier jet</summary>
        <p>{work.first}</p>
        {!work.final && <button className="study-tool" onClick={() => { update({ final: work.first }); document.getElementById('syn-rewrite')?.focus(); }}>Le reprendre comme point de départ</button>}
      </details>}
      <textarea className="syn-writing" rows="10" id="syn-rewrite" lang="fr" maxLength="7000" value={work.final}
        placeholder={work.paper ? 'Tu peux aussi poursuivre sur ta feuille.' : 'Réécris ta réponse en tenant compte de ta relecture.'}
        onChange={e => update({ final: e.target.value, revised: false })}/>
      <WordCount text={work.final}/>
      {work.final.trim() && <InspectText text={work.final}/>}
      {!work.reviewed && <p className="syn-hint">Valide ta <a href="#syn-rubric" className="underline">grille de relecture</a> avant de terminer.</p>}
      {!work.paper && work.reviewed && work.final && !differentText(work.first, work.final) && <p className="syn-hint">Cette version reprend ton premier jet à l’identique. Modifie au moins une phrase.</p>}
      {work.revised && <div className="syn-note" role="status" data-topic="lagoon"><h4>Les trois étapes sont terminées.</h4>
        Relis les deux versions pour retrouver le changement qui a le plus amélioré ta réponse.
      </div>}
      <StepLinks prev={() => go(3)}>
        {!work.revised && <button className="btn-primary" disabled={!canDeclare} onClick={() => { update({ revised: true }); milestone(2); }}>
          <Check size={15}/>{work.paper && !work.final.trim() ? 'J’ai réécrit sur papier' : 'Terminer ma réécriture'}</button>}
        <PrintButton print={print} kind="copy">Imprimer ma copie</PrintButton>
      </StepLinks>
    </section>
  </>;
}
