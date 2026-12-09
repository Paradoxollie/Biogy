import React, { useId, useState } from 'react';
import { ChevronDown, Download, NotebookPen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';

const questions = [
  { key: 'source', label: 'Qui parle et de quel document s’agit-il ?', help: 'Identifie l’auteur ou l’organisme, la date si elle est indiquée, et la nature du document (étude, entretien, dossier…).' },
  { key: 'preuve', label: 'Quel élément appuie l’idée principale ?', help: 'Reformule une affirmation et relève un chiffre avec son unité, une observation ou une référence précise.' },
  { key: 'limite', label: 'Jusqu’où peut-on conclure ?', help: 'Précise une limite des données ou une question ouverte, puis fais le lien avec une notion de STL.' },
];

export default function ScienceReadingSheet({ article, publicationDate }) {
  const { userInfo } = useAuth();
  const storageKey = studentStorageKey(userInfo, 'biogy:veille:fiche:' + article.link);
  return <ReadingSheet key={storageKey || 'temporaire'} article={article} storageKey={storageKey} publicationDate={publicationDate} />;
}

function ReadingSheet({ article, storageKey, publicationDate }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState(() => {
    const saved = readStorage(storageKey, {});
    return Object.fromEntries(questions.map(({ key }) => [key, typeof saved?.[key] === 'string' ? saved[key] : '']));
  });
  const [storageFailed, setStorageFailed] = useState(false);

  function update(key, value) {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    setStorageFailed(!writeStorage(storageKey, next));
  }

  function download() {
    const body = [
      'Fiche de lecture scientifique', article.title, article.source, article.link,
      publicationDate && 'Date de publication : ' + publicationDate,
      '', ...questions.flatMap(({ key, label }) => [label, answers[key]?.trim() || 'À compléter', '']),
    ].filter(line => line !== null && line !== undefined).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', body], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    const slug = article.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    link.download = 'fiche-lecture-' + (slug || 'biogy') + '.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mt-4 border-t border-surface-line pt-2">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-biogy-800">
        <NotebookPen size={16} aria-hidden="true" /> Ma fiche de lecture
        <ChevronDown size={15} aria-hidden="true" className={open ? 'rotate-180' : ''} />
      </button>
      <div id={id} hidden={!open} className="pb-2 pt-1">
        <p className="text-sm leading-6 text-ink-600">Lis le document original avant de répondre. Tu peux conserver ta fiche au format texte.</p>
        {questions.map(({ key, label, help }) => (
          <div key={key} className="mt-4">
            <label htmlFor={id + key} className="block font-semibold text-ink-900">{label}</label>
            <p id={id + key + '-aide'} className="my-1 text-sm leading-6 text-ink-600">{help}</p>
            <textarea id={id + key} aria-describedby={id + key + '-aide'} rows={2} value={typeof answers[key] === 'string' ? answers[key] : ''} onChange={event => update(key, event.target.value)} className="w-full rounded-frame border border-ink-300 bg-paper-50 px-3 py-2 leading-6 text-ink-900" />
          </div>
        ))}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-secondary min-h-10" onClick={download}><Download size={15} aria-hidden="true" /> Télécharger la fiche</button>
          <span className="text-xs leading-5 text-ink-600">{storageFailed ? 'L’enregistrement local est indisponible. Télécharge ta fiche pour la conserver.' : 'Tes réponses sont conservées sur cet appareil lorsque son stockage est disponible.'}</span>
        </div>
      </div>
    </div>
  );
}
