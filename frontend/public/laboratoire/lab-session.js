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
  const apiBaseUrl = (() => {
    if (body.dataset.apiBase) {
      return body.dataset.apiBase;
    }

    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }

    return '/api';
  })();
  const legacyDraftKey = `biogy:lab:${activityId}:draft`;


  let autosaveTimer = null;
  let messageTimer = null;
  let lastSavedContents;
  let reloading = false;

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
  const guestKey = `biogy:invite:lab:${activityId}:draft`;
  const handoffKey = guestKey + ':reprise';
  const ownerOf = (auth) => auth?.token ? (auth._id ? String(auth._id) : null) : '';
  const owner = ownerOf(getAuth());
  const accountPrefix = owner ? `biogy:eleve:${encodeURIComponent(owner)}:lab:${activityId}` : null;
  const receiptKey = accountPrefix && accountPrefix + ':last-submission';
  const tabRead = (key) => { try { return safeJsonParse(sessionStorage.getItem(key)); } catch { return null; } };
  const tabWrite = (key, value) => { try { sessionStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const tabRemove = (key) => { try { sessionStorage.removeItem(key); } catch {} };
  const writeDraft = (state) => {
    if (owner === '') return tabWrite(guestKey, state);
    return Boolean(accountPrefix && storageSet(accountPrefix + ':draft', JSON.stringify(state)));
  };
  const readDraft = () => {
    if (owner === '') return tabRead(guestKey);
    if (!accountPrefix) return null;
    const saved = safeJsonParse(storageGet(accountPrefix + ':draft'));
    if (saved) return saved;
    const previous = safeJsonParse(storageGet(legacyDraftKey));
    if (previous?.fields && String(previous.ownerId || previous.userId || '') === owner) {
      if (writeDraft(previous)) storageRemove(legacyDraftKey);
      return previous;
    }
    return null;
  };
  const contentsOf = state => JSON.stringify([state.fields, state.targetPoints || []]);
  function checkIdentity() {
    if (!reloading && ownerOf(getAuth()) === owner) return true;
    if (!reloading) {
      reloading = true;
      document.documentElement.style.visibility = 'hidden';
      clearTimeout(autosaveTimer);
      saveDraft();
      window.location.reload();
    }
    return false;
  }
  const persistAuth = (value) => {
    if (value?.token) {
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

  const countAnsweredFields = (fields) => Object.values(fields).filter((value) => {
    if (typeof value === 'boolean') {
      return value;
    }

    return String(value || '').trim() !== '';
  }).length;

  const collectState = () => {
    const fields = collectFields();

    return {
      savedAt: new Date().toISOString(),
      fields,
      answerCount: countAnsweredFields(fields),
      fieldCount: Object.keys(fields).length,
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

  const saveDraft = (message) => {
    const state = collectState();
    const contents = contentsOf(state);
    if (lastSavedContents !== contents) {
      if (!writeDraft(state)) { updateMessage('La sauvegarde locale est indisponible. Télécharge ta copie avant de quitter la page.', 'error'); return state; }
      lastSavedContents = contents;
    }
    updateMessage(message || `Brouillon enregistré à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`, 'info');
    updateSessionPills(state);
    return state;
  };

  const scheduleAutosave = () => {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => saveDraft('Brouillon enregistré automatiquement.'), autosaveDelayMs);
  };

  const escapeAttributeValue = (value) => String(value).replace(/"/g, '&quot;');

  const removeRuntimeElements = (root) => {
    root.querySelectorAll('[data-biogy-runtime]').forEach((element) => element.remove());
    root.querySelectorAll('script, [data-teacher-slot], .prof-block, .prof-note').forEach((element) => element.remove());
    root.querySelectorAll('*').forEach((element) => { Array.from(element.attributes).forEach((attr) => { if (/^on/i.test(attr.name)) element.removeAttribute(attr.name); }); });
    root.querySelectorAll('link[href$="lab-session.css"]').forEach((element) => element.remove());
  };

  const createReadonlySubmissionHtml = (userInfo) => {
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
        cloneField.textContent = field.value;
        cloneField.value = field.value;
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
      .biogy-submission-banner { max-width: 960px; margin: 0 auto 20px; padding: 18px 22px; border-radius: 16px; border: 1px solid #d9e9ee; background: #f3fbfd; color: #1f4250; font-family: 'IBM Plex Sans', sans-serif; box-shadow: 0 10px 24px rgba(27, 46, 74, 0.07); }
      .biogy-submission-banner h2 { margin: 0 0 6px; font-size: 20px; color: #18323f; }
      .biogy-submission-banner p { margin: 0; font-size: 14px; line-height: 1.7; }
    `;

    cloneHead.appendChild(exportStyle);

    const infoBanner = document.createElement('div');
    infoBanner.className = 'biogy-submission-banner';
    infoBanner.innerHTML = `
      <h2>${escapeHtml(activityTitle)}</h2>
      <p>Copie envoyée par <strong>${escapeHtml(userInfo.username)}</strong> le ${new Date().toLocaleString('fr-FR')}.</p>
    `;

    cloneBody.insertBefore(infoBanner, cloneBody.firstChild);

    return `<!DOCTYPE html>\n${clone.outerHTML}`;
  };

  const downloadFilledCopy = () => {
    if (!checkIdentity()) return;
    const userInfo = getAuth() || { username: 'copie-eleve' };
    const html = createReadonlySubmissionHtml(userInfo);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${activityId}-${userInfo.username}.html`;
    link.click();

    URL.revokeObjectURL(url);
    updateMessage('Copie téléchargée sur cet appareil.', 'success');
  };

  const redirectToLogin = (accountPath = '/login') => {
    if (!checkIdentity()) return;
    const state = saveDraft('Brouillon enregistré avant la connexion.');
    const next = new URL(window.location.pathname, window.location.origin);
    if (owner === '' && contentsOf(state) !== contentsOf(blankState)) {
      const ticket = crypto.randomUUID();
      if (tabWrite(handoffKey, { state, ticket, expiresAt: Date.now() + 15 * 60 * 1000 })) {
        next.searchParams.set('reprise', ticket);
      }
    }
    window.location.assign(`${accountPath}?redirect=${encodeURIComponent(next.pathname + next.search)}`);
  };

  const submitCopy = async () => {
    if (submitting || !checkIdentity()) return;
    const userInfo = getAuth();

    if (!userInfo?.token || !owner) {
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

      if (!checkIdentity() || getAuth()?.token !== userInfo.token) return;
      if (response.status === 401) {
        saveDraft();
        clearAuth();
        window.location.assign('/login?redirect=' + encodeURIComponent(window.location.pathname));
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l envoi de la copie.');
      }

      if (!data.submission?._id || !data.submission.lastSubmittedAt) throw new Error('L’envoi n’a pas été confirmé. Vérifie « Mes TP envoyés » avant de réessayer.');
      if (receiptKey) storageSet(receiptKey, JSON.stringify({
        submittedAt: data.submission.lastSubmittedAt,
        version: data.submission.version,
      }));
      updateSessionPills(state);

      updateMessage('Envoi confirmé. Retrouve la remise et le retour de ton enseignant dans « Mes TP envoyés ».', 'success');
    } catch (error) {
      if (!checkIdentity() || getAuth()?.token !== userInfo.token) return;
      console.error(error);
      updateMessage(error.name === 'TimeoutError' ? 'La confirmation n’est pas arrivée. Ton brouillon est conservé ; réessaie pour mettre à jour la même copie.' : error.message || 'Erreur lors de l’envoi de la copie.', 'error');
    } finally { submitting = false; toolbar.querySelector('#biogySubmitButton').disabled = false; }
  };

  const unlockTeacherMode = async () => {
    if (teacherRequestPending || !checkIdentity()) return;
    const auth = getAuth();
    if (!auth?.token) { updateMessage('Connecte-toi avec ton compte professeur pour ouvrir les corrections.', 'info'); redirectToLogin(); return; }
    teacherRequestPending = true;
    try {
      const response = await fetch(`${apiBaseUrl}/lab/activities/${encodeURIComponent(activityId)}/corrections`, { headers: { Authorization: `Bearer ${auth.token}` }, signal: AbortSignal.timeout(15000) });
      const data = await response.json();
      if (!checkIdentity() || getAuth()?.token !== auth.token) return;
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
  toolbar.dataset.biogyRuntime = 'toolbar';
  toolbar.innerHTML = `
    <div class="biogy-session-toolbar__inner">
      <div class="biogy-session-toolbar__row">
        <div class="biogy-session-toolbar__meta">
          <a class="biogy-session-pill biogy-session-pill--brand" href="/laboratoire">Biogy laboratoire</a>
          <div class="biogy-session-pill biogy-session-pill--auth" id="biogyAuthPill">Connexion non requise pour travailler</div>
          <div class="biogy-session-pill biogy-session-pill--teacher" id="biogyTeacherPill">Mode professeur verrouillé</div>
        </div>
        <div class="biogy-session-toolbar__actions">
          <button type="button" class="biogy-session-button biogy-session-button--ghost" id="biogySaveButton">Sauvegarder</button>
          <button type="button" class="biogy-session-button biogy-session-button--secondary" id="biogyDownloadButton">Télécharger ma copie</button>
          <button type="button" class="biogy-session-button biogy-session-button--primary" id="biogySubmitButton">Envoyer ma copie</button>
        </div>
      </div>
      <div class="biogy-session-toolbar__help">
        <span>${owner ? 'Ton brouillon est enregistré sur cet appareil pour ce compte.' : 'En mode invité, garde cet onglet ouvert pour retrouver ton brouillon.'}</span>
        <a href="/mes-copies">Mes TP envoyés</a>
      </div>
    </div>
  `;

  const messageHost = document.createElement('div');
  messageHost.className = 'biogy-session-message-host';
  messageHost.dataset.biogyRuntime = 'message-host';

  const messageElement = document.createElement('div');
  messageElement.className = 'biogy-session-message';
  messageElement.id = 'biogySessionMessage';
  messageHost.appendChild(messageElement);

  const introBanner = document.createElement('div');
  introBanner.className = 'biogy-session-banner';
  introBanner.dataset.biogyRuntime = 'banner';
  introBanner.innerHTML = `
    <strong>TP à rendre.</strong>
    Complète les champs puis sélectionne « Envoyer ma copie » pour remettre ton travail.
  `;

  const authPill = toolbar.querySelector('#biogyAuthPill');
  const teacherPill = toolbar.querySelector('#biogyTeacherPill');
  document.querySelectorAll('.site-nav-link[href="/actualites"], .site-mobile-link[href="/actualites"]').forEach((link) => {
    link.textContent = 'Actualités';
  });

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
      authPill.textContent = `Connecté : ${userInfo.username}`;
    } else {
      authPill.textContent = 'Connexion non requise pour travailler';
    }

    if (state) {
      const answered = `${state.answerCount}/${state.fieldCount || 0}`;
      authPill.textContent += ` · ${answered} champs renseignés`;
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

      if (!checkIdentity() || getAuth()?.token !== storedUser.token) return null;
      if (response.ok) {
        const profile = await response.json();
        if (!checkIdentity() || getAuth()?.token !== storedUser.token) return null;
        const nextUser = {
          ...storedUser,
          _id: profile._id || storedUser._id,
          username: profile.username || storedUser.username,
          role: profile.role || storedUser.role,
        };

        persistAuth(nextUser);
        if (!checkIdentity()) return null;
        renderHeaderAuth(nextUser);
        updateSessionPills(state);
        return nextUser;
      }

      if (response.status === 401) {
        clearAuth();
        if (!checkIdentity()) return null;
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

  window.toggleBiogyLabMenu = (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const { menuToggle } = getHeaderElements();
    setHeaderMenuState(menuToggle?.getAttribute('aria-expanded') !== 'true');
  };

  function bindHeaderActions() {
    const { authDesktop, authMobile } = getHeaderElements();

    [authDesktop, authMobile].forEach((root) => {
      if (!root) {
        return;
      }

      root.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeHeaderMenu);
      });

      root.querySelectorAll('[data-biogy-action="login"]').forEach(link => {
        link.addEventListener('click', event => { event.preventDefault(); redirectToLogin(link.pathname); });
      });
      root.querySelectorAll('[data-biogy-action="logout"]').forEach((button) => {
        button.addEventListener('click', handleHeaderLogout);
      });
    });
  }

  function renderHeaderAuth(userInfo) {
    const { authDesktop, authMobile } = getHeaderElements();

    if (authDesktop) {
      authDesktop.innerHTML = userInfo?.username
        ? `
          <a class="site-profile-link" href="/profile">Bonjour, ${escapeHtml(userInfo.username)}!</a>
          ${userInfo.role === 'admin' ? '<a class="site-admin-button" href="/admin?onglet=lab">Corriger les TP</a>' : '<a class="site-auth-link" href="/mes-copies">Mes TP envoyés</a>'}
          <button type="button" class="site-logout-button" data-biogy-action="logout">Déconnexion</button>
        `
        : `
          <a class="site-auth-link" href="/login" data-biogy-action="login">Se connecter</a>
          <a class="site-auth-button" href="/register" data-biogy-action="login">Créer mon compte</a>
        `;
    }

    if (authMobile) {
      authMobile.innerHTML = userInfo?.username
        ? `
          <a class="site-mobile-link" href="/profile">Mon profil</a>
          ${userInfo.role === 'admin' ? '<a class="site-mobile-link site-mobile-link--admin" href="/admin?onglet=lab">Corriger les TP</a>' : '<a class="site-mobile-link" href="/mes-copies">Mes TP envoyés</a>'}
          <button type="button" class="site-mobile-button" data-biogy-action="logout">Déconnexion</button>
        `
        : `
          <a class="site-mobile-link" href="/login" data-biogy-action="login">Se connecter</a>
          <a class="site-mobile-link site-mobile-link--register" href="/register" data-biogy-action="login">Créer mon compte</a>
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
  if (container) {
    container.insertAdjacentElement('afterbegin', introBanner);
  }
  if (!header && container) {
    container.insertAdjacentElement('beforebegin', messageHost);
  } else if (!header && !container) {
    body.insertAdjacentElement('afterbegin', messageHost);
  }

  assignActivityFieldIds();
  ensureFieldKeys();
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

  if (initialHeaderMobileMenu) {
    initialHeaderMobileMenu.addEventListener('click', (event) => {
      event.stopPropagation();
    });
  }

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
    if (event.key === authStorageKey || event.key === null) {
      if (!checkIdentity()) return;
      lockTeacherMode();
      renderHeaderAuth(getAuth());
      updateSessionPills(collectState());
    }
  });

  // Browsers may restore form values on back navigation. Start from document defaults.
  getFields().forEach(field => {
    if (field.tagName === 'SELECT') {
      const index = Array.from(field.options).findIndex(option => option.defaultSelected);
      field.selectedIndex = index < 0 ? 0 : index;
    } else if (field.type === 'checkbox' || field.type === 'radio') {
      field.checked = field.defaultChecked;
    } else {
      field.value = field.defaultValue;
    }
  });
  window.biogySetTargetPoints?.([]);
  const blankState = collectState();
  const savedDraft = readDraft();
  if (savedDraft) {
    restoreState(savedDraft);
    updateMessage('Brouillon restauré automatiquement.', 'info');
  }

  const initialState = savedDraft || collectState();
  lastSavedContents = contentsOf(collectState());
  const initialUser = getAuth();
  function offerGuestTransfer() {
    if (!owner) return;
    const url = new URL(window.location.href);
    const ticket = url.searchParams.get('reprise');
    const request = tabRead(handoffKey);
    if (!request || !ticket || ticket !== request.ticket || request.expiresAt < Date.now()
        || !request.state?.fields || (request.owner && request.owner !== owner)) return;
    request.owner = owner;
    if (!tabWrite(handoffKey, request)) return;
    const panel = document.createElement('section');
    panel.className = 'biogy-draft-transfer biogy-session-banner';
    panel.dataset.biogyRuntime = 'draft-transfer';
    panel.innerHTML = '<strong>Reprendre ton brouillon invité ?</strong><p>Tu as commencé ce TP avant de te connecter dans cet onglet. Tu peux reprendre ces réponses sur ton compte.</p><div class="biogy-draft-transfer__actions"><button type="button" class="biogy-session-button biogy-session-button--primary">Reprendre mon brouillon invité</button><button type="button" class="biogy-session-button biogy-session-button--secondary">Garder mon TP actuel</button></div>';
    introBanner.insertAdjacentElement('afterend', panel);
    const finish = () => {
      tabRemove(handoffKey);
      url.searchParams.delete('reprise');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      panel.remove();
    };
    const [accept, decline] = panel.querySelectorAll('button');
    decline.addEventListener('click', () => { if (checkIdentity()) finish(); });
    accept.addEventListener('click', () => {
      if (!checkIdentity()) return;
      if (contentsOf(collectState()) !== contentsOf(blankState) && !window.confirm('Remplacer ton brouillon actuel par le brouillon invité ?')) return;
      if (!writeDraft(request.state)) { updateMessage('Reprise impossible. Télécharge ton brouillon avant de quitter cette page.', 'error'); return; }
      restoreState(blankState);
      restoreState(request.state);
      lastSavedContents = contentsOf(collectState());
      tabRemove(guestKey);
      finish();
      updateSessionPills(collectState());
      updateMessage('Brouillon repris sur ton compte.', 'success');
    });
  }
  offerGuestTransfer();
  renderHeaderAuth(initialUser);
  updateSessionPills(initialState);
  refreshAuthState(initialState);
  updateTeacherStatus();
  wrapTeacherMode();

  toolbar.querySelector('#biogySaveButton').addEventListener('click', () => saveDraft());
  toolbar.querySelector('#biogyDownloadButton').addEventListener('click', downloadFilledCopy);
  toolbar.querySelector('#biogySubmitButton').addEventListener('click', submitCopy);

  window.addEventListener('pagehide', () => saveDraft());
  document.addEventListener('visibilitychange', () => { if (checkIdentity() && document.hidden) saveDraft(); });
  window.addEventListener('pageshow', checkIdentity);

  getFields().forEach((field) => {
    field.addEventListener('input', scheduleAutosave);
    field.addEventListener('change', scheduleAutosave);
  });
})();
