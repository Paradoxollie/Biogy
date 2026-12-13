import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Check, Clock3, Download, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { readStorage, studentStorageKey } from '../utils/storage';
import { synthesisUrl } from '../data/synthesisIndex';
import { dossiers, draftKey, hasWork, readWork, stages, timings } from '../data/synthesis/work';
import { annals, references } from '../data/synthesis/references';
import { Breadcrumbs, DownloadSheet, PrintButton } from './synthesis/Tools';
import { Spot, FieldNotes } from './synthesis/Illustrations';
import { MethodSheet } from './synthesis/Sheets';
import './topic-colors.css';
import './synthesis/synthesis.css';

const example = [
  ['Je relève', 'Après deux heures, l’eau est à 62 °C dans B, contre 48 °C dans A.', 'Donne les deux valeurs avec la même unité et à la même date.'],
  ['J’explique', 'La température a baissé de 18 °C dans B et de 32 °C dans A. B a donc mieux limité le refroidissement.', 'Le même départ à 80 °C permet de comparer ces deux baisses.'],
  ['Je nuance', 'Dans cet essai de deux heures, B a mieux limité le refroidissement. Son efficacité sur une journée reste à vérifier.', 'Garde la conclusion à l’échelle de l’expérience.'],
];

function MiniLesson() {
  const [sentence, choose] = useState(0);
  return <section className="syn-sample" aria-label="Exemple commenté">
    <p className="syn-kicker">Du chiffre à la phrase</p>
    <h2>Quelle gourde limite le refroidissement ?</h2>
    <FieldNotes active={sentence}/>
    <div role="group" aria-label="Construire une réponse">
      {example.map(([name], i) => <button key={name} onClick={() => choose(i)} aria-pressed={i === sentence}>{name}</button>)}
    </div>
    <div aria-live="polite">
      <p className="syn-sample-text" key={sentence}>{example[sentence][1]}</p>
      <p>{example[sentence][2]}</p>
    </div>
  </section>;
}

function Reference({ item }) {
  return <a className="syn-official" href={item.href} target="_blank" rel="noreferrer">{item.title} <ArrowUpRight size={14} aria-hidden="true"/></a>;
}

export default function SynthesisHome() {
  const { userInfo, loadingAuth } = useAuth();
  const { records } = useProgress();
  const list = dossiers.map(item => {
    const work = readWork(item, loadingAuth ? null : readStorage(studentStorageKey(userInfo, draftKey(item.id))));
    return { ...item, step: !hasWork(work) ? null : work.step, finished: work.revised,
      tracked: records['synthese:' + item.id]?.marked?.length };
  });
  const ongoing = list.find(entry => entry.step !== null && !entry.finished);
  const first = ongoing || list.find(entry => !entry.tracked && entry.step === null) || list[0];
  return <div className="page syn syn-home" data-topic="lagoon">
    <Breadcrumbs home/>
    <header className="syn-hero">
      <div>
        <p className="syn-kicker">Atelier d’écriture · Terminale STL</p>
        <h1>Rédiger une <em>synthèse</em></h1>
        <p>Tu as trouvé les bons chiffres, mais tu ne sais pas comment commencer ? Choisis les preuves, construis ton paragraphe et compare ta copie à un corrigé expliqué phrase par phrase.</p>
        <div className="syn-launch no-print">
          <Link className="btn-primary" to={synthesisUrl(first.id)}>{ongoing ? 'Reprendre ma copie' : 'Commencer avec un guide'}<ArrowRight size={17}/></Link>
          <Link className="btn-secondary" to="/bac/blanc"><FileText size={17}/> Bac blanc · 3 h</Link>
        </div>
        <a className="syn-inline" href="#dossiers">Choisir mon dossier</a>
      </div>
      <MiniLesson/>
    </header>

    <section className="syn-block" aria-labelledby="dossiers">
      <div className="syn-section-head">
        <h2 id="dossiers">Choisis ton dossier</h2>
        <p>Avec un guide ou en 30 min, sans aide. Chaque dossier comprend trois documents.</p>
      </div>
      <div className="syn-case-grid">
        {list.map(({ id, title, skill, summary, topic, step, finished, tracked }, i) => <article data-topic={topic} key={id} className="syn-folder">
          <Spot id={id}/>
          <p className="syn-kicker">0{i + 1} · {skill}</p>
          <h3>{title}</h3>
          <p>{summary}</p>
          {(step !== null || !!tracked) && <p className="syn-resume">
            {finished && <Check size={16}/>}{finished ? 'Version retravaillée' : step !== null ? 'Sur cet appareil · ' + stages[step] : 'Étapes déclarées · ' + tracked + '/3'}</p>}
          <div className="syn-case-links">
            <Link aria-label={(step === null ? 'Parcours guidé · ' : 'Reprendre · ') + title} to={synthesisUrl(id)}>
              {step === null ? 'Parcours guidé' : 'Reprendre'}<ArrowRight size={15}/></Link>
            <Link aria-label={'En 30 min · ' + title} to={synthesisUrl(id) + '?mode=chrono'}><Clock3 size={15}/>En 30 min</Link>
          </div>
        </article>)}
      </div>
      <div className="syn-blue-band" data-topic="indigo">
        <div><p className="syn-kicker">Bac blanc original · 3 heures</p><h3>Comment conserver le bleu ?</h3>
          <p>Sept documents, seize questions et une synthèse. Tu peux aussi travailler sur papier.</p></div>
        <Link className="btn-secondary" to="/bac/blanc">Ouvrir le sujet complet <ArrowRight size={17}/></Link>
      </div>
      <div className="syn-shortcuts">
        <span><BookOpen size={16}/> Dossiers courts et oral · 25 min</span>
        <Link to="/bac?dossier=pommes">Conservation des pommes</Link>
        <Link to="/bac?dossier=lactose">Lait et lactose</Link>
      </div>
      <div className="syn-shortcuts no-print">
        <span><Download size={16}/> Pour travailler sur papier</span>
        <a href="/supports/biogy-eleves.zip" download>Formules, méthode et sujets vierges · ZIP, 2,9 Mo</a>
      </div>
    </section>

    <section className="syn-block syn-method" aria-labelledby="methode">
      <div>
        <p className="syn-kicker">Biochimie, biologie et biotechnologies</p>
        <h2 id="methode">Le jour de l’écrit</h2>
        <p>En 2027, l’écrit dure 3 h. Tu analyses d’abord 6 à 9 documents pendant environ 2 h 30. La deuxième partie te demande un court paragraphe argumenté en lien avec ce travail. La question peut aussi ouvrir sur un enjeu de société.</p>
        <p><strong>La maîtrise de la langue compte pour 2 points sur 20</strong> sur l’ensemble de la copie. Vérifie les accords, la construction de tes phrases, le vocabulaire scientifique et l’ordre de tes idées.</p>
        <p>Les durées sont indicatives. Le texte officiel ne fixe ni nombre de lignes ni plan unique pour la synthèse.</p>
        <div className="syn-launch">
          <DownloadSheet id="methode"/>
          <PrintButton print={() => window.print()}>Imprimer la fiche méthode</PrintButton>
        </div>
        <div className="syn-links">{['assessment', 'language', 'guide'].map(key => <Reference key={key} item={references[key]}/>)}</div>
      </div>
      <div className="syn-timing">
        <h3>Une façon de répartir les 30 min</h3>
        <ol>{timings.map(([time, action, tip]) => <li key={action}><span>{time}</span><div><strong>{action}</strong><p>{tip}</p></div></li>)}</ol>
      </div>
    </section>
    <section className="syn-block">
      <div className="syn-section-head"><h2>Essaye sur une annale</h2><p>Sujets officiels des sessions précédentes · PDF</p></div>
      <div className="syn-annals">{annals.map(item => <article key={item.title}>
        <Reference item={item}/><p>{item.tip}</p>
      </article>)}</div>
    </section>
    <MethodSheet/>
  </div>;
}
