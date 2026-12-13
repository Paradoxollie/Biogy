import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Maximize, Minimize } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { newAttempt } from '../../services/progress';
import { figureChecks } from '../../data/figureChecks';
import { ReadingQuestion } from './ModelControls';

export default function FigurePractice({ lessonId, children, assigned, next }) {
  const { records, track } = useProgress();
  const key = 'figure:' + lessonId;
  const item = figureChecks[lessonId];
  const row = records[key];
  const passed = row?.last === 1;
  const [selection, setSelection] = useState(null);
  const [attempted, setAttempted] = useState(null);
  const [repeat, setRepeat] = useState(false);
  const radioGroup = useId();
  const stage = useRef(null);
  const [presenting, setPresenting] = useState(false);
  const [question, setQuestion] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  useEffect(() => {
    function fullscreenChange() {
      const active = document.fullscreenElement === stage.current;
      setPresenting(active);
      setQuestion(false);
      if (active) stage.current.scrollTop = 0;
    }
    document.addEventListener('fullscreenchange', fullscreenChange);
    return () => document.removeEventListener('fullscreenchange', fullscreenChange);
  }, []);
  if (!item) return children;

  async function toggleScreen() {
    setFullscreenError(false);
    try {
      if (document.fullscreenElement === stage.current) await document.exitFullscreen();
      else await stage.current.requestFullscreen();
    } catch { setFullscreenError(true); }
  }
  function touch(event) {
    if (!row && event.target.closest('button, input, select')) track({ key, open: true });
  }
  function submit(event) {
    event.preventDefault();
    if (selection === null) return;
    if (!passed) track({ key, attempt: newAttempt(), answers: [selection] });
    setAttempted(selection);
    if (selection === item.answer) setRepeat(false);
  }

  return <div className="figure-practice" ref={stage} data-question={presenting && question || undefined}>
    {document.fullscreenEnabled && <div className="figure-present no-print">
      {presenting && <>
        <strong>{item.title}</strong>
        <button type="button" aria-pressed={question} onClick={() => {
          setQuestion(!question);
          stage.current.scrollTop = 0;
        }}>{question ? 'Retour au modèle' : 'Poser la question'}</button>
      </>}
      <button type="button" onClick={toggleScreen}>{presenting
        ? <><Minimize size={16} />Quitter le plein écran</> : <><Maximize size={16} />Plein écran</>}</button>
      {fullscreenError && <p role="alert">Le navigateur a refusé le plein écran.</p>}
    </div>}
    <div className="figure-intro hidden">
      <h2 className="font-display">{item.title}</h2>
      <p>{item.paper}</p>
    </div>
    <div className="figure-visual" onClickCapture={touch} onChangeCapture={touch}>
      <ReadingQuestion.Provider value={presenting && question}>{children}</ReadingQuestion.Provider>
      {presenting && question && <p className="projected-data no-print">{item.paper}</p>}
    </div>
    {presenting && question && <section aria-label="Question à la classe" className="projected-question no-print">
      <h3 className="font-display">{item.question}</h3>
      <ol>{item.choices.map(choice => <li key={choice}>{choice}</li>)}</ol>
      <details>
        <summary>Afficher la correction</summary>
        <p><strong>{item.choices[item.answer]}</strong> · {item.feedback[item.answer]}</p>
      </details>
    </section>}
    <div className="figure-transfer no-print">
      {passed && !repeat ? <div>
        <p className="flex items-center gap-2 font-semibold text-biogy-800" role="status">
          <Check size={18} aria-hidden="true" />
          {row.attempts === 1 ? 'Réponse juste au premier essai' : 'Réponse juste en ' + row.attempts + ' essais'}
        </p>
        <details className="mt-1.5" open={attempted === item.answer}>
          <summary className="cursor-pointer py-2 font-medium">{item.question}</summary>
          <p className="leading-6">{item.feedback[item.answer]}</p>
          <button type="button" className="mt-2 min-h-11 font-medium text-biogy-800 underline underline-offset-4"
            onClick={() => { setRepeat(true); setSelection(null); setAttempted(null); }}>Refaire sans changer mon résultat</button>
        </details>
      </div> : <details open={assigned || Boolean(row) || repeat}>
        <summary>
          <ChevronDown size={18} aria-hidden="true" />
          {assigned ? 'Travail de la classe' : 'À toi de lire la figure'}
          {row?.attempts && !passed ? ' · À reprendre' : ''}
        </summary>
        <form onSubmit={submit}>
          <fieldset>
            <legend>{item.question}</legend>
            {item.choices.map((choice, index) => <label key={index}>
              <input type="radio" name={radioGroup} checked={selection === index} value={index}
                onChange={() => { setSelection(index); setAttempted(null); }} />
              <span>{choice}</span>
            </label>)}
          </fieldset>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="submit" className="btn-primary" disabled={selection === null || attempted === selection}>Vérifier</button>
            <p className="text-sm text-ink-600">{repeat ? 'Essai libre' : 'Sans effet sur le score du quiz'}</p>
          </div>
          <div role="status">{attempted !== null && <p className="mt-3 leading-6">
            <strong>Essaie encore. </strong>{item.feedback[attempted]}
          </p>}</div>
        </form>
      </details>}
      {assigned && passed && next}
    </div>
    <div className="figure-question hidden print:block break-inside-avoid">
      <p className="font-semibold">{item.question}</p>
      <ol className="list-[upper-alpha] pl-5">{item.choices.map(choice => <li key={choice}>{choice}</li>)}</ol>
      <div className="figure-justify hidden">
        <p>Justifie ton choix en t’appuyant sur le document.</p>
        <div className="print-space" />
      </div>
      <div className="print-key">
        <strong>Réponse {String.fromCharCode(65 + item.answer)} · {item.choices[item.answer]}</strong>
        <p>{item.feedback[item.answer]}</p>
      </div>
    </div>
  </div>;
}
