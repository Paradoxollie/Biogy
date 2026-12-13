import React, { useId, useState } from 'react';
import { ChevronDown, Download, NotebookPen } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { courseIndex } from '../data/courseIndex';
import { readingQuestions as questions } from '../data/readingQuestions';
import { taskProgress } from '../data/progressSummary';
import { useProgress } from '../context/ProgressContext';
import CompletedStep from './CompletedStep';
import SyncStatus from './SyncStatus';
import { useAuth } from '../context/AuthContext';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';

export default function ScienceReadingSheet({ article, publicationDate, lesson }) {
  const { userInfo } = useAuth();
  const storageKey = studentStorageKey(userInfo, 'biogy:veille:fiche:' + article.link);
  return <ReadingSheet key={storageKey || 'temporaire'} article={article} storageKey={storageKey} lesson={lesson} publicationDate={publicationDate} />;
}

function ReadingSheet({ article, storageKey, publicationDate, lesson }) {
  const id = useId();
  const { hash } = useLocation();
  const { track, records, task } = useProgress();
  const course = lesson && courseIndex.find(item => item.id === lesson);
  const studyKey = 'reading:' + lesson;
  const marked = course ? records[studyKey]?.marked || [] : [];
  const work = course && task?.lesson === lesson ? taskProgress(task, records) : null;
  const assigned = work?.steps.find(s => s.id === 'reading');
  const [open, setOpen] = useState(Boolean(course && hash === '#fiche-' + lesson));
  const [answers, setAnswers] = useState(() => {
    const saved = readStorage(storageKey, {});
    return Object.fromEntries(questions.map(({ key }) => [key, typeof saved?.[key] === 'string' ? saved[key] : '']));
  });
  const [storageFailed, setStorageFailed] = useState(false);

  function update(key, value) {
    if (course && Boolean(answers[key].trim()) !== Boolean(value.trim())) {
      track({ key: studyKey, index: questions.findIndex(item => item.key === key), checked: Boolean(value.trim()) });
    }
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
      <div className="flex flex-wrap items-center justify-between gap-x-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-biogy-800">
        <NotebookPen size={16} aria-hidden="true" /> Ma fiche de lecture{marked.length > 0 && ' · ' + marked.length + '/' + questions.length}
        <ChevronDown size={15} aria-hidden="true" className={open ? 'rotate-180' : ''} />
      </button>
      {course && <Link to={course.path + '#fiche-lecture'} className="inline-flex min-h-10 items-center text-sm font-medium text-biogy-800 underline underline-offset-4">Cours associé · {course.code}<span className="sr-only"> {course.title}</span></Link>}
      </div>
      <div id={id} hidden={!open} className="pb-2 pt-1">
        <p className="text-sm leading-6 text-ink-600">Lis le document original avant de répondre. Tu peux conserver ta fiche au format texte.</p>
        {course && <p className="mt-2 text-sm leading-6 text-ink-700">Le suivi indique les questions renseignées. Tes textes restent dans ce navigateur.</p>}
        {questions.map(({ key, label, help }, index) => (
          <div key={key} className="mt-4">
            <label htmlFor={id + key} className="block font-semibold text-ink-900">{index + 1}. {label}</label>
            <p id={id + key + '-aide'} className="my-1 text-sm leading-6 text-ink-600">{help}</p>
            {marked.includes(index) && !answers[key] && <p className="mb-1 text-sm leading-6 text-biogy-800">Réponse déjà rédigée. Le texte est resté sur l’appareil utilisé.</p>}
            <textarea id={id + key} aria-describedby={id + key + '-aide'} rows={2} value={typeof answers[key] === 'string' ? answers[key] : ''} onChange={event => update(key, event.target.value)} className="w-full rounded-frame border border-ink-300 bg-paper-50 px-3 py-2 leading-6 text-ink-900" />
          </div>
        ))}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-secondary min-h-10" onClick={download}><Download size={15} aria-hidden="true" /> Télécharger la fiche</button>
          {course && <SyncStatus />}
          <span className="text-xs leading-5 text-ink-600">{storageFailed ? 'L’enregistrement local est indisponible. Télécharge ta fiche pour la conserver.' : 'Tes réponses sont conservées sur cet appareil lorsque son stockage est disponible.'}</span>
        </div>
        {assigned?.done && <CompletedStep work={work} />}
      </div>
    </div>
  );
}
