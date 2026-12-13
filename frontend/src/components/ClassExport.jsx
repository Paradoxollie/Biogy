import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, FileSpreadsheet, LoaderCircle, Table2, X } from 'lucide-react';
import { asCsv, classTables, legacyCsv } from '../data/classExport';
import { downloadCsv, downloadFile } from '../services/classDownload';
import { percentageText } from '../data/percentage';
import TableViewport from './ui/TableViewport';
import './class-export.css';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit',
  day: '2-digit', hour: '2-digit', minute: '2-digit' });
const form = (n, singular, plural) => n + ' ' + (n > 1 ? plural : singular);

function Preview({ table }) {
  const format = (kind, value) => {
    if (value == null || value === '') return '—';
    if (kind === 'time') return dateFormat.format(new Date(value));
    if (kind === 'date') return value.split('-').reverse().join('/');
    if (kind === 'rate') return percentageText(100 * value);
    return value;
  };
  return <div className="export-preview" style={{ '--band': '#' + table.color }}>
    <div className="export-line">
      <h3>{table.title}</h3>
      <span>{form(table.rows.length, 'ligne', 'lignes')}</span>
    </div>
    <p>{table.note}</p>
    <TableViewport key={table.id} label={'Extrait du tableau ' + table.name}
      alternative={{ headings: table.columns.map(c => c.label), rows: table.rows.slice(0, 3),
        format: (value, j) => format(table.columns[j].kind, value) }}>
      <table>
        <caption className="sr-only">Aperçu des trois premières lignes</caption>
        <thead><tr>{table.columns.map(c => <th key={c.label} scope="col">{c.label}</th>)}</tr></thead>
        <tbody>{table.rows.slice(0, 3).map((row, i) => <tr key={i}>
          {table.columns.map(({ label, kind }, j) => j === 0
            ? <th scope="row" key={label}>{format(kind, row[j])}</th>
            : <td key={label} data-kind={kind}>{format(kind, row[j])}</td>)}
        </tr>)}</tbody>
      </table>
    </TableViewport>
  </div>;
}

export default function ClassExport({ selection, onClose }) {
  const box = useRef(null);
  const job = useRef(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [notice, setNotice] = useState('');
  const tables = useMemo(() => classTables(selection), [selection]);
  const [chosen, setChosen] = useState(tables[0].id);
  const table = tables.find(t => t.id === chosen);
  const { students, chapters, level, selected, group, stamp } = selection;
  const count = students.length;
  const subject = selected ? selected.levelTitle + ' ' + selected.code + ' — ' + selected.title :
    level === 'premiere' ? 'Première' : level === 'terminale' ? 'Terminale' : 'Les deux niveaux';
  useEffect(() => {
    const modal = box.current;
    modal.showModal();
    return () => { job.current?.terminate(); modal.close(); };
  }, []);

  function exportFile() {
    if (busy) return;
    setBusy(true);
    setProblem('');
    setNotice('');
    const fail = message => {
      job.current?.terminate();
      job.current = null;
      setBusy(false);
      setProblem(message || 'Impossible de créer le classeur. Tu peux toujours télécharger un tableau en CSV.');
    };
    try {
      const worker = new Worker(new URL('../services/classWorkbook.worker.js', import.meta.url), { type: 'module' });
      job.current = worker;
      worker.onerror = () => fail();
      worker.onmessage = ({ data }) => {
        if (job.current !== worker || !box.current?.open) return;
        if (!data.file) return fail(data.error);
        worker.terminate();
        job.current = null;
        setBusy(false);
        downloadFile(data.file, chapters ? 'bilan-chapitres' : 'suivi-classe', 'xlsx');
        setNotice('Classeur Excel prêt. ' + tables.length + (tables.length > 1 ? ' onglets.' : ' onglet.'));
      };
      worker.postMessage({ tables, meta: { count, stamp } });
    } catch { fail(); }
  }

  function exportTable() {
    const rows = table ? asCsv(table) : legacyCsv(selection);
    downloadCsv(rows, table ? table.id : chapters ? 'chapitres' : 'suivi');
    setNotice('Fichier CSV prêt. ' + form(rows.length - 1, 'ligne de données.', 'lignes de données.'));
    setProblem('');
  }

  return <dialog ref={box} aria-labelledby="export-heading" className="class-export" onCancel={onClose}>
    <header>
      <div>
        <h2 id="export-heading">Exporter la sélection</h2>
        <p>{form(count, 'élève', 'élèves')} · {group === '*' ? 'Sans groupe' : group || 'Tous les groupes'} · {subject}</p>
      </div>
      <button type="button" className="study-tool" onClick={onClose} aria-label="Fermer les exports"><X size={21} /></button>
    </header>
    <div className="export-main">
      <div className="export-book">
        <FileSpreadsheet size={28} aria-hidden="true" />
        <div>
          <h3>Classeur Excel</h3>
          <p>{form(tables.length, 'onglet', 'onglets')} avec filtres et en-têtes fixes. Dates à l’heure de Paris.</p>
        </div>
        <button type="button" className="btn-primary" disabled={busy} onClick={exportFile}>
          {busy ? <LoaderCircle size={16} className="motion-safe:animate-spin" /> : <Download size={16} />}
          {busy ? 'Préparation…' : 'Télécharger Excel'}
        </button>
      </div>
      <div className="export-line">
        <label htmlFor="export-table"><Table2 size={17} />Choisir un tableau</label>
        <select id="export-table" className="input" value={chosen}
          onChange={event => { setNotice(''); setChosen(event.target.value); }}>
          {tables.map(item => <option key={item.id} value={item.id}>{item.name} ({item.rows.length})</option>)}
          <option value="complet">{chapters ? 'Chapitres, format complet' : 'Suivi détaillé, format complet'} (CSV)</option>
        </select>
        <button type="button" onClick={exportTable} className="btn-secondary"><Download size={16} />Exporter en CSV</button>
      </div>
      {table ? <Preview key={table.id} table={table} /> :
        <p className="notice">{chapters ? 'Les 15 colonnes du suivi par chapitre, sans pseudo.' :
          'Les 22 colonnes du suivi d’origine, une ligne par ressource et par élève. La consigne peut apparaître sur plusieurs lignes.'}</p>}
      <p className="export-info">Le CSV utilise le point-virgule et l’encodage UTF-8. Les heures y sont en UTC. Choisis Excel pour conserver les zéros en début de pseudo.</p>
      {problem && <p role="alert" className="notice">{problem}</p>}
      <p role="status">{notice && <><Check size={16} />{notice}</>}</p>
    </div>
    <footer>{chapters ? 'Résultats regroupés par chapitre et sans pseudo.' : 'Ce fichier contient des pseudos et des résultats. Conserve-le dans ton espace de travail privé.'}</footer>
  </dialog>;
}
