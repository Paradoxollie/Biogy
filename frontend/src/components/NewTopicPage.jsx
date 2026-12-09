import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { forumCategories, loginToForum } from './ForumPage';

export default function NewTopicPage() {
  const { userInfo } = useAuth();
  const { search, pathname } = useLocation();
  if (!userInfo) return <Navigate to={loginToForum(pathname + search)} replace />;
  return <TopicForm key={userInfo._id} user={userInfo} search={search} />;
}

function TopicForm({ user, search }) {
  const key = studentStorageKey(user, 'biogy:forum:nouveau');
  const navigate = useNavigate();
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const [form, setForm] = useState(() => {
    const saved = readStorage(key);
    const category = saved?.category || new URLSearchParams(search).get('categorie');
    return {
      title: typeof saved?.title === 'string' ? saved.title : '',
      content: typeof saved?.content === 'string' ? saved.content : '',
      tags: typeof saved?.tags === 'string' ? saved.tags : '',
      category: Object.hasOwn(forumCategories, category) ? category : 'question',
    };
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [draftSaved, setDraftSaved] = useState(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const back = '/forum' + search;
  function change(field, value) {
    const next = { ...form, [field]: value };
    setForm(next);
    setDraftSaved(writeStorage(key, next));
    setClearConfirm(false);
  }
  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    if (!form.title.trim() || !form.content.trim()) {
      setError({ message: 'Écris un titre et un message avant de publier.' });
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const topic = await apiRequest('/forum/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + user.token },
        body: JSON.stringify({
          title: form.title.trim(),
          content: form.content.trim(),
          category: form.category,
          tags: form.tags.trim(),
        }),
      });
      if (!topic._id)
        throw new Error('La publication n’a pas été confirmée. Vérifie la liste des sujets avant un nouvel envoi.');
      writeStorage(key, null);
      if (alive.current) navigate('/forum/' + topic._id + search, { replace: true });
    } catch (e) {
      if (alive.current) setError(e);
    } finally {
      if (alive.current) setLoading(false);
    }
  }
  return (
    <div className="page max-w-3xl py-7 sm:py-10">
      <Link to={back} className="inline-flex items-center gap-2 text-sm text-biogy-700">
        <ArrowLeft size={16} /> Retour aux discussions
      </Link>
      <h1 className="mt-4 font-display text-display-md">Ouvrir un sujet</h1>
      <p className="mt-3 leading-7 text-ink-700">
        Donne un titre précis et indique ce que tu as déjà essayé. Les visiteurs peuvent lire ton message après
        publication.
      </p>
      <form className="card mt-5 p-5 sm:p-7" onSubmit={submit} aria-busy={loading}>
        <fieldset disabled={loading} className="grid gap-4">
          <label className="grid gap-1 text-sm font-semibold">
            Titre du sujet
            <input
              required
              maxLength={100}
              className="input"
              value={form.title}
              onChange={(e) => change('title', e.target.value)}
              placeholder="Ex. Comment choisir l’unité sur mon graphique ?"
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            <span id="topic-category-label">Catégorie</span>
            <select
              aria-labelledby="topic-category-label"
              className="input"
              value={form.category}
              onChange={(e) => change('category', e.target.value)}
            >
              {Object.entries(forumCategories).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Ton message
            <textarea
              required
              maxLength={5000}
              rows={7}
              className="input resize-y"
              value={form.content}
              onChange={(e) => change('content', e.target.value)}
              placeholder="Dans l’exercice… J’ai trouvé… Voilà ce que je ne comprends pas…"
            />
            <span className="text-right text-xs font-normal text-ink-600">
              {form.content.length} / 5 000 caractères
            </span>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Mots-clés (facultatifs)
            <input
              className="input"
              value={form.tags}
              onChange={(e) => change('tags', e.target.value)}
              placeholder="Ex. unités, graphique"
            />
            <span className="text-xs font-normal text-ink-600">Sépare les mots-clés par une virgule.</span>
          </label>
          {error && (
            <div role="alert" className="rounded-lg bg-accent-50 p-3 text-accent-900">
              {error.message}
              {error.status === 401 && (
                <Link className="ml-2 underline" to={loginToForum('/forum/nouveau' + search)}>
                  Me reconnecter
                </Link>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-primary">
              <Send size={16} />
              {loading ? 'Publication…' : 'Publier le sujet'}
            </button>
            <Link className="btn-secondary" to={back}>
              Revenir au forum
            </Link>
          </div>
        </fieldset>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink-600">
          <span>
            {draftSaved === false
              ? 'Sauvegarde locale indisponible. Copie ton brouillon avant de quitter.'
              : 'Ton brouillon est conservé sur cet appareil pour ton compte.'}
          </span>
          {Boolean(form.title || form.content || form.tags) &&
            !loading &&
            (clearConfirm ? (
              <>
                <span>Effacer le brouillon ?</span>
                <button
                  className="font-semibold underline"
                  type="button"
                  onClick={() => {
                    setForm({ title: '', content: '', category: 'question', tags: '' });
                    setDraftSaved(writeStorage(key, null));
                    setClearConfirm(false);
                  }}
                >
                  Oui, effacer
                </button>
                <button className="underline" type="button" onClick={() => setClearConfirm(false)}>
                  Garder le brouillon
                </button>
              </>
            ) : (
              <button type="button" className="underline" onClick={() => setClearConfirm(true)}>
                Effacer mon brouillon
              </button>
            ))}
        </div>
      </form>
    </div>
  );
}
