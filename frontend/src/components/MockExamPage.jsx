import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, FilePenLine } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { readStorage, studentStorageKey } from '../utils/storage';
import { blueContext, blueDocuments, blueQuestions, blueSections, skills } from '../data/synthesis/blueExam';
import { dossiers, draftKey, examKey, paperText, readExam, readWork, studentText } from '../data/synthesis/work';
import { BackToReader, Reader, jumpReader } from './synthesis/Documents';
import { Breadcrumbs, Clock, DownloadSheet, PrintButton, SourceLinks, WorkActions, WorkStatus, WritingAssignment, useLocalWork, usePrintSheet } from './synthesis/Tools';
import { ExamSheet } from './synthesis/Sheets';
import './topic-colors.css';
import './synthesis/synthesis.css';
import './synthesis/desk.css';
import './synthesis/exam.css';

const sections = blueSections.map(part => ({ ...part, first: blueQuestions.indexOf(part.questions[0]) + 1 }));
const item = dossiers.find(dossier => dossier.id === 'bleu');
const partII = '/bac/synthese/bleu?mode=bac';

export default function MockExamPage() {
  const { userInfo, loadingAuth } = useAuth();
  if (loadingAuth) return <p className="page py-12" role="status">Ouverture du sujet…</p>;
  return <Exam key={userInfo?._id || 'guest'} user={userInfo}/>;
}

function Exam({ user }) {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const requested = Number(/^#question-(\d+)$/.exec(hash)?.[1]) || 1;
  const section = sections.find(s => requested >= s.first && requested < s.first + s.questions.length) || sections[0];
  const pos = sections.indexOf(section);
  const { records, track } = useProgress();
  const [reveal, toggle] = useState(false);
  const key = 'bac:bleu';
  const previousAnswers = records[key]?.marked || [];
  const { work, saved, update } = useLocalWork(examKey, input => readExam(blueQuestions, input));
  const { kind, print } = usePrintSheet();
  const [synthesis] = useState(() => readWork(item, readStorage(studentStorageKey(user, draftKey('bleu')))));
  const count = work.answers.filter(answer => answer.trim()).length;
  const hasEssay = Boolean(synthesis.handed || synthesis.first);
  const firstBlank = work.answers.findIndex(str => !str.trim());
  const text = paperText(blueQuestions, work);
  function saveAnswer(index, value) {
    const answers = work.answers.slice();
    if (Boolean(value.trim()) !== Boolean(answers[index].trim())) {
      track({ key, index, checked: Boolean(value.trim()) });
    }
    answers[index] = value;
    update({ answers });
  }
  function restart() {
    update({ ...readExam(blueQuestions), previous: text });
    toggle(false);
    navigate('/bac/blanc#question-1');
  }
  return <div className="page syn syn-desk syn-exam" data-topic="indigo">
    <div className="syn-screen">
      <Breadcrumbs exam/>
      <header className="syn-title">
        <div><p className="syn-kicker">Bac blanc · Biochimie, biologie et biotechnologies · 3 h</p><h1>Comment conserver le bleu ?</h1></div>
        <div className="syn-title-actions"><DownloadSheet id="blanc"/>
          <WritingAssignment id="bleu" exam/>
          <Link className="study-tool" to={partII}>Partie II · Synthèse<ArrowRight size={16}/></Link>
        </div>
      </header>
      <WorkStatus saved={saved} exam/>
      <section className="syn-prompt" aria-label="Contexte du bac blanc">
        <div>
          <p>{blueContext}</p>
          <p className="syn-context">Partie I, analyse de six documents en 2 h 30. Partie II, une synthèse en 30 min avec un septième document. Précise tes calculs et leurs unités. La qualité de l’écrit s’apprécie sur l’ensemble de la copie.</p>
          <p className="syn-hint">Sujet original Biogy · Données simulées · Temps indicatifs · Minuteur facultatif</p>
        </div>
        <Clock id="bac-blanc" minutes={180}/>
      </section>
      <div className="syn-exam-overview">
        <p><strong>Partie I</strong> · {count} / {blueQuestions.length} réponses sur cet appareil</p>
        {firstBlank >= 0 && <Link className="syn-inline" to={'#question-' + (firstBlank + 1)}>Première réponse vide · Q{firstBlank + 1}</Link>}
      </div>
      <nav className="syn-exam-steps" aria-label="Parties du bac blanc">
        {sections.map((s, i) => <Link key={s.first} to={'#question-' + s.first} aria-current={pos === i ? 'step' : undefined}>
          <b>Q{s.first} à Q{s.first + s.questions.length - 1}</b><span>{s.title}</span>
        </Link>)}
        <Link to={partII}><b>Q17</b><span>Rédiger la synthèse</span></Link>
      </nav>
      <Section key={section.first} {...{ requested, pos, section, work, saveAnswer, previousAnswers, reveal, toggle }}/>
      <div className="syn-blue-band">
        <div><p className="syn-kicker">Partie II · Q17 · 30 min</p><h3>Faut-il tout changer ?</h3>
          <p>Mobilise tes résultats et le budget du document 7 pour répondre au directeur.</p></div>
        <Link className="btn-primary" to={partII}>{hasEssay ? 'Reprendre ma synthèse' : 'Rédiger la synthèse'} <ArrowRight size={17}/></Link>
      </div>
      <WorkActions name="bac-blanc" text={text + (hasEssay ? '\n\nPartie II\n' + studentText(item, synthesis) : '')}
        previous={work.previous} canReset={!!count} onReset={restart}>
        <PrintButton print={print}>Imprimer le sujet vierge</PrintButton>
        {(!!count || hasEssay) && <PrintButton print={print} kind="copy">Imprimer ma copie complète</PrintButton>}
      </WorkActions>
      <p className="syn-hint">Un nouvel essai ici concerne la partie I. La synthèse a ses propres brouillons et son propre bouton de reprise.</p>
      <details className="syn-read-only">
        <summary>Corrigé complet et repères pour la classe</summary>
        <p>Compare d’abord ta réponse à la question correspondante. Le corrigé propose une argumentation possible. Il n’attribue aucune note.</p>
        <div className="syn-launch">
          <DownloadSheet id="blanc" kind="key"/>
          <PrintButton kind="key" print={print}>Imprimer le corrigé complet</PrintButton>
        </div>
        <h3>Partie I · Par compétence</h3>
        <div className="syn-skill-list">{Object.entries(skills).map(([skill, name]) =>
          <p key={skill}><strong>{skill} · {name}</strong> {skill === 'C6' ? 'Toute la copie' :
            [...blueQuestions.flatMap((q, i) => q.skill === skill ? ['Q' + (i + 1)] : []), ...(skill === 'C5' ? ['Q17'] : [])].join(', ')}</p>)}</div>
        {blueQuestions.map((q, i) => <details className="syn-exam-solution" key={q.text}>
          <summary>Q{i + 1} · {q.skill} · {q.text}</summary><Solution q={q}/>
        </details>)}
        <h3>Partie II · Q17</h3>
        <p>{item.prompt}</p>
        <Link className="syn-inline" to={partII}>Lire la synthèse et ses annotations</Link>
      </details>
      <SourceLinks names={['pigment', 'absorbance', 'assessment', 'language']} heading="Sources scientifiques et cadre de l’épreuve"/>
    </div>
    <ExamSheet kind={kind} item={item} work={work} synthesis={synthesis}/>
  </div>;
}

function Solution({ q }) {
  return <div className="syn-note" data-topic="lagoon"><p>{q.answer}</p><p><strong>À vérifier. </strong>{q.check}</p></div>;
}

function Section({ section, requested, pos, work, saveAnswer, previousAnswers, reveal, toggle }) {
  const [n, setN] = useState(section.docs[0]);
  const [active, setActive] = useState(null);
  const initial = requested >= section.first && requested < section.first + section.questions.length ? requested : section.first;
  const question = active?.requested === requested ? active.number : initial;
  const next = sections[pos + 1];
  const prev = sections[pos - 1];
  return <div className="syn-desk-grid">
    <Reader documents={blueDocuments.slice(0, 6)} n={n} onChange={setN} question={question}>
      <p className="syn-hint">Les documents 1 à 6 sont disponibles tout au long de la partie I.</p>
    </Reader>
    <section className="syn-work" id="syn-work" tabIndex="-1">
      <h2>{section.title}</h2>
      <p className="syn-hint">Durée indicative de {section.minutes} min · Les réponses se sauvegardent au fil de l’écriture.</p>
      <div className="syn-doc-jumps">
        {section.docs.map(k => <button key={k} className="syn-doc-link" aria-pressed={k === n} onClick={() => jumpReader(k, setN)}>Doc. {k}</button>)}
      </div>
      {section.questions.map((q, i) => {
        const number = section.first + i;
        const index = number - 1;
        const written = !!work.answers[index].trim();
        return <article className="syn-question" key={number} id={'question-' + number} tabIndex="-1"
          onFocus={() => setActive({ requested, number })}>
          <h3>Q{number} <span>{q.skill} · {skills[q.skill]}</span>{written && <Check size={17} aria-label="Renseignée"/>}</h3>
          <BackToReader question={number} remember={() => setActive({ requested, number })}/>
          <label htmlFor={'answer-' + number}>{q.text}</label>
          <textarea id={'answer-' + number} value={work.answers[index]} lang="fr" rows="4" maxLength="4000" placeholder="Ma réponse"
            onChange={event => saveAnswer(index, event.target.value)}/>
          {previousAnswers.includes(index) && !written && <p className="syn-hint">Déjà renseignée dans le suivi. Ta réponse reste sur l’appareil de rédaction ou dans l’essai précédent.</p>}
          {(written || reveal) && <details className="syn-exam-solution"><summary>Comparer au corrigé de la Q{number}</summary><Solution q={q}/></details>}
        </article>;
      })}
      <nav className="syn-step-links" aria-label="Changer de série">
        {prev && <Link className="study-tool" to={'#question-' + prev.first}><ArrowLeft size={16}/> Série précédente</Link>}
        <Link className="btn-primary" to={next ? '#question-' + next.first : partII}>
          {next ? 'Continuer à la Q' + next.first : 'Passer à la synthèse'}<ArrowRight size={16}/></Link>
      </nav>
      <label className="syn-paper-toggle"><input type="checkbox" checked={reveal} onChange={e => toggle(e.target.checked)}/>
        J’ai répondu sur papier. Afficher les accès aux corrigés.</label>
    </section>
  </div>;
}
