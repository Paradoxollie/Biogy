import React from 'react';
import { blueContext, blueDocuments, blueQuestions, blueSections, skills } from '../../data/synthesis/blueExam';
import { evidenceDocs, languageChecks, timings } from '../../data/synthesis/work';
import { Document } from './Documents';
import './sheets.css';

function Leaf({ children, page, title, mode, className = '' }) {
  return <section className={'syn-leaf ' + className}>
    <div className="syn-imprint"><strong>Biogy</strong><span>Terminale STL · {mode}</span><b>{page}</b></div>
    <h2>{title}</h2>
    {children}
  </section>;
}

function Blank({ rows }) {
  return <div className="syn-lines" aria-hidden="true">{Array.from({ length: rows }, (_, i) => <div key={i}/>)}</div>;
}

function Criteria({ item }) {
  return <div className="syn-sheet-check">
    <h3>Relecture · Argumentation et langue</h3>
    <ul>{[...item.checks, ...languageChecks.map(check => check[1])].map(check => <li key={check}>{check}</li>)}</ul>
  </div>;
}

function Material({ item }) {
  return <>
    <Leaf page="1 / 2" mode="Synthèse · Dossier" title={item.title} className={'syn-source-page syn-print-' + item.id}>
      <p className="syn-sheet-lead">{item.id === 'bleu' ? 'Une boisson bleue à la phycocyanine pâlit en vitrine. Quel emballage choisir ?' : item.context}</p>
      <p className="syn-question-print"><b>Consigne. </b>{item.prompt}</p>
      {item.documents.map(doc => <Document doc={{ ...doc, ...doc.short }} print key={doc.n}/>)}
      <p className="syn-small">Entraînement original Biogy · Données simulées · Temps indicatif de 30 min{item.id === 'bleu' && ' · Extrait du bac blanc, numérotation conservée'}</p>
    </Leaf>
    <Leaf page="2 / 2" mode="Synthèse · Brouillon et copie" title={item.title}>
      <p className="syn-id-line">Nom ou pseudo ____________________________________ &nbsp; Date ___________________</p>
      <p className="syn-question-print"><b>Objectif.</b> Reformule la demande avec tes mots avant de choisir tes preuves.</p>
      <Blank rows={2}/>
      <h3>Mes arguments au brouillon</h3>
      <table className="syn-planner">
        <thead><tr><th>Document et donnée utile</th><th>Ce que j’en déduis</th><th>Limite ou lien avec la question</th></tr></thead>
        <tbody>{[1, 2, 3].map(n => <tr key={n}><td/><td/><td/></tr>)}</tbody>
      </table>
      <h3>Ma synthèse</h3>
      <p className="syn-small">Rédige un seul paragraphe. Tu peux continuer au verso. Le nombre de lignes est libre.</p>
      <Blank rows={15}/>
      <p className="syn-small"><b>Dernière lecture.</b> Ai-je répondu à toute la question ? Ai-je expliqué les données, limité ma conclusion et vérifié la langue ?</p>
    </Leaf>
  </>;
}

function ModelLeaf({ item, exam = false }) {
  const offset = exam ? 2 : 0;
  const mode = exam ? 'Bac blanc · Corrigé de la partie II' : 'Synthèse · Corrigé commenté';
  return <>
    <Leaf page={offset + 1 + ' / ' + (offset + 2)} mode={mode} title={item.title}>
      <p className="syn-question-print"><b>{exam ? 'Q17. ' : 'Consigne. '}</b>{item.prompt}</p>
      <h3>Un paragraphe possible</h3>
      <p className="syn-model-print">{item.model.map(([, text], i) => <span key={i}><sup>{i + 1}</sup>{text} </span>)}</p>
      <h3>Comment la réponse est construite</h3>
      <ol className="syn-reasons">
        {item.model.map(([role, , proof, reason], i) => <li key={role}>
          <div><b>{i + 1}. {role}</b><span>Doc. {[...new Set(proof.flatMap(index => evidenceDocs(item, index)))].sort().join(', ')}</span></div>
          <p>{reason}</p>
        </li>)}
      </ol>
      <h3>Une phrase à retravailler</h3>
      <p><b>Premier essai.</b> {item.weak[0]}</p>
      <p><b>Après relecture.</b> {item.weak[1]}</p>
      <p className="syn-small">{item.weak[2]}</p>
      <p className="syn-sheet-sign">Autres choix recevables si le raisonnement est exact, étayé et adapté à la demande.</p>
    </Leaf>
    <Leaf page={offset + 2 + ' / ' + (offset + 2)} mode={mode} title="Du dossier au brouillon">
      <p>Pour chaque idée, retrouver la donnée dans le document puis formuler ce qu’elle permet de dire.</p>
      <div className="syn-fact-guide">
        {item.plan.map(([title], i) => <section key={title}>
          <h3>{i + 1}. {title}</h3>
          {item.facts.map(([, line, slot, why], j) => slot === i && <p key={j}><b>Doc. {evidenceDocs(item, j).join(', ')} · {line}</b> {why}</p>)}
        </section>)}
        <h3>Détails secondaires pour cette consigne</h3>
        {item.facts.map(([n, line, slot, why], i) => slot < 0 && <p key={i}><b>Doc. {n} · {line}</b> {why}</p>)}
      </div>
      <Criteria item={item}/>
      <p className="syn-sheet-sign">Grille formative Biogy · Données fictives · La langue s’apprécie sur l’ensemble de la copie.</p>
    </Leaf>
  </>;
}

function Personal({ item, work }) {
  return <section className="syn-personal-print">
    <h2>{item.title}</h2>
    <p>Biogy · Terminale STL · Ma synthèse</p>
    <p className="syn-question-print">{item.prompt}</p>
    {work.goal && <><h3>Ma reformulation</h3><p>{work.goal}</p></>}
    {work.ideas.some(Boolean) && <><h3>Mon plan</h3>{work.ideas.map((text, i) => text && <p key={i}>{i + 1}. {text}</p>)}</>}
    <h3>Mon premier jet</h3><p>{work.first || (work.paper ? 'Sur papier' : '—')}</p>
    {work.review.some(Boolean) && <>
      <h3>Ma relecture</h3>
      {[...item.checks, ...languageChecks.map(c => c[0])].map((check, i) =>
        <p key={check}><b>{work.review[i] === 'ok' ? 'Vérifié' : work.review[i] === 'edit' ? 'À revoir' : 'À vérifier'}</b> · {check}</p>)}
    </>}
    {work.final && <><h3>Ma nouvelle version</h3><p>{work.final}</p></>}
  </section>;
}

export function SynthesisSheet({ item, work, kind }) {
  return <div className="syn-sheet" data-sheet={kind}>
    {kind === 'key' ? <ModelLeaf item={item}/> : kind === 'copy' ? <Personal item={item} work={work}/> : <Material item={item}/>}
  </div>;
}

const parts = blueSections.map((section, i) => ({
  ...section, start: blueSections.slice(0, i).reduce((n, s) => n + s.questions.length, 1),
}));

function Questions({ page, answer = false }) {
  return <Leaf page={page + ' / ' + (answer ? 4 : 6)} className={answer ? 'syn-answers-print' : 'syn-questions-print'}
    mode={answer ? 'Bac blanc · Corrigé de la partie I' : 'Bac blanc · Partie I'}
    title={answer ? 'Éléments de correction · Q' + (page === 1 ? '1 à Q8' : '9 à Q16') :
      page === 1 ? 'Comment conserver le bleu ?' : 'Du signal à la décision'}>
    {!answer && (page === 1 ? <>
      <p className="syn-sheet-lead">Biochimie, biologie et biotechnologies · Durée 3 h · Sujet original Biogy · Données simulées</p>
      <p>{blueContext}</p>
      <p className="syn-question-print">Partie I, environ 2 h 30. Réponds sur une copie séparée, en numérotant tes réponses. Détaille les calculs avec leurs unités. Les documents 1 à 6 sont en pages 3 à 5. Garde environ 30 min pour la synthèse en page 6.</p>
    </> : <p className="syn-sheet-lead">Partie I, suite · Justifie chaque interprétation en reliant les valeurs à la question.</p>)}
    {parts.slice(2 * (page - 1), 2 * page).map(part => <section key={part.title}>
      <h3>{part.title}</h3>
      <p className="syn-small">Documents {part.docs.join(', ')}{!answer && ' · ' + part.minutes + ' min indicatives'}</p>
      {part.questions.map((q, i) => <div className="syn-paper-question" key={q.text}>
        <p><b>Q{part.start + i}. {q.skill}</b> {answer ? q.answer : q.text}</p>
        {answer && <p className="syn-small"><b>À vérifier.</b> {q.check}</p>}
      </div>)}
    </section>)}
    {!answer && page === 2 && <div className="syn-legend">
      <h3>Compétences travaillées</h3>
      <div>{Object.entries(skills).map(([code, label]) => <p key={code}><b>{code}</b> · {label}</p>)}</div>
      <p className="syn-small">La maîtrise de la langue compte pour 2 points sur 20 sur l’ensemble de l’écrit à partir de la session 2027.</p>
    </div>}
  </Leaf>;
}

function ExamMaterial({ item }) {
  return <>
    <Questions page={1}/><Questions page={2}/>
    {['Protéine et mesure optique', 'Dosage de la boisson', 'Couleur et critère de décision'].map((title, i) =>
      <Leaf key={title} page={i + 3 + ' / 6'} mode="Bac blanc · Documents" title={title} className="syn-paper-docs">
        {blueDocuments.slice(i * 2, 2 * i + 2).map(doc => <Document doc={doc} print key={doc.n}/>)}
      </Leaf>)}
    <Leaf page="6 / 6" mode="Bac blanc · Partie II" title="Faut-il tout changer ?">
      <p className="syn-sheet-lead">Question de synthèse · Durée indicative de 30 min</p>
      <Document doc={blueDocuments[6]} print/>
      <p className="syn-question-print"><b>Q17. C5</b> {item.prompt}</p>
      <p className="syn-small">Tu peux rédiger sur ta copie séparée ou utiliser l’espace ci-dessous. Le nombre de lignes est libre.</p>
      <Blank rows={15}/>
      <p className="syn-sheet-sign">Fin du sujet · Vérifie la numérotation, les unités et la rédaction de tes réponses.</p>
    </Leaf>
  </>;
}

export function ExamSheet({ kind, item, work, synthesis }) {
  return <div className="syn-sheet" data-sheet={kind}>
    {kind === 'key' ? <><Questions page={1} answer/><Questions page={2} answer/><ModelLeaf item={item} exam/></> :
      kind === 'copy' ? <>
        <section className="syn-personal-print">
          <h2>Comment conserver le bleu ?</h2>
          <p>Biogy · Bac blanc · Mes réponses à la partie I</p>
          {blueQuestions.map((q, i) => <div key={q.text}>
            <h4>Q{i + 1}. {q.text}</h4>
            <p>{work.answers[i].trim() || '—'}</p>
          </div>)}
        </section>
        <Personal item={item} work={synthesis}/>
      </> : <ExamMaterial item={item}/>}
  </div>;
}

export function MethodSheet() {
  return <div className="syn-sheet">
    <Leaf page="1 / 1" mode="Méthode · Synthèse" title="Du dossier au paragraphe">
      <p className="syn-sheet-lead">Entraînement à la partie II de l’écrit de biochimie, biologie et biotechnologies</p>
      <p>Au terme d’environ 2 h 30 d’analyse, rédige un paragraphe court qui répond à la consigne. Les durées ci-dessous sont une proposition. Adapte le plan à la question.</p>
      {timings.map(([time, title, tip]) => <section key={title}><h3>{time} · {title}</h3><p>{tip}</p></section>)}
      <h3>Un exemple pour passer du chiffre à l’argument</h3>
      <p>Deux gourdes contiennent au départ la même quantité d’eau à 80 °C. Placées dans les mêmes conditions, laquelle limite le refroidissement ?</p>
      <p className="syn-question-print"><b>Je relève.</b> Après deux heures, l’eau est à 62 °C dans B contre 48 °C dans A.<br/>
        <b>J’explique.</b> La baisse atteint 18 °C dans B et 32 °C dans A. B a donc mieux limité le refroidissement.<br/>
        <b>Je nuance.</b> Ce résultat vaut pour ces deux heures. Il reste à le vérifier sur une journée.</p>
      <h3>Les questions à me poser en relisant</h3>
      <ul className="syn-method-check">
        <li>Ai-je répondu à chaque verbe de la consigne et expliqué ce que prouve chaque donnée ?</li>
        {languageChecks.map(([label, text]) => <li key={label}><b>{label}.</b> {text}</li>)}
      </ul>
      <p className="syn-small">Session 2027 · La langue compte pour 2 points sur 20 sur l’ensemble de l’écrit. Le nombre de lignes est libre.</p>
      <p className="syn-sheet-sign">BO spécial n° 4 de 2026 · MENE2622647N et annexe · Fiche pédagogique Biogy</p>
    </Leaf>
  </div>;
}
