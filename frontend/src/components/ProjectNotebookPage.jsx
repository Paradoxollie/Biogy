import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Printer } from 'lucide-react';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { notebookKey, personalProjectKey } from '../data/projectNotebook';
import { formatted, measurements } from '../data/notebookData';
import { useProgress } from '../context/ProgressContext';
import SyncStatus from './SyncStatus';
import ProjectChart from './ProjectChart';
import TableViewport from './ui/TableViewport';
import './projectNotebook.css';

const criteria = [
  'Ma question indique le facteur étudié et la grandeur mesurée.',
  'J’explique le rôle de la comparaison et des répétitions.',
  'J’indique l’origine des mesures et je cite deux valeurs comparables.',
  'Je relie ma conclusion aux résultats et je précise une limite.',
  'À l’oral, je présente une figure ou un tableau et je réponds à une objection.',
];

function WritingField({ id, label, help, value, onChange, compact = false }) {
  return (
    <div className="notebook-field">
      <label htmlFor={id} className="block font-semibold text-ink-900">{label}</label>
      {help && <p id={`${id}-aide`} className="mt-1 text-sm leading-6 text-ink-600">{help}</p>}
      <textarea id={id} aria-describedby={help ? `${id}-aide` : undefined} value={value}
        onChange={event => onChange(id, event.target.value)} rows={compact ? 1 : 3}
        className="no-print mt-2 w-full resize-y rounded-frame border border-ink-300 bg-paper-50 px-3 py-2 leading-6 text-ink-900" />
      <div className={`notebook-print-text ${compact ? 'compact' : ''}`}>{value}</div>
    </div>
  );
}

function MeasurementTable({ source, rows, update }) {
  return (
    <TableViewport label="Mesures du carnet de projet">
    <table className="notebook-measures mt-3 w-full table-fixed border-collapse text-sm">
      <caption className="mb-2 text-left font-semibold">{source === 'simule' ? 'Données simulées de secours' : 'Mesures de la classe'} · Absorbance (sans unité)</caption>
      <thead><tr className="border-y border-surface-line bg-paper-50">
        <th scope="col" className="w-[30%] px-1 py-2 text-left">Condition et temps</th>
        {[1, 2, 3].map(n => <th scope="col" key={n} className="px-1 py-2"><span className="sm:hidden" aria-label={`Portion ${n}`}>P{n}</span><span className="hidden sm:inline">Portion {n}</span></th>)}
        <th scope="col" className="w-[21%] px-1 py-2">Moyenne</th>
      </tr></thead>
      <tbody>{rows.map(condition => {
        const { numbers, values } = condition;
        return (
          <tr key={condition.id} className="border-b border-surface-line">
            <th scope="row" className="px-1 py-3 text-left font-medium">{condition.label.replace(' h', ' h')}</th>
            {values.map((value, index) => {
              const id = `${condition.id}-${index + 1}`;
              return <td key={id} className="px-0.5 text-center">
                {source === 'simule' ? value : <>
                  <input aria-label={`${condition.label}, portion ${index + 1}`} inputMode="decimal" type="text" maxLength={14}
                    aria-invalid={Boolean(value.trim() && numbers[index] === null)}
                    aria-describedby={value.trim() && numbers[index] === null ? 'invalid-measure' : undefined}
                    className="no-print w-full rounded-frame border border-ink-300 bg-paper-50 px-1 py-2 text-center" value={value}
                    onChange={event => update(id, event.target.value)} />
                  <span className="notebook-print-text compact">{value}</span>
                </>}
              </td>;
            })}
            <td className="px-1 text-center font-mono">{formatted(condition.mean)}</td>
          </tr>
        );
      })}</tbody>
    </table>
    </TableViewport>
  );
}

export default function ProjectNotebookPage() {
  const { userInfo, loadingAuth } = useAuth();
  const [params] = useSearchParams();
  const personal = params.get('sujet') === 'libre';
  const storageKey = studentStorageKey(userInfo, personal ? personalProjectKey : notebookKey);
  if (loadingAuth) return <p className="page py-8" role="status">Ouverture du carnet…</p>;
  return <ProjectNotebook key={storageKey} storageKey={storageKey} personal={personal} signedIn={Boolean(userInfo)} />;
}

function ProjectNotebook({ storageKey, personal, signedIn }) {
  const { records, track } = useProgress();
  const key = personal ? 'notebook:libre' : 'notebook:raisin';
  const marked = records[key]?.marked || [];
  const [book, setBook] = useState(() => {
    const saved = readStorage(storageKey);
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  });
  const [saved, setSaved] = useState(true);
  const field = id => typeof book[id] === 'string' ? book[id] : '';
  const source = book.source === 'simule' ? 'simule' : 'classe';
  const rows = measurements(source, field);
  const completeMeasures = rows.every(row => row.mean !== null);
  const invalidMeasure = rows.some(row => row.values.some((val, i) => val.trim() && row.numbers[i] === null));
  const milestones = [
    { title: 'Construire l’étude', ready: ['question', 'hypothese', 'comparaison'].every(id => field(id).trim()) },
    { title: 'Consigner les résultats', ready: Boolean(field('observations').trim() && (personal ? field('donnees').trim() && field('source-libre').trim() : source === 'simule' || completeMeasures)) },
    { title: 'Défendre une conclusion', ready: ['conclusion', 'limites', 'oral'].every(id => field(id).trim()) },
  ];
  const confirmSession = index => {
    const done = marked.includes(index);
    return <div className="no-print mt-5 flex flex-wrap items-center gap-3">
      <button type="button" className={done ? 'btn-secondary' : 'btn-primary'} disabled={!done && !milestones[index].ready}
        aria-pressed={done} onClick={() => track({ key, index, checked: !done })}>
        {done && <CheckCircle2 size={16} />}{done ? 'Séance ' + (index + 1) + ' terminée' : 'Valider la séance ' + (index + 1)}
      </button>
      <p className="min-w-0 flex-1 basis-52 text-sm leading-6 text-ink-600">
        {done ? 'Tu peux retirer la validation en appuyant à nouveau.' : milestones[index].ready ? 'Relis tes réponses avant de valider.' :
          ['Renseigne ta question, ton hypothèse et ta comparaison.',
            personal ? 'Indique tes sources, tes résultats et le constat.' : 'Complète le tableau ou sélectionne les données simulées, puis rédige ton constat.',
            'Rédige ta réponse, une limite et ton support pour l’oral.'][index]}
      </p>
    </div>;
  };
  const update = (id, value) => {
    const next = { ...book, [id]: value };
    setBook(next);
    setSaved(writeStorage(storageKey, next));
  };
  const clearNotebook = () => {
    if (window.confirm('Effacer le brouillon de ce navigateur ? Imprime ton exemplaire avant de continuer. Les séances validées restent dans ta progression.')) {
      const cleared = writeStorage(storageKey, null);
      if (cleared) setBook({});
      setSaved(cleared);
    }
  };
  const writing = (id, label, help, compact) => <WritingField id={id} label={label} help={help} value={field(id)} onChange={update} compact={compact} />;
  const date = n => <label className="mt-2 inline-flex flex-wrap items-center gap-2 text-sm text-ink-600">
    Date de la séance {n}
    <input type="date" aria-label={`Date de la séance ${n}`} className="no-print rounded-frame border border-ink-300 bg-paper-50 px-2 py-1" value={field(`date-${n}`)} onChange={event => update(`date-${n}`, event.target.value)} />
    <span className="notebook-print-text compact">{field(`date-${n}`).split('-').reverse().join('/') || '________________'}</span>
  </label>;

  return (
    <article className="notebook page max-w-4xl pb-12 pt-8">
      <Link to="/projets" className="no-print inline-flex items-center gap-2 text-sm text-ink-600"><ArrowLeft size={16}/> Projets</Link>
      <header className="mt-5">
        <p className="eyebrow">{personal ? 'Projet de classe · Sujet libre' : 'Enquête guidée · Terminale STL'}</p>
        <h1 className="mt-3 font-display text-display-lg">Mon carnet de projet</h1>
        <p className="mt-3 text-lg leading-7">{personal ? 'Pars du sujet donné par ton enseignant. Garde ici la question de ton équipe, les résultats obtenus et les arguments que tu présenteras.' : 'La lumière modifie-t-elle la couleur d’une boisson au raisin ? En trois séances, construis une comparaison, exploite tes mesures et défends ta conclusion.'}</p>
        <nav className="no-print mt-4 flex flex-wrap gap-2" aria-label="Choisir le carnet">
          <Link to="/projets/carnet" aria-current={!personal ? 'page' : undefined} className={!personal ? 'btn-primary' : 'btn-secondary'}>Enquête sur le raisin</Link>
          <Link to="/projets/carnet?sujet=libre" aria-current={personal ? 'page' : undefined} className={personal ? 'btn-primary' : 'btn-secondary'}>Sujet de mon équipe</Link>
        </nav>
        <div className="no-print mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-secondary" onClick={() => window.print()}><Printer size={16} /> Imprimer mon carnet</button>
          <SyncStatus />
        </div>
        <p className="no-print mt-3 max-w-3xl text-sm leading-6 text-ink-700">
          {signedIn ? 'Ton texte et tes mesures restent dans ce navigateur. Ton enseignante voit les séances que tu valides.' :
            'Ce carnet de visiteur et ses validations restent dans ce navigateur.'} Sur un poste partagé, imprime ton carnet puis efface le brouillon.
        </p>
        {!saved && <p className="no-print mt-2 text-sm font-semibold text-accent-800" role="status">L’enregistrement est indisponible sur cet appareil. Imprime ton carnet avant de quitter la page.</p>}
      </header>
      <nav className="no-print mt-6 grid gap-2 sm:grid-cols-3" aria-label="Navigation entre les séances">
        {milestones.map(({ title, ready }, index) => <a key={title} href={`#projet-${index + 1}`} className="rounded-frame border border-surface-line bg-white p-3 hover:border-biogy-500">
          <span className="flex items-center gap-2 text-xs font-semibold text-biogy-700">Séance {index + 1}{marked.includes(index) ? <><CheckCircle2 size={14} /> Validée</> : ready ? ' · À valider' : ''}</span>
          <span className="mt-1 block font-display text-xl">{title}</span>
        </a>)}
      </nav>

      <section id="projet-1" className="notebook-section">
        <h2 className="font-display text-3xl">Séance 1 · Construire l’étude</h2>
        {date(1)}
        <p className="mt-3 leading-7">{personal ? 'Choisis avec ton équipe une question que les observations ou les données disponibles permettent de trancher. Répartissez les rôles.' : 'Le groupe dispose de portions issues d’une même boisson colorée. Il peut comparer leur absorbance au début de l’étude et après 24 h, dans deux conditions d’éclairement. Choisis les éléments qui rendront la comparaison interprétable.'}</p>
        {writing('equipe', 'Pseudo ou nom d’équipe', null, true)}
        {writing('question', 'Ma question de recherche', personal ? 'Indique le contexte et la grandeur ou le caractère que tu vas comparer.' : 'Formule une question précise qui relie l’éclairement à une grandeur mesurable.')}
        {writing('hypothese', 'Mon hypothèse et ma prédiction', personal ? 'Quel résultat renforcerait ton hypothèse ? Quel résultat la remettrait en cause ?' : 'Si ton hypothèse est juste, quelle différence t’attends-tu à observer après 24 h ?')}
        {writing('comparaison', 'Ma comparaison et sa justification', personal ? 'Précise les situations à comparer, le rôle de chacun et le critère choisi.' : 'Explique l’intérêt du lot conservé dans l’obscurité, des valeurs initiales et des portions distinctes. Précise deux conditions que tu garderas identiques pour comparer les absorbances.')}
        {confirmSession(0)}
      </section>

      <section id="projet-2" className="notebook-section">
        <h2 className="font-display text-3xl">Séance 2 · Consigner les résultats</h2>
        {date(2)}
        {personal ? <>
          {writing('source-libre', 'Origine des données', 'Date et lieu d’une observation, référence du document ou mention explicite de données simulées.')}
          {writing('donnees', 'Mes résultats bruts', 'Pour chaque observation, indique la condition, le résultat et son unité si elle en a une. Distingue les répétitions.')}
        </> : <>
        <p className="mt-3 leading-7">Les numéros désignent trois portions distinctes par condition, chacune suivie à 0 et à 24 h. Les absorbances sont comparables lorsqu’elles sont lues à la même longueur d’onde, avec la même épaisseur de cuve et la même référence.</p>
        <fieldset className="no-print mt-4">
          <legend className="text-sm font-semibold">Origine des données</legend>
          <div className="mt-2 flex flex-wrap gap-2">{[['classe', 'Mesures de ma classe'], ['simule', 'Données simulées de secours']].map(([value, name]) =>
            <label key={value} className="inline-flex cursor-pointer items-center gap-2 rounded-frame border border-surface-line bg-paper-50 px-3 py-2 text-sm">
              <input name="notebook-data" type="radio" value={value} checked={value === source} onChange={() => update('source', value)} />{name}
            </label>)}</div>
        </fieldset>
        <MeasurementTable source={source} rows={rows} update={update} />
        {invalidMeasure && <p role="alert" id="invalid-measure" className="no-print mt-2 text-sm text-accent-800">Entre un nombre par case, par exemple 0,58 ou 0.58.</p>}
        <p className="no-print mt-2 text-xs text-ink-600">Une moyenne s’affiche lorsque les trois valeurs de la ligne sont numériques. Tu peux passer des mesures de classe aux données simulées et retrouver tes saisies.</p>
        {completeMeasures && <ProjectChart key={source} source={source} rows={rows} />}
        </>}
        {writing('observations', personal ? 'Ce que montre la comparaison' : 'Écart observé et calcul', personal ? 'Appuie-toi sur des valeurs comparables ou sur deux observations précises. Distingue ton constat de son explication.' : 'Compare les départs, puis chiffre l’évolution de chaque condition sur 24 h. Indique les valeurs que tu as utilisées et signale une éventuelle mesure inhabituelle.')}
        {confirmSession(1)}
      </section>

      <section id="projet-3" className="notebook-section">
        <h2 className="font-display text-3xl">Séance 3 · Défendre une conclusion</h2>
        {date(3)}
        {writing('conclusion', 'Ma réponse à la question de départ', personal ? 'Réponds en une ou deux phrases, avec un résultat qui soutient ton affirmation.' : 'Appuie-toi sur les résultats des deux conditions. Discute ton hypothèse et la portée de ton résultat pour cette boisson et cette durée.')}
        {writing('limites', 'Une limite et une suite possible', 'Quelle autre explication serait compatible avec tes mesures ? Quelle donnée aiderait à la départager ?')}
        {writing('oral', 'Mon support pour deux minutes à l’oral', personal ? 'Choisis le résultat à montrer, formule ta conclusion et anticipe une question de la classe.' : 'Note ton idée de départ, le résultat chiffré à montrer et ta conclusion. Prépare une réponse à la question « Pourquoi avoir gardé un lot dans l’obscurité ? ».')}
        <fieldset className="mt-5">
          <legend className="font-display text-xl">Mes critères de relecture</legend>
          {criteria.map((criterion, index) => (
            <label key={criterion} className="mt-2 flex items-start gap-2 text-sm leading-6">
              <input type="checkbox" className="no-print mt-1.5" checked={book[`critere-${index}`] === true} onChange={event => update(`critere-${index}`, event.target.checked)} />
              <span className="notebook-print-text compact">{book[`critere-${index}`] === true ? '☑' : '☐'}</span>{criterion}
            </label>
          ))}
        </fieldset>
        {confirmSession(2)}
      </section>
      <div className="no-print mt-7 flex flex-wrap items-center gap-3">
        <Link to={personal ? '/partager-projet?sujet=libre' : '/partager-projet'} className="btn-primary">Préparer une contribution <ArrowRight size={16} /></Link>
        <button type="button" className="btn-secondary" onClick={() => window.print()}><Printer size={16} /> Imprimer mon carnet</button>
        <Link to="/apprendre/terminale/l1-projet" className="btn-secondary">Revoir la démarche de projet</Link>
        {Object.keys(book).length > 0 && <button type="button" className="btn-ghost" onClick={clearNotebook}>Effacer le carnet de cet appareil</button>}
      </div>
    </article>
  );
}
