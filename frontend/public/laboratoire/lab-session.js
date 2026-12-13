(function initBiogyLabSession() {
  const authStorageKey = 'userInfo';
  const fieldSelector = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]), textarea, select';
  const autosaveDelayMs = 500;

  const body = document.body;

  if (!body || !body.dataset.activityId) {
    return;
  }

  const activityId = body.dataset.activityId;
  const activityTitle = body.dataset.activityTitle || document.title;
  let teacherUnlocked = false;
  let teacherRequestPending = false;
  let submitting = false;
  const apiBaseUrl = body.dataset.apiBase || '/api';
  const legacyDraftKey = `biogy:lab:${activityId}:draft`;
  const transferKey = `biogy:lab:${activityId}:reprise`;

  let autosaveTimer = null;
  let messageTimer = null;

  const storageGet = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const storageSet = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const storageRemove = (key) => { try { localStorage.removeItem(key); } catch {} };

  const safeJsonParse = (value) => {
    try {
      return JSON.parse(value);
    } catch (error) {
      return null;
    }
  };

  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const getAuth = () => safeJsonParse(storageGet(authStorageKey));
  const ownerOf = auth => auth?.token ? (auth._id ? `eleve:${encodeURIComponent(auth._id)}` : null) : 'invite';
  // Le propriétaire est celui du formulaire affiché, même si un autre onglet change de compte.
  const pageOwner = ownerOf(getAuth());
  const resetKey = 'biogy:poste:' + (pageOwner === 'invite' ? 'invite' : 'compte');
  const resetStamp = storageGet(resetKey);
  const hasReset = () => storageGet(resetKey) !== resetStamp;
  const scopedKey = name => pageOwner && `biogy:${pageOwner}:lab:${activityId}:${name}`;
  const draftKey = scopedKey('draft');
  const receiptKey = scopedKey('last-submission');
  const draftStorage = () => pageOwner === 'invite' ? window.sessionStorage : window.localStorage;
  const readDraft = () => {
    if (!draftKey) return null;
    try {
      const saved = safeJsonParse(draftStorage().getItem(draftKey));
      if (saved) return saved;
      const legacy = safeJsonParse(storageGet(legacyDraftKey));
      const ownerId = getAuth()?._id;
      if (pageOwner !== 'invite' && ownerId && (legacy?.ownerId || legacy?.userId) === ownerId) {
        if (storageSet(draftKey, JSON.stringify(legacy))) storageRemove(legacyDraftKey);
        return legacy;
      }
    } catch { /* Le formulaire reste utilisable quand le stockage est bloqué. */ }
    return null;
  };
  const writeDraft = state => {
    if (!draftKey || hasReset()) return false;
    try { draftStorage().setItem(draftKey, JSON.stringify(state)); return true; } catch { return false; }
  };
  const persistAuth = (value) => {
    if (value?.token && !hasReset()) {
      storageSet(authStorageKey, JSON.stringify(value));
    }
  };
  const clearAuth = () => { storageRemove(authStorageKey); lockTeacherMode(); };

  const isTeacherUnlocked = () => teacherUnlocked;

  const findQuestionCard = (questionNumber) => Array.from(document.querySelectorAll('.card'))
    .find((card) => card.querySelector('.q-num')?.textContent.trim() === String(questionNumber));

  const ensureElementId = (element, nextId) => {
    if (element && !element.id) {
      element.id = nextId;
    }
  };

  const normalizeGoodBadSelect = (select) => {
    if (!select) {
      return;
    }

    const options = Array.from(select.options);

    if (options[0]) {
      options[0].value = '';
    }
    if (options[1]) {
      options[1].value = 'good';
    }
    if (options[2]) {
      options[2].value = 'bad';
    }
  };

  const assignActivityFieldIds = () => {
    const q2Card = findQuestionCard(2);
    ensureElementId(q2Card?.querySelector('textarea.student-answer'), 'q2-reasoning');

    const q8Card = findQuestionCard(8);
    ensureElementId(q8Card?.querySelector('textarea.student-answer'), 'q8-analysis');

    const q9Card = findQuestionCard(9);
    ensureElementId(q9Card?.querySelector('textarea.student-answer'), 'q9-conclusion');

    const q10Rows = Array.from(document.querySelectorAll('.source-table tbody tr'));
    const q10Ids = [
      ['q10-balance-source', 'q10-balance-type'],
      ['q10-rincage-source', 'q10-rincage-type'],
      ['q10-pipetage-source', 'q10-pipetage-type'],
      ['q10-temperature-source', 'q10-temperature-type'],
      ['q10-lecture-source', 'q10-lecture-type'],
    ];

    q10Rows.forEach((row, index) => {
      const [sourceId, typeId] = q10Ids[index] || [];
      const [sourceField, typeField] = row.querySelectorAll('textarea, input');

      ensureElementId(sourceField, sourceId);
      ensureElementId(typeField, typeId);
    });

    const q12Card = findQuestionCard(12);
    if (q12Card) {
      const caseIds = ['a', 'b', 'c', 'd'];
      const caseCards = Array.from(q12Card.querySelectorAll('.jf-card'));

      caseCards.forEach((caseCard, index) => {
        const [justesseSelect, fideliteSelect] = caseCard.querySelectorAll('select');
        const caseId = caseIds[index];

        ensureElementId(justesseSelect, `q12-case-${caseId}-justesse`);
        ensureElementId(fideliteSelect, `q12-case-${caseId}-fidelite`);
        normalizeGoodBadSelect(justesseSelect);
        normalizeGoodBadSelect(fideliteSelect);
      });

      ensureElementId(q12Card.querySelector('textarea.student-answer'), 'q12-own-analysis');
    }
  };

  const getFields = () => Array.from(document.querySelectorAll(fieldSelector))
    .filter((field) => !field.closest('[data-biogy-runtime="ignore"], [data-teacher-slot]'));

  const ensureFieldKeys = () => {
    getFields().forEach((field, index) => {
      if (!field.getAttribute('aria-label') && !field.labels?.length) {
        const row = field.closest('tr');
        const cell = field.closest('td');
        const column = cell && field.closest('table')?.querySelectorAll('thead th')[cell.cellIndex]?.textContent;
        const rowTitle = row?.querySelector('td, th')?.textContent;
        const caseMatch = field.id.match(/^q12-case-([a-d])-(justesse|fidelite)$/);
        const label = caseMatch ? `Cas ${caseMatch[1].toUpperCase()} — ${caseMatch[2] === 'fidelite' ? 'Fidélité' : 'Justesse'}`
          : rowTitle ? `${rowTitle} — ${column || 'Réponse'}`
          : field.id === 'targetScale' ? 'Échelle de la cible : grammes par anneau'
          : field.parentElement.querySelector('label')?.textContent || field.placeholder || field.parentElement.textContent;
        field.setAttribute('aria-label', label.trim().replace(/\s+/g, ' ').slice(0,240));
      }
      if (!field.dataset.biogyKey) {
        field.dataset.biogyKey = field.id || field.name || `field-${field.dataset.biogyLegacyIndex || index + 1}`;
      }
    });
  };

  const setFieldValue = (field, value) => {
    if (field.tagName === 'TEXTAREA' || field.tagName === 'SELECT') {
      field.value = value;
      return;
    }

    if (field.type === 'checkbox' || field.type === 'radio') {
      field.checked = Boolean(value);
      return;
    }

    field.value = value;
  };

  const collectFields = () => {
    ensureFieldKeys();

    return getFields().reduce((result, field) => {
      const key = field.dataset.biogyKey;
      let value = '';

      if (field.type === 'checkbox' || field.type === 'radio') {
        value = field.checked;
      } else {
        value = field.value;
      }

      result[key] = value;
      return result;
    }, {});
  };

  // Les trois champs préremplis paramètrent le document. Ils font partie
  // du brouillon, mais pas des réponses attribuées à l’élève.
  const isResponse = field => !['targetScale', 'conf-mref', 'q9-mref-student'].includes(field.id);
  const responses = () => getFields().filter(isResponse);
  const hasValue = (value) => {
    if (typeof value === 'boolean') {
      return value;
    }

    return String(value || '').trim() !== '';
  };

  const collectState = () => {
    const fields = collectFields();

    return {
      savedAt: new Date().toISOString(),
      fields,
      answerCount: responses().filter(field => hasValue(fields[field.dataset.biogyKey])).length,
      fieldCount: responses().length,
      targetPoints: typeof window.biogyGetTargetPoints === 'function' ? window.biogyGetTargetPoints() : [],
    };
  };

  const syncDerivedWidgets = () => {
    if (typeof window.updateMean === 'function') {
      window.updateMean();
    }

    if (typeof window.renderTarget === 'function') {
      window.renderTarget();
    }
  };

  const restoreState = (state) => {
    if (!state || typeof state !== 'object') {
      return;
    }

    ensureFieldKeys();
    const fields = state.fields || {};

    getFields().forEach((field) => {
      const currentKey = field.dataset.biogyKey;
      const legacyKey = `field-${field.dataset.biogyLegacyIndex}`;
      const key = Object.prototype.hasOwnProperty.call(fields, currentKey) ? currentKey : legacyKey;
      if (Object.prototype.hasOwnProperty.call(fields, key)) {
        setFieldValue(field, fields[key]);
      }
    });

    if (Array.isArray(state.targetPoints) && typeof window.biogySetTargetPoints === 'function') {
      window.biogySetTargetPoints(state.targetPoints);
    }
    syncDerivedWidgets();
  };

  const saveDraft = (message, silent = false) => {
    const state = collectState();
    if (!writeDraft(state)) { updateMessage('La sauvegarde locale est indisponible. Télécharge ta copie avant de quitter la page.', 'error'); return state; }
    if (!silent) updateMessage(message || `Brouillon enregistré à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`, 'info');
    updateSessionPills(state);
    return state;
  };

  const scheduleAutosave = () => {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => saveDraft('', true), autosaveDelayMs);
  };

  const escapeAttributeValue = (value) => String(value).replace(/"/g, '&quot;');

  const removeRuntimeElements = (root) => {
    root.querySelectorAll('[data-biogy-runtime], .site-header, .skip-link, .sheet-index, .back-to-copy, .progress-bar, .mode-banner, link[rel="icon"]').forEach((element) => element.remove());
    root.querySelectorAll('script, [data-teacher-slot], .prof-block, .prof-note').forEach((element) => element.remove());
    root.querySelectorAll('*').forEach((element) => { Array.from(element.attributes).forEach((attr) => { if (/^on/i.test(attr.name)) element.removeAttribute(attr.name); }); });
    root.querySelectorAll('link[href$="lab-session.css"]').forEach((element) => element.remove());
  };

  const createReadonlySubmissionHtml = (userInfo, downloaded = false) => {
    ensureFieldKeys();

    const clone = document.documentElement.cloneNode(true);
    const cloneBody = clone.querySelector('body');
    const cloneHead = clone.querySelector('head');

    removeRuntimeElements(clone);

    if (cloneBody) {
      cloneBody.classList.remove('prof-mode');
    }

    const modeBanner = clone.querySelector('#modeBanner');
    if (modeBanner) {
      modeBanner.classList.remove('visible');
    }

    const sourceFields = getFields();
    sourceFields.forEach((field) => {
      const key = field.dataset.biogyKey;
      const cloneField = clone.querySelector(`[data-biogy-key="${escapeAttributeValue(key)}"]`);

      if (!cloneField) {
        return;
      }

      if (cloneField.tagName === 'TEXTAREA') {
        const printed = document.createElement('div');
        printed.className = 'printed-answer';
        printed.textContent = field.value || '—';
        cloneField.replaceWith(printed);
        return;
      } else if (cloneField.tagName === 'SELECT') {
        Array.from(cloneField.options).forEach((option) => {
          option.selected = option.value === field.value;
          option.toggleAttribute('selected', option.selected);
        });
      } else if (cloneField.type === 'checkbox' || cloneField.type === 'radio') {
        cloneField.checked = field.checked;
        cloneField.toggleAttribute('checked', field.checked);
      } else {
        cloneField.setAttribute('value', field.value);
        cloneField.value = field.value;
      }

      cloneField.setAttribute('readonly', 'readonly');
      cloneField.setAttribute('data-biogy-exported', 'true');
    });

    const exportStyle = document.createElement('style');
    exportStyle.textContent = `
      input, textarea, select, button { pointer-events: none !important; }
      .printed-answer { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 2rem; background: #e7f5ef; padding: 8px; color: #112e2b; }
      .annexe-content { display: block !important; }
      .calc-btn, .target-controls { display: none; }
      .biogy-submission-banner { max-width: 960px; margin: 0 auto 20px; padding: 18px 22px; border-radius: 16px; border: 1px solid #d9e9ee; background: #f3fbfd; color: #1f4250; font-family: system-ui, sans-serif; overflow-wrap: anywhere; }
      .biogy-submission-banner h2 { margin: 0 0 6px; font-size: 20px; color: #18323f; }
      .biogy-submission-banner p { margin: 0; font-size: 14px; line-height: 1.7; }
    `;

    cloneHead.appendChild(exportStyle);

    const infoBanner = document.createElement('div');
    infoBanner.className = 'biogy-submission-banner';
    infoBanner.innerHTML = `
      <h1 style="font:500 24px/1.3 Georgia,serif">${escapeHtml(activityTitle)}</h1>
      <p>Copie ${downloaded ? 'téléchargée' : 'envoyée'} par <strong>${escapeHtml(userInfo.username)}</strong> le ${new Date().toLocaleString('fr-FR')}.</p>
    `;

    cloneBody.insertBefore(infoBanner, cloneBody.firstChild);

    return `<!DOCTYPE html>\n${clone.outerHTML}`;
  };

  const downloadFilledCopy = () => {
    if (reloadIfOwnerChanged()) return;
    const userInfo = getAuth() || { username: 'copie-eleve' };
    const html = createReadonlySubmissionHtml(userInfo, true);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${activityId}-${userInfo.username}.html`;
    link.click();

    URL.revokeObjectURL(url);
    updateMessage('Copie téléchargée sur cet appareil.', 'success');
  };

  const redirectToLogin = (path = '/login') => {
    const state = saveDraft('Brouillon enregistré avant la connexion.');
    const target = new URL(window.location.pathname, location.origin);
    if (pageOwner === 'invite' && hasWork(state)) {
      const ticket = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
      try {
        sessionStorage.setItem(transferKey, JSON.stringify({ ticket, time: Date.now(), state }));
        target.searchParams.set('reprise', ticket);
      } catch {
        updateMessage('Télécharge ton brouillon avant de te connecter : ce navigateur ne peut pas le conserver.', 'error');
        return;
      }
    }
    window.location.assign(`${path}?redirect=${encodeURIComponent(target.pathname + target.search)}`);
  };

  const submitCopy = async () => {
    if (submitting || reloadIfOwnerChanged()) return;
    const userInfo = getAuth();

    if (!userInfo?.token || !pageOwner) {
      updateMessage('Connecte-toi pour envoyer ta copie. Ton brouillon a été conservé.', 'info');
      redirectToLogin();
      return;
    }

    const state = saveDraft('Préparation de la copie...');
    const payload = {
      activityId,
      activityTitle,
      pagePath: window.location.pathname,
      answerCount: state.answerCount,
      fieldCount: state.fieldCount,
      formState: state,
      submissionHtml: createReadonlySubmissionHtml(userInfo),
    };

    try {
      submitting = true;
      toolbar.querySelector('#biogySubmitButton').disabled = true;
      updateMessage('Envoi de la copie en cours...', 'info');

      const response = await fetch(`${apiBaseUrl}/lab/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();

      if (getAuth()?.token !== userInfo.token) { reloadIfOwnerChanged(); return; }
      if (response.status === 401) {
        updateMessage('La session a expiré. Reconnecte-toi pour envoyer ta copie.', 'error');
        redirectToLogin();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l’envoi de la copie.');
      }

      if (reloadIfOwnerChanged()) return;
      if (!data.submission?._id || !Number.isFinite(Date.parse(data.submission.lastSubmittedAt))) {
        throw new Error('L’envoi n’a pas été confirmé. Vérifie « Mes TP envoyés » avant de réessayer.');
      }
      if (receiptKey) storageSet(receiptKey, JSON.stringify({
        submittedAt: data.submission.lastSubmittedAt,
        username: userInfo.username,
      }));

      updateSessionPills(state);
      updateMessage('TP envoyé. Tu peux suivre sa correction dans « Mes TP envoyés ».', 'success');
    } catch (error) {
      console.error(error);
      updateMessage(error.name === 'TimeoutError' ? 'La confirmation n’est pas arrivée. Ton brouillon est conservé. Vérifie « Mes TP envoyés » avant de réessayer.' : error.message || 'Erreur lors de l’envoi de la copie.', 'error');
    } finally { submitting = false; toolbar.querySelector('#biogySubmitButton').disabled = false; }
  };

  const unlockTeacherMode = async () => {
    if (teacherRequestPending) return;
    const auth = getAuth();
    if (!auth?.token) { updateMessage('Connecte-toi avec ton compte professeur pour ouvrir les corrections.', 'info'); redirectToLogin(); return; }
    teacherRequestPending = true;
    try {
      const response = await fetch(`${apiBaseUrl}/lab/activities/${encodeURIComponent(activityId)}/corrections`, { headers: { Authorization: `Bearer ${auth.token}` }, signal: AbortSignal.timeout(15000) });
      const data = await response.json();
      if (getAuth()?.token !== auth.token) { reloadIfOwnerChanged(); return; }
      if (!response.ok) throw new Error(response.status === 403 ? 'Les corrections sont réservées au compte professeur.' : data.message || 'Corrections temporairement indisponibles.');
      Object.entries(data.corrections).forEach(([key, html]) => {
        const slot = document.querySelector(`[data-teacher-slot="${key}"]`);
        if (slot) slot.innerHTML = html;
      });
      teacherUnlocked = true;
      window.__biogyOriginalToggleProf?.();
      updateTeacherStatus();
      updateMessage('Mode professeur activé pour cette session.', 'success');
    } catch (error) { updateMessage(error.name === 'TimeoutError' ? 'Le serveur met du temps à répondre. Réessaie dans un instant.' : error.message, 'error'); }
    finally { teacherRequestPending = false; }
  };

  const lockTeacherMode = () => {
    teacherUnlocked = false;
    document.querySelectorAll('[data-teacher-slot]').forEach((slot) => { slot.replaceChildren(); });
    if (document.body.classList.contains('prof-mode')) window.__biogyOriginalToggleProf?.();
    updateTeacherStatus();
  };

  const wrapTeacherMode = () => {
    if (typeof window.toggleProf !== 'function') {
      return;
    }

    window.__biogyOriginalToggleProf = window.toggleProf;

    window.toggleProf = () => {
      if (document.body.classList.contains('prof-mode')) {
        window.__biogyOriginalToggleProf();
        updateTeacherStatus();
        return;
      }

      if (isTeacherUnlocked()) {
        window.__biogyOriginalToggleProf();
        updateTeacherStatus();
        return;
      }

      unlockTeacherMode();
    };
  };

  const toolbar = document.createElement('section');
  toolbar.className = 'biogy-session-toolbar';
  toolbar.id = 'ma-copie';
  toolbar.setAttribute('aria-label', 'Ma copie');
  toolbar.dataset.biogyRuntime = 'toolbar';
  toolbar.innerHTML = `
    <div class="biogy-session-toolbar__inner">
      <div class="biogy-session-toolbar__row">
        <div class="biogy-session-toolbar__meta">
          <a class="biogy-session-pill biogy-session-pill--brand" href="/laboratoire">Laboratoire</a>
          <div class="biogy-session-pill biogy-session-pill--auth" id="biogyAuthPill">Connexion non requise pour travailler</div>
          <div class="biogy-session-pill biogy-session-pill--teacher" id="biogyTeacherPill" hidden>Mode professeur verrouillé</div>
        </div>
        <div class="biogy-session-toolbar__actions">
          <button type="button" class="biogy-session-button biogy-session-button--ghost" id="biogySaveButton">Sauvegarder</button>
          <button type="button" class="biogy-session-button biogy-session-button--secondary" id="biogyDownloadButton">Télécharger ma copie</button>
          <button type="button" class="biogy-session-button biogy-session-button--primary" id="biogySubmitButton">Envoyer ma copie</button>
        </div>
      </div>
      <div class="biogy-session-toolbar__help">
        <span id="biogySaveHint">Brouillon dans cet onglet. Connecte-toi pour l’envoyer.</span>
        <button type="button" class="biogy-resume" id="biogyResume" hidden>Reprendre au premier champ vide</button>
        <a href="/mes-copies">Mes TP envoyés</a>
      </div>
    </div>
  `;

  const messageHost = document.createElement('div');
  messageHost.className = 'biogy-session-message-host';
  messageHost.setAttribute('role', 'status');
  messageHost.dataset.biogyRuntime = 'message-host';

  const messageElement = document.createElement('div');
  messageElement.className = 'biogy-session-message';
  messageElement.id = 'biogySessionMessage';
  messageHost.appendChild(messageElement);

  const authPill = toolbar.querySelector('#biogyAuthPill');
  const teacherPill = toolbar.querySelector('#biogyTeacherPill');
  const resume = toolbar.querySelector('#biogyResume');

  function hideMessage() {
    messageElement.textContent = '';
    messageElement.className = 'biogy-session-message';
  }

  function updateMessage(message, tone, options = {}) {
    const persist = options.persist ?? tone === 'error';

    clearTimeout(messageTimer);
    messageElement.textContent = message;
    messageElement.className = `biogy-session-message biogy-session-message--${tone} is-visible`;

    if (!persist) {
      const lastMessage = message;
      messageTimer = window.setTimeout(() => {
        if (messageElement.textContent === lastMessage) {
          hideMessage();
        }
      }, 4200);
    }
  }

  function updateTeacherStatus() {
    if (document.body.classList.contains('prof-mode')) {
      teacherPill.textContent = 'Mode professeur actif';
      teacherPill.classList.add('is-unlocked');
      return;
    }

    if (isTeacherUnlocked()) {
      teacherPill.textContent = 'Mode professeur déverrouillé';
      teacherPill.classList.add('is-unlocked');
      return;
    }

    teacherPill.textContent = 'Mode professeur verrouillé';
    teacherPill.classList.remove('is-unlocked');
  }

  function updateSessionPills(state) {
    const userInfo = getAuth();
    const lastSubmission = receiptKey && safeJsonParse(storageGet(receiptKey));

    if (userInfo?.username) {
      authPill.textContent = userInfo.username;
    } else {
      authPill.textContent = 'Invité';
    }

    if (state) {
      const answered = `${state.answerCount}/${state.fieldCount || 0}`;
      authPill.textContent += ` · ${answered} champs renseignés`;
      resume.hidden = !state.answerCount || state.answerCount === state.fieldCount;
    }

    if (lastSubmission?.submittedAt) {
      authPill.textContent += ` · Dernier envoi ${new Date(lastSubmission.submittedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    }
  }

  function handleHeaderLogout(event) {
    event.preventDefault();
    saveDraft('Brouillon enregistré avant la déconnexion.');
    clearAuth();
    renderHeaderAuth(null);
    updateSessionPills(collectState());
    closeHeaderMenu();
    window.location.assign('/login');
  }

  async function refreshAuthState(state) {
    const storedUser = getAuth();
    renderHeaderAuth(storedUser);

    if (!storedUser?.token) {
      updateSessionPills(state);
      return null;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${storedUser.token}`,
        },
      });

      if (getAuth()?.token !== storedUser.token) { reloadIfOwnerChanged(); return null; }
      if (response.ok) {
        const profile = await response.json();
        if (getAuth()?.token !== storedUser.token) { reloadIfOwnerChanged(); return null; }
        const nextUser = {
          ...storedUser,
          _id: profile._id || storedUser._id,
          username: profile.username || storedUser.username,
          role: profile.role || storedUser.role,
        };

        persistAuth(nextUser);
        if (reloadIfOwnerChanged()) return null;
        renderHeaderAuth(nextUser);
        updateSessionPills(state);
        return nextUser;
      }

      if (response.status === 401) {
        clearAuth();
        if (reloadIfOwnerChanged()) return null;
        renderHeaderAuth(null);
        updateSessionPills(state);
        return null;
      }
    } catch (error) {
      console.error('Erreur lors de la synchronisation du profil:', error);
    }

    updateSessionPills(state);
    return storedUser;
  }

  function getHeaderElements() {
    return {
      authDesktop: document.querySelector('#biogyHeaderAuthDesktop'),
      authMobile: document.querySelector('#biogyHeaderAuthMobile'),
      menuToggle: document.querySelector('#biogyNavToggle'),
      mobileMenu: document.querySelector('#biogyNavMobileMenu'),
    };
  }

  function setHeaderMenuState(isOpen) {
    const { menuToggle, mobileMenu } = getHeaderElements();

    if (!menuToggle || !mobileMenu) {
      return;
    }

    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.hidden = !isOpen;
    mobileMenu.classList.toggle('is-open', isOpen);
  }

  function closeHeaderMenu() {
    setHeaderMenuState(false);
  }

  function bindHeaderActions() {
    const { authDesktop, authMobile } = getHeaderElements();

    [authDesktop, authMobile].forEach((root) => {
      if (!root) {
        return;
      }

      root.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeHeaderMenu);
      });

      root.querySelectorAll('[data-biogy-action="logout"]').forEach((button) => {
        button.addEventListener('click', handleHeaderLogout);
      });
    });
  }

  function renderHeaderAuth(userInfo) {
    const { authDesktop, authMobile } = getHeaderElements();
    const isTeacher = userInfo?.role === 'admin';
    document.getElementById('profBtn').hidden = !isTeacher;
    teacherPill.hidden = !isTeacher;
    toolbar.querySelector('#biogySaveHint').textContent = userInfo?.token
      ? 'Brouillon automatique sur cet appareil. Seul ton dernier envoi est corrigé.'
      : 'Brouillon dans cet onglet. Connecte-toi pour l’envoyer.';

    if (authDesktop) {
      authDesktop.innerHTML = userInfo?.username
        ? `
          <a class="site-profile-link" href="/profile">Mon profil</a>
          ${userInfo.role === 'admin' ? '<a class="site-admin-button" href="/admin?onglet=suivi">Suivi</a>' : ''}
          <button type="button" class="site-logout-button" data-biogy-action="logout">Déconnexion</button>
        `
        : `
          <a class="site-auth-link" href="/login">Se connecter</a>
          <a class="site-auth-button" href="/register">S’inscrire</a>
        `;
    }

    if (authMobile) {
      authMobile.innerHTML = userInfo?.username
        ? `
          <a class="site-mobile-link" href="/profile">Mon profil</a>
          ${userInfo.role === 'admin' ? '<a class="site-mobile-link site-mobile-link--admin" href="/admin?onglet=suivi">Suivi</a>' : ''}
          <button type="button" class="site-mobile-button" data-biogy-action="logout">Déconnexion</button>
        `
        : `
          <a class="site-mobile-link" href="/login">Se connecter</a>
          <a class="site-mobile-link site-mobile-link--register" href="/register">S’inscrire</a>
        `;
    }

    bindHeaderActions();
  }

  const header = document.querySelector('.site-header');
  const container = document.querySelector('.container');

  if (header) {
    header.insertAdjacentElement('afterend', toolbar);
    toolbar.insertAdjacentElement('afterend', messageHost);
  }
  if (!header && container) {
    container.insertAdjacentElement('beforebegin', messageHost);
  } else if (!header && !container) {
    body.insertAdjacentElement('afterbegin', messageHost);
  }

  assignActivityFieldIds();
  ensureFieldKeys();
  getFields().forEach(field => {
    if (field.tagName === 'SELECT') {
      const selected = [...field.options].findIndex(option => option.defaultSelected);
      field.selectedIndex = selected >= 0 ? selected : 0;
    } else {
      setFieldValue(field, ['checkbox', 'radio'].includes(field.type) ? field.defaultChecked : field.defaultValue);
    }
  });
  const blankState = collectState();
  function hasWork(state) {
    return state && (JSON.stringify(state.fields) !== JSON.stringify(blankState.fields)
      || JSON.stringify(state.targetPoints || []) !== JSON.stringify(blankState.targetPoints));
  }
  function reloadIfOwnerChanged() {
    if (hasReset()) {
      document.body.style.visibility = 'hidden';
      clearTimeout(autosaveTimer);
      lockTeacherMode();
      try {
        if (pageOwner === 'invite') sessionStorage.removeItem(draftKey);
        const request = safeJsonParse(sessionStorage.getItem(transferKey));
        if ((request?.owner || 'invite') === pageOwner) sessionStorage.removeItem(transferKey);
      } catch { /* Stockage local bloqué. */ }
      window.location.replace(pageOwner === 'invite' ? '/progression' : '/login');
      return true;
    }
    if (ownerOf(getAuth()) === pageOwner) return false;
    document.body.style.visibility = 'hidden';
    clearTimeout(autosaveTimer);
    saveDraft();
    lockTeacherMode();
    window.location.reload();
    return true;
  }

  function offerGuestTransfer() {
    const url = new URL(location.href);
    const ticket = url.searchParams.get('reprise');
    if (!ticket || !pageOwner || pageOwner === 'invite') return;
    let request;
    try {
      request = safeJsonParse(sessionStorage.getItem(transferKey));
      // Reprise d’une connexion lancée depuis la version précédente du TP.
      const legacyKey = `biogy:invite:lab:${activityId}:draft:reprise`;
      const legacy = safeJsonParse(sessionStorage.getItem(legacyKey));
      if (legacy && legacy.ticket === ticket && legacy.expiresAt >= Date.now() &&
        (!legacy.owner || String(legacy.owner) === String(getAuth()?._id))) {
        request = { ticket, state: legacy.state, time: legacy.expiresAt - 15 * 60 * 1000, owner: pageOwner };
        sessionStorage.removeItem(legacyKey);
      }
    } catch { return; }
    const clearTicket = () => {
      try { sessionStorage.removeItem(transferKey); } catch { /* Stockage indisponible. */ }
      url.searchParams.delete('reprise');
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    };
    if (!request || request.ticket !== ticket || !request.state?.fields || !Number.isFinite(request.time)
      || request.time > Date.now() || Date.now() - request.time > 15 * 60 * 1000
      || (request.owner && request.owner !== pageOwner)) { clearTicket(); return; }
    request.owner = pageOwner;
    try { sessionStorage.setItem(transferKey, JSON.stringify(request)); } catch { clearTicket(); return; }
    const panel = document.createElement('section');
    panel.className = 'biogy-session-banner';
    panel.dataset.biogyRuntime = 'transfer';
    panel.innerHTML = '<strong>Reprendre le brouillon de cet onglet ?</strong><p></p><button type="button" class="biogy-session-button biogy-session-button--primary">Reprendre mon brouillon invité</button> <button type="button" class="biogy-session-button biogy-session-button--secondary">Garder mon TP actuel</button>';
    panel.querySelector('p').textContent = `Tu es connecté avec le compte ${getAuth().username}. Reprends le travail commencé avant ta connexion uniquement s’il est à toi.`;
    const [accept, cancel] = panel.querySelectorAll('button');
    accept.addEventListener('click', () => {
      if (reloadIfOwnerChanged()) return;
      if (hasWork(collectState()) && !window.confirm('Remplacer le brouillon actuel de ce TP sur ton compte par le brouillon invité ?')) return;
      if (!writeDraft(request.state)) { updateMessage('Impossible de conserver ce brouillon sur cet appareil.', 'error'); return; }
      restoreState(blankState);
      restoreState(request.state);
      try { sessionStorage.removeItem(`biogy:invite:lab:${activityId}:draft`); } catch { /* Copie personnelle enregistrée. */ }
      clearTicket();
      panel.remove();
      updateSessionPills(request.state);
      updateMessage('Ton brouillon est prêt. Vérifie-le avant d’envoyer ta copie.', 'success');
    });
    cancel.addEventListener('click', () => {
      if (reloadIfOwnerChanged()) return;
      clearTicket();
      panel.remove();
    });
    toolbar.insertAdjacentElement('afterend', panel);
  }
  setHeaderMenuState(false);

  const initialHeaderMenuToggle = document.querySelector('#biogyNavToggle');
  const initialHeaderMobileMenu = document.querySelector('#biogyNavMobileMenu');

  if (initialHeaderMenuToggle) {
    initialHeaderMenuToggle.addEventListener('click', (event) => {
      if (event.defaultPrevented) {
        return;
      }

      event.stopPropagation();
      setHeaderMenuState(initialHeaderMenuToggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && initialHeaderMobileMenu && !initialHeaderMobileMenu.hidden) {
      closeHeaderMenu();
      initialHeaderMenuToggle?.focus();
    }
  });

  document.addEventListener('click', (event) => {
    const activeHeaderMenuToggle = document.querySelector('#biogyNavToggle');
    const activeHeaderMobileMenu = document.querySelector('#biogyNavMobileMenu');

    if (!activeHeaderMobileMenu || activeHeaderMobileMenu.hidden) {
      return;
    }

    if (activeHeaderMenuToggle?.contains(event.target) || activeHeaderMobileMenu.contains(event.target)) {
      return;
    }

    closeHeaderMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) {
      closeHeaderMenu();
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === authStorageKey || event.key === resetKey || event.key === null) {
      if (reloadIfOwnerChanged()) return;
      lockTeacherMode();
      renderHeaderAuth(getAuth());
      updateSessionPills(collectState());
    }
  });

  window.addEventListener('pageshow', reloadIfOwnerChanged);
  const savedDraft = readDraft();
  if (savedDraft) {
    restoreState(savedDraft);
    updateMessage('Brouillon restauré automatiquement.', 'info');
  }

  const initialState = collectState();
  offerGuestTransfer();
  updateSessionPills(initialState);
  refreshAuthState(initialState);
  updateTeacherStatus();
  wrapTeacherMode();

  resume.addEventListener('click', () => {
    const first = responses().find(field => !hasValue(['checkbox', 'radio'].includes(field.type) ? field.checked : field.value));
    if (first) {
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: 'center' });
    }
  });
  toolbar.querySelector('#biogySaveButton').addEventListener('click', () => saveDraft());
  toolbar.querySelector('#biogyDownloadButton').addEventListener('click', downloadFilledCopy);
  toolbar.querySelector('#biogySubmitButton').addEventListener('click', submitCopy);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="/login"], a[href="/register"]');
    if (link && !event.defaultPrevented && !getAuth()?.token && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      redirectToLogin(link.pathname);
    }
  });
  window.addEventListener('pagehide', () => saveDraft('', true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveDraft('', true);
    else reloadIfOwnerChanged();
  });

  getFields().forEach((field) => {
    field.addEventListener('input', scheduleAutosave);
    field.addEventListener('change', scheduleAutosave);
  });
})();
