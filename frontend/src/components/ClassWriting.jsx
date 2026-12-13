import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { synthesisUrl } from '../data/synthesisIndex';
import { writingGroups } from '../data/writingGroups';

const topics = ['umber', 'cobalt', 'iris', 'lagoon'];
const next = ['Vérifier où en est le travail, y compris sur papier.', 'Faire relire une preuve et sa justification.',
  'Demander une deuxième version.', 'Faire expliquer une amélioration.'];

export default function ClassWriting({ students, onStudent, assigned }) {
  const cases = useMemo(() => writingGroups(students), [students]);
  const [id, setId] = useState(assigned || '');
  const current = cases.find(c => c.id === id) || cases.find(c => c.active) || cases[0];
  if (!students.length) return null;
  return <details className="class-writing" data-topic="indigo" id="writing-tracking">
    <summary>Synthèses de Terminale</summary>
    <div className="writing-choice">
      <label>Dossier
        <select className="input" value={current.id} onChange={event => setId(event.target.value)}>
          {cases.map(entry => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
      </label>
      <Link to={synthesisUrl(current.id)} target="_blank" rel="noreferrer" className="study-tool">
        Sujet et corrigé <ArrowUpRight size={16}/><span className="sr-only">Nouvel onglet</span>
      </Link>
      {current.id === 'bleu' && <Link to="/bac/blanc" target="_blank" rel="noreferrer" className="study-tool">
        Bac blanc <ArrowUpRight size={16}/><span className="sr-only">Nouvel onglet</span>
      </Link>}
    </div>
    <p>Chaque pseudo apparaît à la dernière étape déclarée pour ce dossier, travail sur papier compris.
      Les textes restent sur l’appareil de l’élève. Une étape déclarée indique un travail effectué sans en évaluer la qualité.</p>
    {current.id === 'bleu' && <p>Les fractions affichées sous les pseudos comptent les réponses renseignées en partie I du bac blanc.</p>}
    <div className="writing-groups">
      {current.groups.map(({ label, pupils }, i) => <section key={label} data-topic={topics[i]}>
        <h3><span>{label}</span> <b>{pupils.length}</b></h3>
        <p>{next[i]}</p>
        <ul>{pupils.map(({ id: studentId, username, questions }) => <li key={studentId}>
          <button type="button" onClick={event => onStudent(studentId, event.currentTarget)}>
            <span className="sr-only">Ouvrir la fiche de </span>{username}
            {questions && <small>Partie I · {questions.join('/')}</small>}
          </button>
        </li>)}</ul>
      </section>)}
    </div>
  </details>;
}
