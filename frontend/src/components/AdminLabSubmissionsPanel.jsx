import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, ChevronRight, RefreshCw } from 'lucide-react';
import { apiRequest } from '../services/request';
import { normalizeSearch } from '../data/courseIndex';
import SubmittedCopy from './SubmittedCopy';
import './copies.css';

const REVIEW_STATUS_OPTIONS = [
  { value: 'submitted', label: 'À corriger' },
  { value: 'reviewed', label: 'Corrigée' },
  { value: 'follow-up', label: 'À reprendre' },
];

const formatDate = (value) => new Date(value).toLocaleString('fr-FR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const AUTO_REVIEW_LABELS = {
  correct: 'Correct',
  incorrect: 'À reprendre',
  missing: 'Non renseigné',
  detailed: 'Développé',
  brief: 'Trop court',
};

const formatAutoReviewValue = (item, value) => {
  if (value === null || value === undefined || value === '') {
    return 'non renseigné';
  }

  if (item?.type === 'choice') {
    if (value === 'good') {
      return 'bonne';
    }

    if (value === 'bad') {
      return 'mauvaise';
    }
  }

  return typeof value === 'string' || typeof value === 'number' ? value : 'non renseigné';
};


function ReviewChecks({ review }) {
  const { score, items, writing, teacherNote } = review;
  return <details className="copy-checks">
    <summary className="cursor-pointer py-3 font-semibold">
      Vérifications automatiques · {score.earned}/{score.total} réussies
      {score.ratio != null && ' (' + score.ratio + ' %)'}
    </summary>
    <p className="mb-3 text-sm leading-6 text-ink-700">{teacherNote}</p>
    {[items, writing].map((checks, i) => checks?.length ? <div key={i}>
      <h4 className="mb-1 mt-4 font-semibold">{i ? 'Repères de rédaction' : 'Résultats et valeurs attendues'}</h4>
      <dl>{checks.map(item => <div key={item.key}>
        <dt>{item.label}</dt>
        <dd>
          <strong className={['correct','detailed'].includes(item.status) ? 'text-biogy-800' : 'text-accent-800'}>
            {AUTO_REVIEW_LABELS[item.status] || item.status}
          </strong>
          {!i && <p>Élève · {formatAutoReviewValue(item, item.actual)}{item.actual != null && item.unit ? ' ' + item.unit : ''}
            <br />Attendu · {formatAutoReviewValue(item, item.expected ?? 'à calculer')}{item.expected != null && item.unit ? ' ' + item.unit : ''}</p>}
          {item.hint && <p className="mt-1 text-ink-700">{item.hint}</p>}
        </dd>
      </div>)}</dl>
    </div> : null)}
  </details>;
}

const reviewLabel = item => REVIEW_STATUS_OPTIONS.find(option => option.value === item.review?.status)?.label || 'À corriger';

function CopyReview({ summary, token, drafts, onSaved, onUnauthorized, saving, setSaving, onBack }) {
  const id = summary._id;
  const [copy, setCopy] = useState(null);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [form, setForm] = useState({});
  const [previous, setPrevious] = useState('');
  const [conflict, setConflict] = useState(false);
  const notice = useRef(null);

  useEffect(() => {
    let current = true;
    setError('');
    setSavedNotice('');
    setCopy(null);
    setConflict(false);
    apiRequest('/admin/lab-submissions/' + id, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(data => {
        if (!current) return;
        const draft = drafts.current.get(id);
        const changed = draft && draft.updatedAt !== data.updatedAt;
        setCopy(data);
        setForm(draft && !changed ? draft : { status: data.review?.status || 'submitted', feedback: data.review?.feedback || '' });
        setPrevious(changed ? draft.feedback : '');
        if (changed) setSavedNotice('La copie ou sa correction a changé. Ton commentaire précédent reste disponible ci-dessous.');
      }).catch(err => {
        if (!current) return;
        if (err.status === 401) onUnauthorized();
        else setError(err.message);
      });
    return () => { current = false; };
  }, [id, token, drafts, reload, onUnauthorized]);

  function edit(update) {
    const next = { ...form, ...update, updatedAt: copy.updatedAt };
    setForm(next);
    setSavedNotice('');
    drafts.current.set(id, next);
  }

  async function saveReview(event) {
    event.preventDefault();
    if (!copy || saving || conflict) return;
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      const { submission } = await apiRequest('/admin/lab-submissions/' + id + '/review', {
        method: 'PUT', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: form.status, feedback: form.feedback, version: copy.version, updatedAt: copy.updatedAt }),
      });
      drafts.current.delete(id);
      setPrevious('');
      setCopy({ ...copy, updatedAt: submission.updatedAt, review: submission.review });
      setForm({ status: submission.review.status, feedback: submission.review.feedback });
      setSavedNotice('Correction enregistrée. L’élève peut la consulter dans « Mes TP envoyés ».');
      onSaved(submission);
    } catch (err) {
      if (err.status === 401) return onUnauthorized();
      setConflict(err.status === 409);
      setError(err.message);
    } finally { setSaving(false); }
  }

  const again = <button type="button" className="study-tool" onClick={() => setReload(n => n + 1)}>
    <RefreshCw size={15} />{copy ? 'Ouvrir la dernière version' : 'Réessayer'}
  </button>;
  if (!copy) return error ? <div role="alert" className="notice">{error} {again}</div> : <p role="status">Ouverture de la copie…</p>;
  const changed = form.status !== copy.review?.status || form.feedback !== (copy.review?.feedback || '');
  return <article className="copy-detail">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-biogy-800">{copy.activityTitle}</p>
        <h3 className="mt-2 font-display text-3xl">{copy.usernameSnapshot}</h3>
        <p className="mt-1 text-sm leading-6 text-ink-600">
          {formatDate(copy.lastSubmittedAt)} · Version {copy.version} · {copy.answerCount}/{copy.fieldCount || '—'} champs renseignés
        </p>
      </div>
      <button type="button" className="study-tool" onClick={() => notice.current?.focus()}><ArrowDown size={16} />Écrire un retour</button>
    </div>
    {copy.autoReview && <ReviewChecks review={copy.autoReview} />}
    <SubmittedCopy html={copy.submissionHtml} title={'Copie de ' + copy.usernameSnapshot} />
    <form className="space-y-4" onSubmit={saveReview}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="scroll-mt-24 font-display text-2xl" ref={notice} tabIndex={-1}>Ton retour à {copy.usernameSnapshot}</h4>
        <label className="flex items-center gap-3 text-sm font-medium">Statut
          <select id="review-status" className="input min-w-0" value={form.status} disabled={saving || conflict} onChange={e => edit({ status: e.target.value })}>
            {REVIEW_STATUS_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>
      {previous && <div className="rounded-frame bg-accent-50 p-4 text-sm leading-6">
        <p className="font-semibold">Ton brouillon sur la version précédente</p>
        <p className="whitespace-pre-wrap">{previous}</p>
        <button type="button" className="study-tool" onClick={() => { edit({ feedback: [form.feedback, previous].filter(Boolean).join('\n') }); setPrevious(''); }}>Ajouter ce texte au commentaire</button>
      </div>}
      <label className="block text-sm font-medium" htmlFor="review-feedback">Commentaire visible par l’élève après enregistrement
        <textarea id="review-feedback" rows={4} className="input mt-2 leading-6" value={form.feedback} readOnly={saving || conflict}
          placeholder="Un point réussi, une piste à retravailler…" onChange={e => edit({ feedback: e.target.value })} />
      </label>
      {savedNotice && <p role="status" className="text-sm font-medium leading-6 text-biogy-800"><Check className="mr-2 inline" size={16} />{savedNotice}</p>}
      {error && <div role="alert" className="notice">{error} {conflict && again}</div>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className="study-tool" onClick={onBack}><ArrowUp size={15} />Liste des copies</button>
        <button className="btn-primary" disabled={saving || conflict || !changed}>{saving ? 'Enregistrement…' : 'Enregistrer la correction'}</button>
      </div>
      {changed && <p className="text-sm text-ink-600">Brouillon non publié. Il reste disponible dans l’espace enseignant jusqu’à ce que tu quittes cet espace ou recharges la page.</p>}
    </form>
  </article>;
}

function AdminLabSubmissionsPanel({ userInfo, onUnauthorized, drafts, returnToStudent }) {
  const [params, setParams] = useSearchParams();
  const [copies, setCopies] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [group, setGroup] = useState('');
  const [reload, setReload] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const list = useRef(null);
  const detail = useRef(null);
  const requested = params.get('copie');
  const { token } = userInfo;

  useEffect(() => {
    let current = true;
    setError('');
    setLoading(true);
    apiRequest('/admin/lab-submissions', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(data => { if (current) setCopies(data); })
      .catch(err => {
        if (!current) return;
        if (err.status === 401) onUnauthorized();
        else setError(err.message);
      }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [token, onUnauthorized, reload]);

  const selected = requested ? copies?.find(c => c._id === requested) : copies?.[0];
  const groups = [...new Set(copies?.map(c => c.user?.studyGroup).filter(Boolean))].sort();
  const filtered = (copies || []).filter(c =>
    (!status || c.review?.status === status) &&
    (!group || (group === '*' ? !c.user?.studyGroup : c.user?.studyGroup === group)) &&
    normalizeSearch([c.usernameSnapshot, c.user?.username, c.activityTitle].join(' ')).includes(normalizeSearch(query))
  );
  function open(id) {
    setParams({ onglet: 'lab', copie: id }, { replace: true });
    requestAnimationFrame(() => { detail.current?.focus({ preventScroll: true }); detail.current?.scrollIntoView({ block: 'start' }); });
  }
  function onSaved(submission) {
    setCopies(prev => prev.map(item => item._id === submission._id ?
      { ...item, review: submission.review, updatedAt: submission.updatedAt } : item));
  }
  return <section>
    {returnToStudent && <Link to="/admin?onglet=suivi" className="study-tool mb-3">← Retour à la fiche de suivi</Link>}
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-3xl">TP envoyés par les élèves</h2>
        <p className="mt-2 text-sm leading-6 text-ink-700">
          Sélectionne un envoi pour lire le travail de l’élève et lui transmettre un retour.
        </p>
      </div>
      <button className="study-tool" disabled={saving || loading} onClick={() => setReload(n => n + 1)}>
        <RefreshCw size={15} />{loading ? 'Chargement…' : 'Actualiser la liste'}
      </button>
    </div>
    {error && <p role="alert" className="notice my-4">{error}</p>}
    {copies && (copies.length ? <div className="copies-grid">
      <div ref={list} tabIndex={-1} className="copy-picker">
        <input type="search" className="input" placeholder="Pseudo ou titre du TP" aria-label="Pseudo ou titre du TP"
          value={query} onChange={event => setQuery(event.target.value)} />
        <div className="flex flex-wrap gap-2">
          <select aria-label="Groupe de classe" className="input" value={group} onChange={e => setGroup(e.target.value)}>
            <option value="">Tous les groupes</option>
            <option value="*">Sans groupe</option>
            {groups.map(name => <option key={name}>{name}</option>)}
          </select>
          <select aria-label="État des corrections" className="input" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">Tous les statuts</option>
            {REVIEW_STATUS_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 text-sm text-ink-700">
          <span role="status">{filtered.length} sur {copies.length} copie{copies.length > 1 ? 's' : ''}</span>
          {(status || group || query) && <button className="study-tool" onClick={() => { setGroup(''); setStatus(''); setQuery(''); }}>Effacer les filtres</button>}
        </div>
        {filtered.length ? <div className="copy-list">
          {filtered.map(item => <button key={item._id} aria-pressed={selected?._id === item._id} onClick={() => open(item._id)} disabled={saving}>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <strong className="mr-auto text-base font-semibold">{item.usernameSnapshot}</strong>
              <span className={item.review?.status === 'reviewed' ? 'font-medium text-biogy-800' : 'font-medium text-accent-800'}>{reviewLabel(item)}</span>
              <ChevronRight className="shrink-0 text-biogy-700" size={16} aria-hidden="true" />
            </span>
            <span className="mt-1 block">{item.activityTitle}</span>
            <span className="mt-1 block text-xs leading-5 text-ink-600">
              {item.user?.studyGroup && item.user.studyGroup + ' · '}{formatDate(item.lastSubmittedAt)} · v{item.version}
            </span>
          </button>)}
        </div> : <p className="text-sm text-ink-700">Aucune copie pour ces filtres.</p>}
      </div>
      <div ref={detail} tabIndex={-1} className="min-w-0 scroll-mt-24">
        {selected ? <CopyReview key={selected._id} summary={selected} token={token}
          drafts={drafts} saving={saving} setSaving={setSaving} onUnauthorized={onUnauthorized} onSaved={onSaved}
          onBack={() => { list.current.focus({ preventScroll: true }); list.current.scrollIntoView({ block: 'start' }); }} />
          : <p role="alert" className="notice">Cette copie est introuvable. Choisis un autre envoi dans la liste.</p>}
      </div>
    </div> : <p className="progress-empty mt-6">Aucune copie envoyée pour le moment.</p>)}
  </section>;
}

export default AdminLabSubmissionsPanel;
