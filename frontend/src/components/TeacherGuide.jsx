import React, { useRef } from 'react';
import { BookOpen, Download, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { revisionPdf } from '../data/revisionPdf.mjs';
import './teacher-guide.css';

function RevisionPacks() {
  return <details className="teacher-resources">
    <summary>Formules et synthèse · Supports à distribuer</summary>
    <p>Pour une première séance de 55 min, ouvre le <a href="/supports/classe/biogy-seance.pdf" download>guide enseignant</a> et
      le <Link to="/bac/synthese/pommes" target="_blank" rel="noreferrer">dossier des pommes</Link>.
      La <a href="/supports/classe/biogy-acces.pdf" download>fiche de six QR codes</a> se projette ou s’imprime.</p>
    <div className="teacher-packs">
      <section>
        <h3>À distribuer</h3>
        <p>8 PDF avec les accès, les 28 fiches, la méthode et les sujets vierges.</p>
        <a className="btn-primary" href="/supports/biogy-eleves.zip" download>
          <Download size={15}/> Dossier élèves · ZIP
        </a>
      </section>
      <section>
        <h3>Pour l’enseignante</h3>
        <p>6 PDF avec le guide de séance et les cinq corrigés annotés.</p>
        <a className="btn-secondary" href="/supports/biogy-corriges.zip" download>
          <Download size={15}/> Guide et corrigés · ZIP
        </a>
      </section>
    </div>
    <p><b>Pour un bac blanc sur table,</b> distribue uniquement le <a href={revisionPdf('blanc')} download>sujet complet de 6 pages</a>.
      Le dossier bleu reprend la question 17 et les corrigés sont consultables sur le site.</p>
    <p>Dans le suivi par élève, choisis « Synthèses de Terminale » pour voir le premier jet, la relecture et la réécriture.
      Les compteurs de la partie I indiquent le nombre de réponses renseignées, sans les noter. Les textes restent sur l’appareil de l’élève.</p>
  </details>;
}

export default function TeacherGuide() {
  const box = useRef(null);
  const title = useRef(null);
  function open() {
    box.current.showModal();
    box.current.scrollTop = 0;
    title.current.focus({ preventScroll: true });
  }
  return <>
    <button className="btn-secondary teacher-guide-button no-print" type="button" aria-haspopup="dialog" onClick={open}>
      <BookOpen size={17} aria-hidden="true" /><span>Guide<span className="hidden sm:inline"> de classe</span></span>
    </button>
    <dialog className="teacher-guide no-print" aria-labelledby="teacher-guide-title" ref={box}
      onClick={event => { if (event.target === box.current) box.current.close(); }}>
      <div>
        <header>
          <h2 className="font-display text-[1.7rem] leading-tight outline-none" tabIndex={-1} ref={title} id="teacher-guide-title">Guide de classe</h2>
          <button type="button" className="btn-secondary" aria-label="Fermer le guide" onClick={() => box.current.close()}><X size={18} /></button>
        </header>
        <div className="teacher-guide-body">
          <RevisionPacks/>
          <p>Dans l’onglet <b>Progression</b>, tu peux préparer la séance avant même que les élèves aient un compte.</p>
          <ol>
            <li>
              <h3>Inviter ma classe</h3>
              <p>Saisis le nom du groupe et choisis « Créer le code ». Partage le lien ou le QR code avec la classe. L’invitation dure 24 h au maximum. Tu peux fermer les inscriptions à la fin de la séance.</p>
              <p>Chaque élève choisit un pseudo et note son code personnel en privé. Un élève déjà inscrit peut rejoindre le groupe depuis « Ma progression ».</p>
            </li>
            <li>
              <h3>Donner du travail</h3>
              <p>Choisis le groupe et le chapitre ou le dossier de synthèse, puis coche les étapes. Tu peux demander une seule partie du cours ou une activité précise. La date est indicative.</p>
              <p>Tu peux aussi ouvrir un cours, choisir une partie dans le plan, une activité ou le quiz puis cliquer sur « Donner à la classe ». Vérifie les étapes proposées. Une page « Ma progression » déjà ouverte reçoit la consigne sous 30 secondes si elle est visible et connectée.</p>
              <p>Une consigne est active par groupe. La remplacer garde les résultats. Les étapes déjà réalisées comptent, même si elles précèdent la consigne.</p>
            </li>
            <li>
              <h3>Suivre le groupe</h3>
              <p>Utilise ce bouton sous la consigne, puis filtre par « Consigne à terminer ». Un clic sur le pseudo ouvre le détail. Tu peux activer l’actualisation toutes les 30 secondes pendant que l’onglet est visible.</p>
              <p>Pour isoler la séance, ouvre « Travail de la séance » et indique l’heure de début. Les dates correspondent aux enregistrements reçus. Une absence de résultat peut aussi venir d’un travail hors connexion.</p>
            </li>
          </ol>
          <aside>
            <h3>Exemple en Terminale</h3>
            <p>Dans <Link to="/apprendre/terminale/s1-enzymes-voies#figure-interactive" target="_blank" rel="noopener noreferrer">S1 · Enzymes et voies métaboliques<span className="sr-only"> (nouvel onglet)</span></Link>, demande d’interpréter la figure, de terminer le quiz puis de corriger les erreurs. Projette la figure en plein écran et fais justifier une réponse à l’oral avant d’afficher le corrigé.</p>
          </aside>
          <details>
            <summary>Comment projeter un lien vers une seule question ?</summary>
            <p>Dans les activités guidées, clique sur le numéro de la question puis sur « Partager » en haut de la page. Vérifie la destination. Tu peux projeter le QR code, le télécharger ou copier le lien. Il ouvre un contenu public. Pour inscrire les élèves au groupe, utilise « Inviter ma classe ».</p>
            <p>À côté de chaque question, « Documents » permet de revoir les données et de revenir à sa rédaction. Pour un tableau trop large, « Lire ligne par ligne » affiche chaque valeur avec son intitulé.</p>
          </details>
          <details>
            <summary>Comment lire les résultats ?</summary>
            <p>Une ouverture de cours indique une visite. L’élève signale sa lecture. Pour les questions rédigées, le suivi indique qu’une réponse a été saisie. Seule une copie de TP envoyée te donne accès au texte.</p>
            <p>La réussite porte sur les derniers essais complets. Dans « Quiz à reprendre en classe », ouvre une question pour distinguer les propositions choisies et les erreurs déjà corrigées. Les reprises laissent le score intact. Deux jours après une correction, « Qu’ai-je retenu ? » propose une nouvelle vérification.</p>
            <p>Ouvre un pseudo puis « Bilan individuel » pour préparer un échange sur papier ou en PDF. Le bilan reprend le niveau ou le chapitre choisi. Pour vérifier le raisonnement, demande à l’élève d’expliquer sa réponse.</p>
          </details>
          <details>
            <summary>Quel export choisir ?</summary>
            <p>Choisis le groupe, le chapitre ou le pseudo avant d’ouvrir « Excel et CSV ». La sélection entière est exportée, même si la liste occupe plusieurs pages. Vérifie les trois premières lignes dans l’aperçu.</p>
            <p>Le classeur Excel sépare cours, quiz, essais, activités et copies. Les dates sont à l’heure de Paris. Le CSV contient un tableau à la fois, avec point-virgule et heures UTC. « Par chapitre » produit des synthèses sans pseudos.</p>
            <p>Les trois questions du défi quotidien ont leur propre tableau. Le premier score de chaque journée est conservé pour les 28 derniers défis terminés par niveau. Il reste séparé des quiz et des activités.</p>
          </details>
          <details>
            <summary>Comment préparer une fiche papier ?</summary>
            <p>Dans le chapitre, ouvre le cours, les activités, le bilan ou le quiz puis « Imprimer ». Choisis la partie utile. Pour les activités et quiz, imprime séparément la fiche élève et son corrigé. Les figures interactives et les copies fictives ont aussi leur propre fiche.</p>
          </details>
          <details>
            <summary>Un élève a perdu son code ou changé de groupe</summary>
            <p>Vérifie son identité en privé. Ouvre son pseudo puis « Code perdu » pour créer un accès temporaire. L’élève choisira un mot de passe à la connexion. Pour un changement de groupe, modifie le champ dans sa fiche ou choisis « Organiser les groupes » pour plusieurs élèves.</p>
          </details>
          <details>
            <summary>Que faut-il garder confidentiel ?</summary>
            <p>Tous les administrateurs ont accès au suivi de tous les groupes et aux TP remis. Garde la liste reliant les pseudos aux élèves hors du site. Évite de projeter le tableau de bord. L’export par élève contient les pseudos et les résultats de la sélection.</p>
            <p>Sur un ordinateur partagé, rappelle aux élèves d’attendre la synchronisation, de sauvegarder leurs textes puis de choisir « Quitter un poste partagé ». <Link to="/aide#confidentialite" target="_blank" rel="noopener noreferrer">Lire l’aide destinée aux élèves<span className="sr-only"> (nouvel onglet)</span></Link></p>
          </details>
        </div>
      </div>
    </dialog>
  </>;
}
