import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ImagePlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BROWSER_API_URL } from '../config';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { notebookKey, personalProjectKey } from '../data/projectNotebook';

const captionLimit = 500;
const fileLimit = 50 * 1024 * 1024;
const galleryLink = <Link to="/projets" className="inline-flex min-h-11 items-center gap-2 text-sm text-ink-600"><ArrowLeft size={15} /> Projets</Link>;

function SubmissionForm({ user, personal }) {
  const key = studentStorageKey(user, personal ? 'biogy:projet:legende:libre:v1' : 'biogy:projet:legende:v1');
  const [caption, setCaption] = useState(() => {
    const stored = readStorage(key);
    return typeof stored === 'string' ? stored : '';
  });
  const [book] = useState(() => readStorage(studentStorageKey(user, personal ? personalProjectKey : notebookKey)));
  const conclusion = typeof book?.conclusion === 'string' ? book.conclusion.trim() : '';
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('editing');
  const [stored, setStored] = useState(true);
  const [consent, setConsent] = useState(false);
  const sending = status === 'sending';
  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function editCaption(value) {
    setCaption(value);
    setStored(writeStorage(key, value || null));
  }
  function selectFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const invalid = !/^(image|video)\//.test(selected.type) ? 'Choisis une image ou une vidéo.'
      : selected.size > fileLimit ? 'Le fichier dépasse la limite de 50 Mo. Choisis une version plus légère.' : '';
    setError(invalid);
    setFile(invalid ? null : selected);
    setConsent(false);
    if (invalid) event.target.value = '';
  }
  async function submit(event) {
    event.preventDefault();
    if (sending || !file || !consent || caption.length > captionLimit) return;
    setStatus('sending');
    setError('');
    const body = new FormData();
    body.append('file', file);
    body.append('caption', caption.trim());
    try {
      const res = await fetch(`${BROWSER_API_URL}/posts`, { method: 'POST', headers: { Authorization: `Bearer ${user.token}` }, body });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.post?._id) throw Error(data?.message || 'L’envoi n’a pas abouti. Ton brouillon est toujours disponible.');
      setFile(null);
      editCaption('');
      setConsent(false);
      setStatus('sent');
    } catch (reason) {
      setError(reason instanceof TypeError ? 'Connexion interrompue. Vérifie ta connexion avant de réessayer.' : reason.message);
      setStatus('editing');
    }
  }
  if (status === 'sent') return <section role="status" className="mt-6 rounded-frame border border-biogy-300 bg-biogy-50 p-6 sm:p-8">
    <CheckCircle2 className="text-biogy-700" size={30} />
    <h2 className="mt-3 font-display text-3xl">Contribution en attente de validation</h2>
    <p className="mt-2 leading-7 text-ink-700">L’enseignant a reçu ton fichier et ta légende. Ta contribution apparaîtra dans la galerie publique après son accord.</p>
    <div className="mt-4 flex flex-wrap gap-3"><Link to="/projets?envois=1" className="btn-primary">Suivre mon envoi <ArrowRight size={16} /></Link><button type="button" className="btn-secondary" onClick={() => setStatus('editing')}>Préparer un autre envoi</button></div>
  </section>;
  return <form onSubmit={submit} aria-busy={sending} className="mt-7 space-y-5">
    <fieldset disabled={sending} className="min-w-0 space-y-5">
      <div className="rounded-frame border border-surface-line bg-white p-5 sm:p-7">
        <label htmlFor="file-input" className="inline-flex items-center gap-2 font-display text-2xl"><ImagePlus size={21} /> Image ou vidéo du projet</label>
        <p id="file-help" className="mt-2 text-sm leading-6 text-ink-600">Choisis un document qui montre ton résultat. Taille maximale de 50 Mo.</p>
        <input id="file-input" name="file" type="file" accept="image/*,video/*" aria-describedby="file-help" onChange={selectFile} required className="mt-4 block max-w-full text-sm file:mr-3 file:cursor-pointer file:rounded-pill file:border file:border-surface-line file:bg-paper-50 file:px-3 file:py-2 file:text-ink-900" />
        {file && preview && <figure className="mt-4 grid place-items-center rounded-card bg-paper-200 p-3">
          {file.type.startsWith('video/') ? <video src={preview} controls playsInline preload="metadata" aria-label="Aperçu de la vidéo choisie" className="max-h-64 max-w-full" /> : <img src={preview} alt="Aperçu du fichier choisi" className="max-h-64 max-w-full object-contain" />}
          <figcaption className="mt-2 break-all text-sm text-ink-600">{file.name}</figcaption>
        </figure>}
      </div>
      <div className="rounded-frame border border-surface-line bg-white p-5 sm:p-7">
        <label htmlFor="caption" className="font-display text-2xl">Légende du résultat <span className="font-sans text-sm font-normal text-ink-600">(facultatif)</span></label>
        <p id="caption-help" className="mt-2 text-sm leading-6 text-ink-600">Indique ce que tu as comparé, cite une valeur avec son unité si elle en a une, puis explique ce que tu en conclus.</p>
        {conclusion && !caption && <button type="button" onClick={() => editCaption(conclusion)} className="btn-secondary mt-3"><BookOpen size={15} /> Reprendre ma conclusion du carnet</button>}
        <textarea id="caption" rows={4} maxLength={captionLimit} aria-describedby="caption-help caption-count" aria-invalid={caption.length > captionLimit} className="input mt-3 w-full resize-y leading-7" value={caption} onChange={event => editCaption(event.target.value)} />
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-ink-600"><span>{stored ? 'Brouillon de légende sur cet appareil.' : 'La sauvegarde locale est indisponible.'}</span><span id="caption-count">{caption.length} / {captionLimit}</span></div>
        {caption.length > captionLimit && <p role="status" className="mt-2 font-semibold text-accent-800">Raccourcis ta conclusion à 500 caractères pour l’envoyer.</p>}
      </div>
      <label className="flex items-start gap-3 rounded-frame border border-surface-line bg-paper-50 p-5 text-sm leading-6 text-ink-700">
        <input id="consent" type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={consent} onChange={event => setConsent(event.target.checked)} required />
        <span>J’autorise Biogy à enregistrer le fichier et sa légende et à les afficher dans la galerie publique avec mon identifiant après validation par l’enseignant.</span>
      </label>
    </fieldset>
    {error && <p role="alert" className="rounded-frame border border-accent-300 bg-accent-50 p-4 text-accent-900">{error}</p>}
    <button type="submit" className="btn-primary" disabled={sending || !file || !consent || caption.length > captionLimit}>{sending ? 'Envoi en cours…' : 'Envoyer à l’enseignant pour validation'} <ArrowRight size={16} /></button>
  </form>;
}

export default function ShareProjectPage() {
  const { userInfo, loadingAuth } = useAuth();
  const [params] = useSearchParams();
  const personal = params.get('sujet') === 'libre';
  const query = personal ? '?sujet=libre' : '';
  return <article className="page max-w-3xl pb-12 pt-6">
    {galleryLink}
    <p className="eyebrow mt-4">Projet de classe</p>
    <h1 className="mt-3 font-display text-display-lg">Proposer une contribution</h1>
    <p className="mt-3 leading-7 text-ink-600">Tu choisis le fichier et la légende à transmettre. Les autres pages de ton carnet restent sur cet appareil.</p>
    {loadingAuth ? <p role="status" className="mt-5">Vérification de la connexion…</p> : userInfo?.token
      ? <SubmissionForm key={`${userInfo._id || userInfo.username}-${personal}`} user={userInfo} personal={personal} />
      : <section className="mt-6 rounded-frame border border-surface-line bg-white p-6">
        <h2 className="font-display text-2xl">Connecte-toi pour envoyer ton projet</h2>
        <p className="mt-2 leading-7 text-ink-600">Ton identifiant permet à l’enseignant de retrouver ta contribution. Si tu as travaillé en visiteur, copie ta conclusion avant de te connecter. Ton compte possède son propre carnet.</p>
        <div className="mt-4 flex flex-wrap gap-3"><Link to={`/login?redirect=${encodeURIComponent('/partager-projet' + query)}`} className="btn-primary">Se connecter</Link><Link to={`/projets/carnet${query}#conclusion`} className="btn-secondary">Ouvrir le carnet visiteur</Link></div>
      </section>}
  </article>;
}
