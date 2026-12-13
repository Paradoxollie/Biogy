import React, { useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Clock3, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { synthesisUrl } from '../data/synthesisIndex';
import { dossiers, draftKey, hasWork, readWork, stages, studentText } from '../data/synthesis/work';
import { BackToReader, Reader, focusRegion, jumpReader } from './synthesis/Documents';
import { Breadcrumbs, Clock, DownloadSheet, PrintButton, SourceLinks, WorkActions, WorkStatus, WritingAssignment, useLocalWork, usePrintSheet } from './synthesis/Tools';
import { Understand, Evidence, Plan } from './synthesis/Guide';
import { Exemplar, Review, Write } from './synthesis/Writing';
import { SynthesisSheet } from './synthesis/Sheets';
import './topic-colors.css';
import './synthesis/synthesis.css';
import './synthesis/desk.css';

export default function SynthesisPage() {
  const { id } = useParams();
  const { userInfo, loadingAuth } = useAuth();
  const item = dossiers.find(entry => entry.id === id);
  if (!item) return <Navigate to={synthesisUrl()} replace/>;
  if (loadingAuth) return <p className="page py-12" role="status">Ouverture de ta copie…</p>;
  return <Desk key={(userInfo?._id || 'guest') + id} item={item}/>;
}

function Desk({ item }) {
  const { id, title, topic, documents } = item;
  const [params] = useSearchParams();
  const exam = id === 'bleu' && params.get('mode') === 'bac';
  const guided = !exam && params.get('mode') !== 'chrono';
  const { track, records } = useProgress();
  const { work, saved, update } = useLocalWork(draftKey(id), raw => readWork(item, raw));
  const { kind, print } = usePrintSheet();
  const [documentNumber, setDocument] = useState(documents[0].n);
  const [onlyKey, setOnlyKey] = useState(false);
  const [origin, remember] = useState(null);
  const [paperStep, setPaperStep] = useState(4);
  const question = useRef(null);
  const step = guided ? work.step : !work.handed ? 3 : paperStep;
  const key = 'synthese:' + id;
  const tracked = records[key]?.marked?.length;
  function go(next) {
    if (next === 4 && !work.handed) return;
    if (guided) update({ step: next }); else setPaperStep(next);
    remember(null);
    setOnlyKey(false);
    requestAnimationFrame(() => {
      const target = document.getElementById('syn-stage') || question.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'start' });
    });
  }
  function milestone(index) {
    track({ key, index, checked: true });
  }
  function handIn(paper) {
    update({ handed: true, paper, step: 4 });
    milestone(0);
    setPaperStep(4);
    remember(null);
    setOnlyKey(false);
    requestAnimationFrame(() => {
      document.getElementById('syn-stage')?.focus({ preventScroll: true });
      document.getElementById('syn-stage')?.scrollIntoView({ block: 'start' });
    });
  }
  const text = studentText(item, work);
  function restart() {
    update({ ...readWork(item), previous: text });
    remember(null);
    setOnlyKey(false);
    setPaperStep(4);
    setDocument(documents[0].n);
    question.current?.focus({ preventScroll: true });
    question.current?.scrollIntoView({ block: 'start' });
  }
  const show = (n, from) => { remember(from); jumpReader(n, setDocument); };
  const back = origin ? () => {
    if (origin.isConnected && origin.getClientRects().length) {
      origin.scrollIntoView({ block: 'center' });
      origin.focus({ preventScroll: true });
    } else focusRegion('syn-work');
    remember(null);
  } : null;
  const props = { work, update, item, go, handIn, guided, show, print, milestone };
  const Panel = [Understand, Evidence, Plan, Write, Review][step];
  const next = dossiers[dossiers.indexOf(item) + 1];
  return <div className="page syn syn-desk" data-topic={topic}>
    <div className="syn-screen">
      <Breadcrumbs/>
      <header className="syn-title">
        <div><p className="syn-kicker">{exam ? 'Bac blanc · Partie II · Q17' : item.skill}</p><h1>{title}</h1></div>
        <div className="syn-title-actions">
          {exam ? <Link className="study-tool" to="/bac/blanc">Retour à la partie I</Link> :
            guided ? <Link className="study-tool" to={synthesisUrl(id) + '?mode=chrono'}><Clock3 size={15}/> Essayer en 30 min</Link> :
              <Link className="study-tool" to={synthesisUrl(id)}>Retrouver le guide</Link>}
          <DownloadSheet id={id}/>
          <WritingAssignment id={id}/>
        </div>
      </header>
      <WorkStatus saved={saved}/>
      {!!tracked && !hasWork(work) && !work.previous && <p className="syn-hint">Tu as déjà déclaré {tracked}/3 étapes sur ce dossier. Retrouve ta copie dans le navigateur où tu l’as rédigée ou commence un nouvel essai ici.</p>}
      <section className="syn-prompt" ref={question} tabIndex="-1" id="syn-prompt" aria-label="Sujet">
        <div>
          <p className="syn-context">{item.context}</p>
          <p>{item.prompt}</p>
          <p className="syn-hint">Données simulées{id === 'bleu' && ' · Documents 5 à 7 du bac blanc'}</p>
        </div>
        {!guided && <Clock key={exam ? 'bac-blanc' : id} id={exam ? 'bac-blanc' : id} minutes={exam ? 180 : 30}/>}
      </section>
      <div id="syn-stage" className="syn-stage" tabIndex="-1">
        {guided ? <nav className="syn-tabs" aria-label="Étapes de rédaction">
          {stages.map((label, i) => <button key={label} onClick={() => go(i)}
            aria-label={(i + 1) + ' ' + label} aria-current={i === step ? 'step' : undefined}
            disabled={i === 4 && !work.handed} title={i === 4 && !work.handed ? 'Conserve ton premier jet pour le relire.' : label}>
            <span>{i + 1}</span>{' '}<span>{label}</span>
          </button>)}
        </nav> : <div className="syn-autonomy">
          <span>{exam ? 'Partie II · 30 min conseillées' : 'Essai en autonomie · 30 min'}</span>
          {work.handed && <a className="syn-inline" href="#syn-save">Faire un nouvel essai</a>}
        </div>}
      </div>
      <div className={'syn-desk-grid' + (step !== 1 ? ' syn-start' : '')}>
        <Reader documents={documents} n={documentNumber} onChange={setDocument} back={back}>
          <details className="syn-reminder"><summary>Relire la consigne</summary><p>{item.prompt}</p></details>
        </Reader>
        <div id="syn-work" className="syn-work" tabIndex="-1">
          <BackToReader/>
          <Panel {...props}/>
          {work.revised && step === 4 && <div className="syn-finish">
            <p className="syn-confirm"><Check size={17}/>Dossier travaillé</p>
            {next ? <Link className="syn-inline" to={synthesisUrl(next.id)}>Passer au dossier suivant <ArrowRight size={16}/> {next.title}</Link> :
              <Link className="syn-inline" to="/progression">Retrouver ma progression</Link>}
          </div>}
        </div>
      </div>
      <div id="syn-save">
        <WorkActions name={'synthese-' + id} text={text} previous={work.previous} canReset={hasWork(work)} onReset={restart}>
          <PrintButton print={print}>Imprimer le sujet vierge</PrintButton>
          {hasWork(work) && <PrintButton print={print} kind="copy">Imprimer mon travail</PrintButton>}
        </WorkActions>
      </div>
      {step !== 4 && <details className="syn-read-only" open={onlyKey} onToggle={e => setOnlyKey(e.currentTarget.open)}>
        <summary>Consulter le corrigé seul, sans déclarer de travail</summary>
        <p>Pour préparer la séance ou corriger une copie papier. Pour t’entraîner, essaie d’abord de rédiger ta réponse.</p>
        {onlyKey && <Exemplar item={item} show={show} print={print}/>}
      </details>}
      <SourceLinks names={item.sources}/>
      <div className="syn-shortcuts">
        <Link to={synthesisUrl()}>Tous les dossiers</Link>
        {['pommes', 'lactose'].includes(id) && <Link to={'/bac?dossier=' + id}>Revoir les calculs du dossier court</Link>}
        <Link to="/bac/blanc"><FileText size={14} className="inline"/> Bac blanc complet</Link>
      </div>
    </div>
    <SynthesisSheet item={item} work={work} kind={kind}/>
  </div>;
}
