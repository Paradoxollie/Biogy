import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import { readStorage, studentStorageKey, writeStorage } from '../utils/storage';
import { loginToForum } from './ForumPage';
import { ChapterPicker, forumCategories, forumChapter } from './ForumChapters';
import ForumAvatar from './ForumAvatar';

export default function NewTopicPage() {
  const { userInfo, loadingAuth } = useAuth();
  const { search, pathname } = useLocation();
  if (loadingAuth && !userInfo) return <p role="status" className="page py-8">Ouverture du forum…</p>;
  if (!userInfo) return <Navigate to={loginToForum(pathname + search)} replace />;
  const chapter = forumChapter(new URLSearchParams(search).get('cours'))?.id || '';
  return <TopicForm key={userInfo._id + chapter} chapter={chapter} user={userInfo} search={search} />;
}

function TopicForm({ user, search, chapter }) {
  const key = studentStorageKey(user, 'biogy:forum:nouveau' + (chapter ? ':' + chapter : ''));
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
      lesson: saved?.lesson === '' ? '' : forumChapter(saved?.lesson)?.id || chapter,
      category: Object.hasOwn(forumCategories, category) ? category : 'question',
    };
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [draftSaved, setDraftSaved] = useState(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const back = '/forum' + search;
  const hasDraft = Boolean(form.title || form.content || form.tags);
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
          lesson: form.lesson,
          tags: form.tags.trim(),
        }),
      });
      if (!topic._id)
        throw new Error('La publication n’a pas été confirmée. Vérifie la liste des sujets avant un nouvel envoi.');
      writeStorage(key, null);
      if (alive.current) {
        const next = new URLSearchParams(search);
        if (form.lesson) next.set('cours', form.lesson);
        else next.delete('cours');
        if (next.has('categorie')) next.set('categorie', form.category);
        navigate('/forum/' + topic._id + (next.size ? '?' + next : ''), { replace: true });
      }
    } catch (e) {
      if (alive.current) setError(e);
    } finally {
      if (alive.current) setLoading(false);
    }
  }
  return (
    <div className="page max-w-3xl py-5 sm:py-8">
      <Link to={back} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-biogy-800 hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Retour aux discussions
      </Link>
      <h1 className="mt-2 font-display text-display-md">Ouvrir un sujet</h1>
      <div className="mt-3 flex items-center gap-2.5">
        <ForumAvatar user={user} size={36} />
        <p className="min-w-0 text-sm leading-6 text-ink-700">
          Ton message sera public{user.username && <> sous le pseudo <strong className="break-words text-ink-900">{user.username}</strong></>}. N’indique ni nom, ni établissement, ni code de connexion.
        </p>
      </div>
      <form className="card mt-4 p-4 sm:p-6" onSubmit={submit} aria-busy={loading}>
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
            <span id="topic-category-label">Rubrique du forum</span>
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
          <ChapterPicker id={form.lesson} onChange={id => change('lesson', id)} />
          <label className="grid gap-1 text-sm font-semibold">
            Ton message
            <textarea
              required
              maxLength={5000}
              rows={5}
              className="input resize-y"
              value={form.content}
              onChange={(e) => change('content', e.target.value)}
              placeholder="Dans l’exercice… J’ai trouvé… Voilà ce que je ne comprends pas…"
            />
            <span className="text-right text-xs font-normal text-ink-600">
              {form.content.length} / 5 000 caractères
            </span>
          </label>
          <details className="border-y border-surface-line">
            <summary className="cursor-pointer py-3 text-sm font-semibold text-ink-700">Mots-clés (facultatifs){form.tags.trim() && ' · renseignés'}</summary>
            <label className="mb-3 grid gap-1 text-sm text-ink-700">
              Mots-clés séparés par des virgules
              <input className="input" value={form.tags} onChange={(e) => change('tags', e.target.value)} placeholder="Ex. unités, graphique" />
            </label>
          </details>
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
        {(hasDraft || draftSaved === false) && <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink-600">
          <span>
            {draftSaved === false
              ? 'Sauvegarde locale indisponible. Copie ton brouillon avant de quitter.'
              : 'Brouillon enregistré sur cet appareil.'}
          </span>
          {hasDraft &&
            !loading &&
            (clearConfirm ? (
              <>
                <span>Effacer le brouillon ?</span>
                <button
                  className="font-semibold underline"
                  type="button"
                  onClick={() => {
                    const category = new URLSearchParams(search).get('categorie');
                    setForm({ title: '', content: '', category: Object.hasOwn(forumCategories, category) ? category : 'question', tags: '', lesson: chapter });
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
        </div>}
      </form>
    </div>
  );
}
