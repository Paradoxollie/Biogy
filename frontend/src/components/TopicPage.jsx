import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CornerDownRight, LockKeyhole, Paperclip, Pin, Send, ThumbsUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import ForumAvatar, { forumAuthorHue } from './ForumAvatar';
import { forumDate, loginToForum } from './ForumPage';
import { ForumCategory, ChapterLink } from './ForumChapters';

const PAGE_SIZE = 20;
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

// L’API encode les caractères HTML et les retours à la ligne. React affiche ensuite du texte.
function messageText(content) {
  return String(content || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, entity) => entities[entity]);
}

function ActionError({ error }) {
  const { pathname, search } = useLocation();
  return (
    <p role="alert" className="mt-3 text-sm text-accent-900">
      {error.message}
      {error.status === 401 && (
        <Link className="ml-2 underline" to={loginToForum(pathname + search)}>
          Me reconnecter
        </Link>
      )}
    </p>
  );
}

function Attachments({ files = [] }) {
  const links = files.filter((file) => /^https?:\/\//i.test(file.url));
  if (!links.length) return null;
  return (
    <ul aria-label="Pièces jointes" className="mt-4 flex flex-wrap gap-3">
      {links.map((file, i) => (
        <li key={i}>
          <a
            className="inline-flex max-w-full flex-col gap-1 break-all text-sm text-biogy-700 underline"
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {file.type === 'image' && (
              <img className="max-h-44 max-w-full rounded-lg object-contain" src={file.url} alt="" loading="lazy" />
            )}
            {file.name || 'Pièce jointe ' + (i + 1)}
            <span className="sr-only">(nouvel onglet)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function memberName(user) {
  return user?.username || 'Membre non identifié';
}

function replyParentId(reply) {
  return reply.parentDiscussion?._id || reply.parentDiscussion;
}

function replyParentName(reply, root, authors) {
  if (Object.prototype.hasOwnProperty.call(reply, 'replyToUser')) return memberName(reply.replyToUser);
  const parentId = replyParentId(reply) || root._id;
  return memberName(reply.parentDiscussion?.user || authors.get(parentId));
}

function PostByline({ author, viewer, topicAuthor, date, label, parentName, edited }) {
  const mine = Boolean(viewer?._id && viewer._id === author?._id);
  const startedTopic = Boolean(topicAuthor?._id && topicAuthor._id === author?._id);
  const moment = date && new Date(date);
  const validDate = moment && Number.isFinite(moment.getTime());
  return (
    <header className="forum-post-byline">
      <ForumAvatar user={author} size={parentName ? 38 : 46} />
      <div className="forum-post-who">
        <div className="forum-post-nameline">
          <strong className="forum-post-name">{memberName(author)}</strong>
          {mine && <span className="forum-post-me">Toi</span>}
        </div>
        <span className="forum-post-context">
          {parentName ? <><CornerDownRight aria-hidden="true" size={14} />En réponse à {parentName}</> : label}
          {startedTopic && label !== 'Message initial' && ' · Auteur du sujet'}
        </span>
      </div>
      <span className="forum-post-date">
        {validDate && (
          <time dateTime={moment.toISOString()}>
            {forumDate(date)} · {moment.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </time>
        )}
        {edited && ' · modifié'}
      </span>
    </header>
  );
}

function OpeningMessage({ topic, viewer }) {
  return (
    <article
      className="forum-post"
      style={{ '--author-hue': forumAuthorHue(topic.user) }}
      aria-label={'Message initial de ' + memberName(topic.user)}
    >
      <PostByline author={topic.user} viewer={viewer} topicAuthor={topic.user} date={topic.createdAt} label="Message initial" />
      <div className="forum-post-body">
        <p className="whitespace-pre-wrap break-words leading-7 text-ink-800">{messageText(topic.content)}</p>
      </div>
    </article>
  );
}

function Message({ msg, user, topicAuthor, label, parentName, request, update, remove, replyTo, closed }) {
  const [mode, setMode] = useState('');
  const [edit, setEdit] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const author = memberName(msg.user);
  const canEdit = Boolean(user && (user.role === 'admin' || (user._id && user._id === msg.user?._id)));
  const liked = Boolean(user && msg.likes?.includes(user._id));
  async function act(action) {
    if (busy) return;
    if (action === 'edit' && !edit.trim()) {
      setError(new Error('Écris un message avant d’enregistrer.'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const path = '/forum/discussions/' + msg._id;
      if (action === 'edit') {
        const updated = await request(path, 'PUT', { content: edit.trim() });
        update(msg._id, { content: updated.content, isEdited: true, editedAt: updated.editedAt });
      } else if (action === 'delete') {
        await request(path, 'DELETE');
        remove(msg);
      } else {
        const data = await request(path + '/like', 'POST');
        update(msg._id, { likes: data.likes });
      }
      setMode('');
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <article
      className={'forum-post' + (parentName ? ' forum-post-reply' : '')}
      style={{ '--author-hue': forumAuthorHue(msg.user) }}
      aria-label={parentName ? 'Réponse de ' + author + ' à ' + parentName : label + ' de ' + author}
    >
      <PostByline
        author={msg.user}
        viewer={user}
        topicAuthor={topicAuthor}
        date={msg.createdAt}
        label={label}
        parentName={parentName}
        edited={msg.isEdited}
      />
      <div className="forum-post-body">
        {msg.isDeleted ? (
          <p className="mt-3 italic text-ink-600">Message supprimé</p>
        ) : (
          <>
            {mode === 'edit' ? (
              <form
                className="mt-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  act('edit');
                }}
              >
                <label className="block text-sm font-semibold">
                  Modifier le message
                  <textarea
                    autoFocus
                    required
                    maxLength={5000}
                    disabled={busy}
                    className="input mt-2"
                    rows={4}
                    value={edit}
                    onChange={(e) => setEdit(e.target.value)}
                  />
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button disabled={busy} className="btn-primary">
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-secondary"
                    onClick={() => {
                      setMode('');
                      setError(null);
                    }}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : (
              <p className="mt-3 whitespace-pre-wrap break-words leading-7 text-ink-800">{messageText(msg.content)}</p>
            )}
            <Attachments files={msg.attachments} />
            {mode === 'delete' ? (
              <div className="mt-4 rounded-lg bg-accent-50 p-3">
                <p>Supprimer ce message ?</p>
                <div className="mt-2 flex gap-2">
                  <button disabled={busy} className="btn-secondary" onClick={() => act('delete')}>
                    Oui, supprimer
                  </button>
                  <button
                    disabled={busy}
                    className="btn-ghost"
                    onClick={() => {
                      setMode('');
                      setError(null);
                    }}
                  >
                    Garder le message
                  </button>
                </div>
              </div>
            ) : (
              !mode && (
                <div className="forum-post-actions mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  {user ? (
                    <button
                      className="btn-ghost min-h-10 px-2"
                      aria-pressed={liked}
                      disabled={busy}
                      onClick={() => act('like')}
                    >
                      <ThumbsUp size={14} /> Utile ({msg.likes?.length || 0})
                    </button>
                  ) : (
                    Boolean(msg.likes?.length) && (
                      <span>
                        {msg.likes.length} avis utile{msg.likes.length > 1 ? 's' : ''}
                      </span>
                    )
                  )}
                  {user && !closed && replyTo && (
                    <button className="min-h-10 font-semibold text-biogy-700" onClick={() => replyTo(msg)}>
                      Répondre à ce message
                    </button>
                  )}
                  {canEdit && (
                    <>
                      <button
                        className="min-h-10 underline"
                        disabled={busy}
                        onClick={() => {
                          setEdit(messageText(msg.content));
                          setMode('edit');
                          setError(null);
                        }}
                      >
                        Modifier
                      </button>
                      <button
                        className="min-h-10 underline"
                        disabled={busy}
                        onClick={() => {
                          setMode('delete');
                          setError(null);
                        }}
                      >
                        Supprimer
                      </button>
                    </>
                  )}
                </div>
              )
            )}
            {error && <ActionError error={error} />}
          </>
        )}
      </div>
    </article>
  );
}

function ReplyForm({ target, clearTarget, request, topicId, posted, fieldRef }) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const urls = files.map((item) => URL.createObjectURL(item));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);
  function select(e) {
    const added = Array.from(e.target.files || []);
    e.target.value = '';
    if (
      files.length + added.length > 5 ||
      added.some((f) => !f.type.startsWith('image/') || f.size > 50 * 1024 * 1024)
    ) {
      setError(new Error('Choisis jusqu’à cinq images de 50 Mo maximum chacune.'));
      return;
    }
    setFiles([...files, ...added]);
    setError(null);
  }
  async function send(e) {
    e.preventDefault();
    if (busy) return;
    if (!text.trim()) {
      setError(new Error('Écris ta réponse avant de publier.'));
      return;
    }
    setBusy(true);
    setError(null);
    let data = { content: text.trim(), parentDiscussionId: target?._id };
    if (files.length) {
      const upload = new FormData();
      upload.append('content', data.content);
      if (target) upload.append('parentDiscussionId', target._id);
      files.forEach((f) => upload.append('images', f));
      data = upload;
    }
    try {
      const created = await request('/forum/topics/' + topicId + '/discussions', 'POST', data);
      if (!created._id)
        throw new Error('La publication n’a pas pu être confirmée. Vérifie les messages avant de renvoyer ta réponse.');
      posted(created, target, files.length);
      setText('');
      setFiles([]);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form id="repondre" onSubmit={send} className="card mt-5 p-5 sm:p-7">
      <fieldset disabled={busy}>
        <legend className="font-display text-2xl">Ta réponse</legend>
        <p className="mt-1 text-sm leading-6 text-ink-600">Ta réponse et tes images seront publiques sous ton pseudo. Garde pour toi ton code, ton nom et ceux de tes camarades.</p>
        {target && (
          <div className="my-3 flex flex-wrap items-center gap-3 border-l-2 border-biogy-600 pl-3 text-sm">
            <ForumAvatar user={target.user} size={32} />
            <span>En réponse à <strong>{memberName(target.user)}</strong></span>
            <button className="underline" type="button" onClick={clearTarget}>
              Répondre au sujet à la place
            </button>
          </div>
        )}
        <label className="mt-3 block text-sm">
          Message
          <textarea
            ref={fieldRef}
            required
            maxLength={5000}
            className="input mt-1"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Explique ton raisonnement ou cite le passage du cours qui t’a aidé."
          />
        </label>
        <label className="mt-4 block text-sm">
          <span className="inline-flex items-center gap-2">
            <Paperclip size={15} /> Joindre des images (5 maximum)
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={select}
            className="mt-1 block w-full min-w-0 text-sm"
          />
        </label>
        {files.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {files.map((f, i) => (
              <li key={i} className="max-w-40 break-all text-xs">
                {previews[i] && <img className="h-16 w-20 rounded object-cover" alt="" src={previews[i]} />}
                <span className="block">{f.name}</span>
                <button
                  type="button"
                  className="min-h-10 underline"
                  aria-label={'Retirer ' + f.name}
                  onClick={() => setFiles(files.filter((_, n) => n !== i))}
                >
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}
        {error && <ActionError error={error} />}
        <button className="btn-primary mt-4">
          <Send size={15} />
          {busy ? 'Publication…' : 'Publier ma réponse'}
        </button>
      </fieldset>
    </form>
  );
}

export default function TopicPage() {
  const { id } = useParams();
  const { userInfo } = useAuth();
  return <Thread key={id + ':' + (userInfo?._id || 'guest')} id={id} user={userInfo} />;
}

function Thread({ id, user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const listParams = new URLSearchParams(params);
  listParams.delete('messages');
  const back = '/forum' + (listParams.size ? '?' + listParams.toString() : '');
  const page = Math.max(1, parseInt(params.get('messages'), 10) || 1);
  const [topic, setTopic] = useState(null);
  const [topicError, setTopicError] = useState(null);
  const [list, setList] = useState(null);
  const [retry, setRetry] = useState(0);
  const [retryList, setRetryList] = useState(0);
  const [target, setTarget] = useState(null);
  const [notice, setNotice] = useState('');
  const [deleteMode, setDeleteMode] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const field = useRef(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const path = '/forum/topics/' + id;
  useEffect(() => {
    let active = true;
    setTopicError(null);
    apiRequest(path)
      .then((data) => {
        if (active) setTopic(data);
      })
      .catch((e) => {
        if (active) setTopicError(e);
      });
    return () => {
      active = false;
    };
  }, [path, retry]);
  useEffect(() => {
    let active = true;
    apiRequest(path + '/discussions?page=' + page + '&limit=' + PAGE_SIZE)
      .then((data) => {
        if (!Array.isArray(data.discussions)) throw new Error('Les messages n’ont pas pu être chargés.');
        if (active) setList({ page, ...data });
      })
      .catch((e) => {
        if (active) setList({ page, error: e.message });
      });
    return () => {
      active = false;
    };
  }, [path, page, retryList]);
  const current = list?.page === page ? list : null;
  function changePage(number) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete('messages');
    else next.set('messages', number);
    setTarget(null);
    setParams(next, { preventScrollReset: true });
  }
  function request(url, method, data) {
    const headers = { Authorization: 'Bearer ' + user.token };
    const options = { method, headers };
    if (data instanceof FormData) options.body = data;
    else if (data) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(data);
    }
    return apiRequest(url, options);
  }
  function update(id, properties) {
    const withChange = (item) => (item._id === id ? { ...item, ...properties } : item);
    setList((prev) =>
      prev?.discussions
        ? {
            ...prev,
            discussions: prev.discussions.map((m) => ({ ...withChange(m), replies: m.replies?.map(withChange) })),
          }
        : prev,
    );
  }
  function remove(msg) {
    const hasReplies = current?.discussions.some((root) =>
      root.replies?.some((reply) => replyParentId(reply) === msg._id),
    );
    if (!msg.parentDiscussion || hasReplies) update(msg._id, { isDeleted: true, content: '', attachments: [] });
    else
      setList((prev) =>
        prev?.discussions
          ? {
              ...prev,
              discussions: prev.discussions.map((m) => ({
                ...m,
                replies: m.replies?.filter((r) => r._id !== msg._id),
              })),
            }
          : prev,
      );
    setRetryList((n) => n + 1);
  }
  function posted(created, parent, fileCount) {
    if (!mounted.current) return;
    setNotice(
      (created.attachments?.length || 0) < fileCount
        ? 'Réponse publiée. Certaines images n’ont pas été enregistrées.'
        : 'Ta réponse a été publiée.',
    );
    if (parent) {
      setList((prev) =>
        prev?.discussions
          ? {
              ...prev,
              discussions: prev.discussions.map((m) =>
                m._id === parent._id ? { ...m, replies: [...(m.replies || []), created] } : m,
              ),
            }
          : prev,
      );
    } else {
      const last = Math.max(1, Math.ceil(((current?.pagination?.total || 0) + 1) / PAGE_SIZE));
      if (last !== page) changePage(last);
      setRetryList((n) => n + 1);
    }
    setTarget(null);
  }
  function replyTo(msg) {
    setTarget(msg);
    field.current?.focus();
  }
  async function deleteTopic() {
    setDeleting(true);
    try {
      await request(path, 'DELETE');
      if (mounted.current) navigate(back, { replace: true });
    } catch (e) {
      if (mounted.current) {
        setNotice(e.message);
        setDeleting(false);
      }
    }
  }
  return (
    <div className="page max-w-4xl pb-12 pt-6 sm:pt-9">
      <Link to={back} className="inline-flex min-h-10 items-center gap-2 text-sm text-biogy-700">
        <ArrowLeft size={16} /> Retour aux discussions
      </Link>
      {topicError ? (
        <div className="card mt-4 p-5">
          <h1 className="font-display text-3xl">
            {topicError.status === 404 ? 'Sujet introuvable' : 'Lecture du sujet indisponible'}
          </h1>
          <p role="alert" className="mt-2">
            {topicError.message}
          </p>
          <button className="btn-secondary mt-3" onClick={() => setRetry((n) => n + 1)}>
            Réessayer
          </button>
        </div>
      ) : !topic ? (
        <p role="status" className="p-5">
          Chargement du sujet…
        </p>
      ) : (
        <>
          <header className="mt-3 border-b border-surface-line pb-5">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <ForumCategory category={topic.category} />
              <ChapterLink id={topic.lesson} />
              {topic.isSticky && (
                <span className="inline-flex items-center gap-1">
                  <Pin size={14} /> Épinglé
                </span>
              )}
              {topic.isClosed && (
                <span className="inline-flex items-center gap-1">
                  <LockKeyhole size={14} /> Fermé
                </span>
              )}
            </div>
            <h1 className="mt-3 break-words font-display text-display-md">{topic.title}</h1>
            <div className="mt-3 flex items-center gap-2 text-sm text-ink-600">
              <ForumAvatar user={topic.user} size={27} />
              <p>Ouvert par <strong>{memberName(topic.user)}</strong> le {forumDate(topic.createdAt)} · {topic.views || 0} vue{topic.views > 1 ? 's' : ''}</p>
            </div>
            {topic.tags?.length > 0 && (
              <p className="mt-2 break-words text-sm text-ink-600">Mots-clés · {topic.tags.join(', ')}</p>
            )}
          </header>
          <div role="status" className={notice ? 'my-4 rounded-lg bg-biogy-50 p-3 text-biogy-900' : ''}>
            {notice}
          </div>
          <section aria-label="Messages du sujet" className="forum-thread mt-5">
            {!current ? (
              <p role="status" className="p-5">
                Chargement des messages…
              </p>
            ) : current.error ? (
              <div className="p-5">
                <p role="alert">{current.error}</p>
                <button
                  className="btn-secondary mt-3"
                  onClick={() => {
                    setList(null);
                    setRetryList((n) => n + 1);
                  }}
                >
                  Recharger les messages
                </button>
              </div>
            ) : (
              <>
                {!current.discussions.length && page > 1 && (
                  <button className="btn-secondary" onClick={() => changePage(1)}>Revenir aux premiers messages</button>
                )}
                <ol className="forum-thread-messages">
                  {page === 1 && topic.content && (topic.showOpeningContent === true ||
                    (topic.showOpeningContent == null && !current.discussions.length)) && (
                    <li><OpeningMessage topic={topic} viewer={user} /></li>
                  )}
                  {current.discussions.map((msg, i) => {
                    const initial = Boolean(!msg.isDeleted && topic.openingDiscussionId && msg._id === topic.openingDiscussionId);
                    const authors = new Map((msg.replies || []).map((reply) => [reply._id, reply.user]));
                    authors.set(msg._id, msg.user);
                    const props = { user, topicAuthor: topic.user, request, update, remove, closed: topic.isClosed };
                    return (
                      <li key={msg._id} className="min-w-0">
                        <Message
                          {...props}
                          msg={msg}
                          label={
                            msg.isDeleted ? 'Message supprimé' : initial ? 'Message initial' : 'Message ' + ((page - 1) * PAGE_SIZE + i + 1)
                          }
                          replyTo={replyTo}
                        />
                        {msg.replies?.length > 0 && (
                          <ol className="forum-thread-replies" aria-label={'Réponses au message de ' + memberName(msg.user)}>
                            {msg.replies.map((reply) => (
                              <li key={reply._id}>
                                <Message
                                  {...props}
                                  msg={reply}
                                  label={reply.isDeleted ? 'Message supprimé' : 'Réponse'}
                                  parentName={replyParentName(reply, msg, authors)}
                                />
                              </li>
                            ))}
                          </ol>
                        )}
                      </li>
                    );
                  })}
                </ol>
                {current.pagination?.pages > 1 && (
                  <nav
                    aria-label="Pages des messages"
                    className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-line p-4"
                  >
                    <button disabled={page === 1} className="btn-secondary" onClick={() => changePage(page - 1)}>
                      <ArrowLeft size={15} /> Précédents
                    </button>
                    <span className="text-sm">
                      Page {page} sur {current.pagination.pages}
                    </span>
                    <button
                      disabled={page >= current.pagination.pages}
                      className="btn-secondary"
                      onClick={() => changePage(page + 1)}
                    >
                      Suivants <ArrowRight size={15} />
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>
          {topic.isClosed ? (
            <p className="card mt-5 p-5">Ce sujet est fermé. Les échanges restent disponibles à la lecture.</p>
          ) : user ? (
            <ReplyForm
              target={target}
              clearTarget={() => setTarget(null)}
              topicId={id}
              request={request}
              posted={posted}
              fieldRef={field}
            />
          ) : (
            <div className="card mt-5 p-5">
              <p>Connecte-toi avec ton compte pour participer.</p>
              <Link className="btn-primary mt-3" to={loginToForum(location.pathname + location.search)}>
                Me connecter pour répondre
              </Link>
            </div>
          )}
          {user?.role === 'admin' && (
            <div className="mt-5 text-sm">
              {deleteMode ? (
                <>
                  <p>Supprimer ce sujet et tous ses messages ?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button disabled={deleting} className="btn-secondary" onClick={deleteTopic}>
                      Confirmer la suppression du sujet
                    </button>
                    <button disabled={deleting} className="btn-ghost" onClick={() => setDeleteMode(false)}>
                      Annuler
                    </button>
                  </div>
                </>
              ) : (
                <button className="btn-ghost" onClick={() => setDeleteMode(true)}>
                  Supprimer ce sujet
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
