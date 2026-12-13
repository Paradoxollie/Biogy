import React, { useEffect, useRef, useState } from 'react';
import { Printer, X } from 'lucide-react';

const formats = {
  quiz: [
    ['blank', 'Questionnaire vierge', 'La série complète avec les cases à cocher, sans score.'],
    ['key', 'Corrigé commenté', 'La réponse attendue et son explication pour chaque question.'],
  ],
  guide: [
    ['blank', 'Fiche élève', 'Les documents, les questions et de la place pour écrire.'],
    ['own', 'Avec mes réponses', 'Uniquement les textes enregistrés sur cet appareil.'],
    ['key', 'Propositions de correction', 'Les réponses proposées pour accompagner chaque activité.'],
  ],
  bilan: [
    ['blank', 'Fiche de révision', 'Le bilan, les exercices et la grille à compléter.'],
    ['key', 'Avec les corrigés', 'Les solutions sont ajoutées à la suite des exercices.'],
  ],
  cours: [
    ['blank', 'Cours illustré', 'Toutes les parties du cours et leurs illustrations.'],
    ['figure-blank', 'Figure à interpréter', 'Le visuel dans son état actuel, les données et une question à justifier.'],
    ['figure-key', 'Figure et correction', 'La même fiche avec la solution expliquée.'],
    ['case-blank', 'Copie à corriger', 'La réponse fictive avec un espace pour rédiger une correction.'],
    ['case-own', 'Copie avec ma rédaction', 'La réponse fictive et mon texte enregistré ici.'],
    ['case-key', 'Copie commentée', 'Le raisonnement détaillé et une proposition de rédaction.'],
  ],
};

// Le contenu est chargé à la demande. Lire les titres des sections affichées
// évite de télécharger la leçon une seconde fois dans la barre d’outils.
function availableSections(reader, guide) {
  const selector = guide ? '#lesson-panel-guide > section[id^="activite-"]' : '#lesson-panel-cours > section[id^="partie-"]';
  return Array.from(reader.querySelectorAll(selector), (element, i) => {
    const title = element.querySelector('header h2')?.textContent.trim();
    const questions = element.querySelectorAll('li[id^="question-"]');
    const numbers = questions.length ? [questions[0], questions[questions.length - 1]].map(q => 'Q' + q.id.slice(9)) : [];
    return {
      id: element.id,
      label: [i + 1, title].filter(Boolean).join(' · '),
      range: [...new Set(numbers)].join(' à '),
    };
  });
}

function resetPrint(reader) {
  if (!reader) return;
  delete reader.dataset.printMode;
  delete reader.dataset.printCase;
  delete reader.dataset.printFigure;
  delete reader.dataset.printSection;
  reader.querySelector('[data-print-current]')?.removeAttribute('data-print-current');
}

export default function PrintLesson({ title, tab }) {
  const box = useRef(null);
  const activePrint = useRef(0);
  const [mode, setMode] = useState('blank');
  const [preparing, setPreparing] = useState(false);
  const [message, setMessage] = useState('');
  const [sections, setSections] = useState([]);
  const [selection, setSelection] = useState('');
  const [hasFigure, setHasFigure] = useState(false);
  const choices = Object.keys(formats).includes(tab) ? formats[tab] : formats.cours;
  const guide = tab === 'guide';
  const singleCase = mode.startsWith('case-');
  const singleFigure = mode.startsWith('figure-');
  const selected = !singleCase && !singleFigure && sections.find(section => section.id === selection);

  useEffect(() => {
    const reader = box.current.closest('.lesson-reader');
    const reset = () => resetPrint(reader);
    window.addEventListener('afterprint', reset);
    return () => {
      reset();
      window.removeEventListener('afterprint', reset);
    };
  }, []);

  function open() {
    activePrint.current++;
    const reader = box.current.closest('.lesson-reader');
    resetPrint(reader);
    setHasFigure(Boolean(reader.querySelector('.figure-practice, [data-figure-loading]')));
    const list = guide || choices === formats.cours ? availableSections(reader, guide) : [];
    setSections(list);
    setSelection('');
    setMode('blank');
    setMessage('');
    setPreparing(false);
    box.current.showModal();
  }

  async function prepare(event) {
    event.preventDefault();
    const modal = box.current;
    const request = ++activePrint.current;
    const reader = modal.closest('.lesson-reader');
    if (!reader.querySelector('[role="tabpanel"]:not([hidden])') && reader.querySelector('[role="status"], [role="alert"]')) {
      setMessage('Le contenu est en cours de chargement. Réessaie dans un instant.');
      return;
    }
    setPreparing(true);
    const scope = selected ? reader.querySelector('#' + selected.id) : reader;
    if (!scope) {
      setPreparing(false);
      setMessage('La leçon a changé. Ferme ce menu puis choisis la partie à imprimer.');
      return;
    }
    if (!singleCase && scope.querySelector('[data-figure-loading]')) {
      setPreparing(false);
      setMessage('La figure doit être chargée pour imprimer ce document. Réessaie dans un instant.');
      return;
    }
    const images = singleCase || singleFigure ? [] : Array.from(scope.querySelectorAll('.lesson-print-figure img'));
    const loaded = await Promise.allSettled(images.map(image => {
      image.loading = 'eager';
      return image.decode();
    }));
    await document.fonts.ready;
    if (!modal.open || !modal.isConnected || activePrint.current !== request) return;
    setPreparing(false);
    if (loaded.some(item => item.status === 'rejected')) {
      setMessage('Une illustration manque. Vérifie ta connexion puis réessaie.');
      return;
    }
    if (singleCase) reader.dataset.printCase = 'true';
    if (singleFigure) reader.dataset.printFigure = 'true';
    if (selected) {
      reader.dataset.printSection = selected.id;
      scope.dataset.printCurrent = 'true';
    }
    reader.dataset.printMode = mode.replace(/^(case|figure)-/, '');
    modal.close();
    window.print();
  }

  return <>
    <button type="button" className="study-tool" onClick={open} aria-haspopup="dialog" aria-label="Imprimer" title="Imprimer">
      <Printer size={16} /><span className="hidden sm:inline">Imprimer</span>
    </button>
    <dialog className="print-lesson-menu" ref={box} aria-labelledby="print-lesson-title"
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <form onSubmit={prepare}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-medium" id="print-lesson-title">Préparer l’impression</h2>
          <button type="button" aria-label="Fermer" className="grid h-11 w-11 shrink-0 place-items-center rounded-card hover:bg-paper-200" onClick={() => box.current.close()}><X size={19} /></button>
        </div>
        <p className="mb-5 text-sm text-ink-600">{title}</p>
        {sections.length > 1 && !singleCase && !singleFigure && <div className="mb-4 text-sm">
          <label htmlFor="print-scope" className="font-semibold">{guide ? 'Activités à imprimer' : 'Parties à imprimer'}</label>
          <select className="input mt-2 w-full min-w-0 max-w-full truncate text-sm" disabled={preparing}
            id="print-scope" value={selection} onChange={event => setSelection(event.target.value)}>
            <option value="">{guide ? 'Toutes les activités' : 'Tout le cours'}</option>
            {sections.map(section => <option value={section.id} key={section.id}>{section.label}</option>)}
          </select>
          {selected && <p className="mt-2 leading-5 text-ink-700" role="status">{selected.label}{selected.range && ' · ' + selected.range}</p>}
        </div>}
        <fieldset className="grid min-w-0 gap-2" disabled={preparing}>
          <legend className="sr-only">Version à imprimer</legend>
          {choices.filter(([value]) => hasFigure || !value.startsWith('figure-')).map(([value, name, description]) => <label key={value} className="flex cursor-pointer items-start gap-3 rounded-card border border-surface-line px-4 py-3 text-sm">
            <input type="radio" name="version" value={value} checked={mode === value} onChange={() => setMode(value)} className="mt-1 h-4 w-4 shrink-0 accent-biogy-700" />
            <span><strong className="font-semibold">{name}</strong><span className="mt-1 block leading-5 text-ink-600">{description}</span></span>
          </label>)}
        </fieldset>
        {message && <p role="alert" className="mt-3 text-sm text-accent-800">{message}</p>}
        <button type="submit" className="btn-primary mt-5 w-full" disabled={preparing}>
          <Printer size={16} />{preparing ? 'Préparation en cours…' : 'Ouvrir l’impression'}
        </button>
      </form>
    </dialog>
  </>;
}
