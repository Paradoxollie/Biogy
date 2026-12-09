import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Mic, Printer } from 'lucide-react';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { appleQuestions } from '../data/bacPommes';
import './bacPractice.css';

const lactoseQuestions = [
  {
    id: 'enzyme', title: 'Expliquer la transformation', points: 2,
    task: 'Identifie le substrat et les deux produits de la réaction. Formule une prévision sur la grandeur mesurée dans le document 2.',
    answer: 'La lactase catalyse l’hydrolyse du lactose en glucose et en galactose. La méthode suit le lactose restant. Si l’enzyme agit, la concentration en lactose et donc l’absorbance doivent diminuer.',
    criteria: ['Je nomme le substrat et les deux produits.', 'Je relie l’action de la lactase à la diminution attendue du signal.'],
  },
  {
    id: 'dosage', title: 'Exploiter l’étalonnage', points: 3,
    task: 'Calcule les concentrations du lait initial et du lait traité. Justifie l’utilisation de la droite et précise à quel moment tu appliques le facteur de dilution.',
    answer: 'Les absorbances 0,900 et 0,060 sont dans le domaine étalonné [0,020 ; 1,020]. Pour le lait initial dilué, (0,900 − 0,020) / 0,200 = 4,40 g/L. Pour le lait traité dilué, (0,060 − 0,020) / 0,200 = 0,20 g/L. On multiplie ensuite par 10. Les laits contiennent respectivement 44,0 et 2,0 g/L de lactose.',
    criteria: ['Je vérifie le domaine étalonné.', 'Je retranche le signal à concentration nulle et calcule les deux valeurs diluées.', 'Je remonte aux deux concentrations du lait et donne leur unité.'],
  },
  {
    id: 'temoin', title: 'Interpréter le témoin', points: 2,
    task: 'Calcule le pourcentage de lactose disparu dans le lait traité. Explique ce que le témoin apporte à l’interprétation.',
    answer: 'La diminution relative vaut (44,0 − 2,0) / 44,0 × 100 ≈ 95,5 %. Le témoin sans lactase contient encore (0,880 − 0,020) / 0,200 × 10 = 43,0 g/L. Le temps écoulé dans les mêmes conditions s’accompagne d’une faible variation dans le témoin. La forte diminution dans le lait traité soutient l’effet de la lactase.',
    criteria: ['Je calcule une diminution par rapport à la valeur de départ.', 'Je compare le lot traité au témoin à la même échéance.'],
  },
  {
    id: 'decision', title: 'Rédiger un avis argumenté', points: 3,
    task: 'En quatre à six lignes, réponds à la responsable qualité. Appuie ton avis sur le résultat du traitement, l’incertitude et la règle interne du document 3.',
    answer: 'Le traitement a fortement réduit la teneur en lactose. Pour le lait traité, la valeur mesurée de 2,0 g/L donne un intervalle de [1,6 ; 2,4] g/L. Cet intervalle chevauche le seuil de 2,2 g/L. Selon la règle interne, le résultat est indécis. Une mesure plus précise aiderait la responsable à statuer sur le lot.',
    criteria: ['Je distingue efficacité du traitement et décision sur le lot.', 'Je donne les deux bornes avec leur unité.', 'J’applique la règle au chevauchement et formule la limite de ma conclusion.'],
  },
];

function DataTable({ label, headers, rows }) {
  return <table aria-label={label} className="mt-4 w-full border-collapse text-left text-sm">
    <thead><tr>{headers.map((value) => <th key={value} scope="col" className="border-b border-ink-900/20 p-2 align-bottom font-semibold">{value}</th>)}</tr></thead>
    <tbody>{rows.map(([name, ...values]) => <tr key={name} className="border-b border-ink-900/10"><th scope="row" className="p-2 font-normal">{name}</th>{values.map((value, i) => <td key={headers[i + 1]} className="p-2 font-mono">{value}</td>)}</tr>)}</tbody>
  </table>;
}

function WrittenQuestion({ question, index, storageKey }) {
  const [draft, setDraft] = useState(() => {
    const restored = readStorage(storageKey, '');
    return typeof restored === 'string' ? restored : '';
  });
  const [saved, setSaved] = useState(true);
  return (
    <article className="card p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-display text-2xl">{index + 1}. {question.title}</h3>
        <span className="shrink-0 text-sm font-medium text-biogy-800">{question.points} points</span>
      </div>
      <p className="mt-3 leading-7">{question.task}</p>
      <label htmlFor={question.id} className="mt-4 block text-sm font-semibold">Ma réponse</label>
      <textarea id={question.id} className="no-print mt-2 w-full rounded-frame border border-ink-900/20 bg-paper-50 p-3 text-ink-900" rows={3} value={draft} onChange={(event) => {
        const value = event.target.value;
        setDraft(value);
        setSaved(writeStorage(storageKey, value || null));
      }} />
      <p className="print-answer hidden min-h-16 whitespace-pre-wrap border-b border-ink-900/20 py-2">{draft}</p>
      {!saved && <p role="status" className="text-sm text-accent-800">Sauvegarde indisponible. Copie ton texte avant de quitter.</p>}
      <details className="mt-3 rounded-frame border border-biogy-600/25 bg-biogy-50 px-4 py-3">
        <summary className="cursor-pointer font-semibold text-biogy-800">Comparer ma réponse au corrigé</summary>
        <p className="mt-3 leading-7">{question.answer}</p>
        <p className="mt-3 text-sm font-semibold">Pour t’autoévaluer, compte un point par critère rempli.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{question.criteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
      </details>
    </article>
  );
}

function AppleDocuments() {
  return <>
    <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
      <article className="card p-5 sm:p-6">
        <p className="section-eyebrow">Document 1</p><h3 className="mt-2 font-display text-2xl">Quatre cagettes d’une même récolte</h3>
        <p className="mt-3 leading-7">La coopérative répartit au hasard 24 pommes de même variété et de maturité comparable dans quatre cagettes de six fruits. A1 et A2 utilisent le conditionnement habituel. B1 et B2 reçoivent une nouvelle enveloppe de protection. Les quatre cagettes restent 14 jours dans le même local, à la même température.</p>
        <p className="mt-3 leading-7">La masse des fruits renseigne sur les pertes pendant le stockage. La fermeté décrit une autre propriété, la résistance de la chair à la pénétration. Une perte de masse peut notamment être liée à une perte d’eau.</p>
        <a className="mt-3 inline-block font-semibold text-biogy-800 underline" href="https://postharvest.ucdavis.edu/produce-facts-sheets/apple-golden-delicious" target="_blank" rel="noreferrer">Repères sur la conservation des pommes · UC Davis (anglais)</a>
      </article>
      <article className="card p-5 sm:p-6">
        <p className="section-eyebrow">Document 2</p><h3 className="mt-2 font-display text-2xl">Masse des fruits avant et après stockage</h3>
        <p className="mt-3 leading-7">Chaque pesée porte sur les six pommes d’une cagette, sans emballage. Les mêmes fruits sont pesés aux deux dates.</p>
        <DataTable label="Masse en grammes de chaque cagette aux jours 0 et 14" headers={['Cagette', 'Jour 0 (g)', 'Jour 14 (g)']} rows={[['A1', '1 000', '960'], ['A2', '1 100', '1 056'], ['B1', '1 000', '980'], ['B2', '1 100', '1 078']]} />
        <p className="mt-3 text-sm leading-6 text-ink-700">Perte relative (%) = (masse initiale − masse finale) ÷ masse initiale × 100.</p>
      </article>
    </div>
    <article className="mt-4 rounded-frame border-l-4 border-biogy-600 bg-biogy-50 p-5 sm:p-6">
      <p className="section-eyebrow">Document 3</p><h3 className="mt-2 font-display text-2xl">Un deuxième indicateur : la texture au jour 14</h3>
      <p className="mt-2 leading-7">Après la dernière pesée, l’équipe mesure la fermeté de chaque fruit. Plus la force de pénétration est grande, plus la chair est ferme. Le tableau donne la moyenne des six fruits de chaque cagette.</p>
      <p className="mt-2 leading-7">À l’examen visuel, trois pommes sur douze ont une peau légèrement ridée dans A, contre une sur douze dans B. L’équipe a évalué la fermeté uniquement au jour 14.</p>
      <DataTable label="Forces moyennes en newtons par cagette au jour 14" headers={['Condition', 'Cagette 1 (N)', 'Cagette 2 (N)']} rows={[['A · habituelle', '71', '69'], ['B · nouvelle', '68', '66']]} />
      <p className="mt-3 leading-7">L’incertitude élargie fournie pour la moyenne de chacune des deux conditions est de <strong>2 N</strong>. Pour cet exercice, la classe retient une différence de fermeté établie lorsque les deux intervalles sont disjoints. Un recouvrement appelle de nouvelles mesures.</p>
    </article>
  </>;
}

export default function BacPracticePage() {
  const [params] = useSearchParams();
  const id = params.get('dossier') === 'pommes' ? 'pommes' : 'lactose';
  return <PracticeDossier key={id} id={id} />;
}

function PracticeDossier({ id }) {
  const { userInfo, loadingAuth } = useAuth();
  const apples = id === 'pommes';
  const questions = apples ? appleQuestions : lactoseQuestions;
  return (
    <div className="bac-practice page max-w-6xl py-10 md:py-14">
      <nav aria-label="Fil d’Ariane" className="no-print text-sm text-ink-600"><Link to="/apprendre/terminale" className="link-draw">Terminale STL</Link> / <Link to="/revisions?niveau=terminale" className="link-draw">Révisions de Terminale</Link> / Entraînement au bac</nav>
      <nav aria-label="Choisir le dossier Bac" className="no-print mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold">Choisir un dossier</span>
        <Link to="/bac?dossier=lactose" aria-current={!apples ? 'page' : undefined} className={apples ? 'btn-secondary' : 'btn-primary'}>Lait et lactose</Link>
        <Link to="/bac?dossier=pommes" aria-current={apples ? 'page' : undefined} className={apples ? 'btn-primary' : 'btn-secondary'}>Conservation des pommes</Link>
      </nav>
      <header className="mt-6 border-b border-ink-900/15 pb-7">
        <p className="eyebrow">Entraînement au bac · Terminale STL</p>
        <h1 className="mt-3 max-w-4xl font-display text-display-lg">{apples ? 'Quelles pommes ont le mieux conservé leurs qualités ?' : 'Le traitement du lait a-t-il atteint son objectif ?'}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink-700">{apples ? 'Une coopérative essaie un nouveau conditionnement. Après deux semaines, elle veut annoncer que ses pommes restent plus fraîches. Les pesées et les mesures de texture justifient-elles cette affirmation ?' : 'Une laiterie teste une enzyme pour réduire la teneur en lactose. La responsable qualité te demande si le traitement fonctionne et si elle peut accepter le lot.'}</p>
        <p className="mt-4 text-sm text-ink-600">Sujet original Biogy · Données simulées · Écrit conseillé 25 min · Autoévaluation sur 10</p>
        <div className="no-print mt-5 flex flex-wrap gap-2">
          <a className="btn-primary" href="#copie">Rédiger ma réponse <ArrowRight size={16}/></a>
          <a className="btn-secondary" href="#oral"><Mic size={16}/> Argumenter à l’oral</a>
          <button type="button" className="btn-ghost" onClick={() => window.print()}><Printer size={16}/> Imprimer</button>
        </div>
      </header>

      <section aria-labelledby="documents" className="mt-9">
        <h2 id="documents" className="font-display text-3xl">Les documents</h2>
        {apples ? <AppleDocuments /> : <>
        <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
          <article className="card p-5 sm:p-6">
            <p className="section-eyebrow">Document 1</p><h3 className="mt-2 font-display text-2xl">Une mesure du lactose restant</h3>
            <p className="mt-3 leading-7">La lactase hydrolyse le lactose en glucose et en galactose. Dans ce dossier, le dosage mesure spécifiquement le lactose. Pour les étalons ci-dessous, le modèle est <strong>A = 0,200 × C + 0,020</strong>, avec C en g/L et A sans unité.</p>
            <DataTable label="Étalons du dosage du lactose" headers={['Lactose des étalons (g/L)', 'Absorbance A']} rows={[[0, '0,020'], [1, '0,220'], [3, '0,620'], [5, '1,020']]}/>
          </article>
          <article className="card p-5 sm:p-6">
            <p className="section-eyebrow">Document 2</p><h3 className="mt-2 font-display text-2xl">Trois résultats à comparer</h3>
            <p className="mt-3 leading-7">Le lait traité et le témoin proviennent du même lot. Ils sont conservés dans les mêmes conditions pendant la même durée. Chaque échantillon de lait est dilué dix fois avant le dosage.</p>
            <DataTable label="Absorbances des échantillons de lait" headers={['Échantillon dilué', 'Absorbance A']} rows={[['Lait initial', '0,900'], ['Lait traité avec lactase, en fin de suivi', '0,060'], ['Témoin sans lactase, en fin de suivi', '0,880']]}/>
          </article>
        </div>
        <article className="mt-4 rounded-frame border-l-4 border-biogy-600 bg-biogy-50 p-5 sm:p-6">
          <p className="section-eyebrow">Document 3</p><h3 className="mt-2 font-display text-2xl">La règle de décision de la laiterie</h3>
          <p className="mt-2 leading-7">Le cahier des charges fictif fixe un maximum de <strong>2,2 g/L</strong>. L’incertitude élargie sur le résultat final du lait traité vaut <strong>0,4 g/L</strong>. Le lot est accepté si tout l’intervalle est inférieur ou égal au seuil, refusé si tout l’intervalle est au-dessus. Dans les autres cas, la décision reste en suspens.</p>
        </article>
        </>}
      </section>

      <section id="copie" aria-labelledby="copie-titre" className="mt-12 scroll-mt-24">
        <h2 id="copie-titre" className="font-display text-3xl">Ma copie</h2>
        <p className="mt-2 text-sm text-ink-600">Tes réponses restent sur cet appareil. Ouvre chaque corrigé après avoir formulé ta réponse.</p>
        <div className="mt-5 grid gap-4">{loadingAuth ? <p role="status">Ouverture de ta copie…</p> : questions.map((question, index) => {
          const storageKey = studentStorageKey(userInfo, `biogy:bac:${id}:${question.id}`);
          return <WrittenQuestion key={storageKey || question.id} storageKey={storageKey} question={question} index={index} />;
        })}</div>
      </section>

      <section id="oral" aria-labelledby="oral-titre" className="mt-12 scroll-mt-24 rounded-frame border border-ink-900/15 bg-paper-50 p-6 sm:p-8">
        <p className="section-eyebrow">Entraînement oral · 90 secondes</p>
        <h2 id="oral-titre" className="mt-2 font-display text-3xl">{apples ? 'Présenter le bilan à la coopérative' : 'Défendre sa décision devant la responsable'}</h2>
        <p className="mt-3 leading-7">{apples ? 'En 90 secondes, propose à la coopérative une phrase qu’elle peut publier. Présente un chiffre pour chaque indicateur et explique la limite de l’essai. Ton binôme te relance avec cette question : « Si les pommes perdent moins de masse, pourquoi ne pas dire qu’elles sont plus fermes ? »' : 'Sans lire ta copie, annonce ta décision, cite une comparaison chiffrée, puis explique la limite de ta conclusion. En binôme, ton partenaire te relance : « La valeur mesurée est pourtant inférieure au seuil. Pourquoi attendre ? »'}</p>
        <details className="mt-4"><summary className="cursor-pointer font-semibold text-biogy-800">Repères pour la personne qui écoute</summary><ul className="mt-3 list-disc space-y-2 pl-5">
          <li>{apples ? 'L’élève distingue-t-il conservation de la masse et fermeté ?' : 'La décision sur le lot est-elle annoncée dès le début ?'}</li>
          <li>Un chiffre est-il relié à une idée, avec son unité ou son pourcentage ?</li>
          <li>{apples ? 'L’élève défend-il une affirmation proportionnée aux résultats des quatre cagettes ?' : 'L’élève explique-t-il en ses propres mots pourquoi 2,0 g/L et 2,2 g/L ne suffisent pas à trancher ?'}</li>
        </ul></details>
      </section>
      <nav aria-label="Poursuivre la préparation" className="no-print mt-6 flex flex-wrap gap-3">
        <Link className="btn-secondary" to={apples ? '/apprendre/terminale/l3-mesures' : '/laboratoire/entrainement/controle-qualite'}>{apples ? 'Revoir la fiabilité des mesures' : 'Reprendre la règle de décision'} <ArrowRight size={16}/></Link>
        <a className="btn-ghost" href="https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique" target="_blank" rel="noreferrer"><BookOpen size={16}/> Consulter les annales officielles</a>
      </nav>
    </div>
  );
}
