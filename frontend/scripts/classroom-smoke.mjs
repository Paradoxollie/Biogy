// S’exécute uniquement sur le build local et une base Mongo éphémère.
// Aucun accès à un compte ou à une classe existante.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readLessonData } from './read-lessons.mjs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { strFromU8, unzipSync } from 'fflate';
import fixture from '../../backend/scripts/dev-test-server.js';
import { forCourse } from '../../backend/learning/formulas.mjs';
import { revisionPdf } from '../src/data/revisionPdf.mjs';

const lesson = 's1-enzymes-voies';
const group = 'Terminale STL';
const pupil = 'Azur-47';
const memo = 'Mémo individuel non exportable';
const privateDraft = 'La perte de masse diminue avec B dans mon premier brouillon.';

const quiz = await readLessonData(async load => {
  const { loadLesson } = await load('lessonRegistry');
  return (await loadLesson(lesson)).review.quiz;
});
const { site, stop } = await fixture.startFixture({ build: true });
const errors = [];
let browser;

async function device(width) {
  const context = await browser.newContext({
    locale: 'fr-FR', viewport: { width, height: 900 }, reducedMotion: 'reduce',
    colorScheme: width < 500 ? 'dark' : 'light',
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === site || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
    errors.push('Requête externe imprévue vers ' + url.origin);
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + new URL(response.url()).pathname);
  });
  return page;
}

const button = (page, name) => page.getByRole('button', { name, exact: true });
const synced = page => page.locator(
  '[aria-label^="Progression synchronisée"],[role=status]:has-text("Progression synchronisée")'
).first().waitFor({ state: 'attached' });

async function login(page, username, password, destination) {
  await page.goto(site + '/login');
  await page.locator('#username').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(site + destination);
}

async function checkPage(page, title) {
  await page.evaluate(() => document.fonts.ready);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    title + ' dépasse la largeur de la fenêtre');
  if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    return violations.map(item => [item.id, item.nodes.map(node => node.target)]);
  });
  assert.deepEqual(issues, [], title);
}

async function answer(page, index, wrong = false) {
  const question = quiz[index];
  const options = page.locator('.quiz-option');
  await options.first().waitFor();
  // L’ordre des propositions est tiré au sort à chaque nouvelle série.
  const key = question.choices[question.answer].replace(/[~^*]/gu, '');
  const labels = await options.allTextContents();
  const correct = labels.findIndex(text => text.slice(1).trim() === key);
  assert(correct >= 0, 'Choix manquant à la question ' + (index + 1));
  await options.nth(wrong ? (correct + 1) % labels.length : correct).click();
  await button(page, 'Vérifier ma réponse').click();
  await page.locator('.quiz-feedback').waitFor();
}

try {
  // Les réécritures SPA peuvent retourner un index HTML avec le statut 200.
  for (const id of ['formules', 'methode', 'pommes', 'lactose', 'pots', 'bleu', 'blanc']) {
    for (const kind of (['formules', 'methode'].includes(id) ? ['subject'] : ['subject', 'key'])) {
      const path = revisionPdf(id, kind);
      const res = await fetch(site + path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get('content-type'), /application\/pdf/, path);
      const pdf = Buffer.from(await res.arrayBuffer()).toString('latin1');
      assert(pdf.startsWith('%PDF-') && pdf.includes('/StructTreeRoot'), path);
      const expected = { formules: 7, methode: 1, blanc: kind === 'key' ? 4 : 6 };
      assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length, expected[id] || 2, path);
    }
  }
  const channel = process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'chrome' : undefined);
  browser = await chromium.launch({ channel });
  const teacher = await device(1366);
  await login(teacher, 'test-teacher', 'Biogy-test-2026!', '/admin?onglet=suivi');
  await teacher.locator('.teacher-guide-button').click();
  await teacher.locator('.teacher-resources summary').click();
  await checkPage(teacher, 'Séparation des sujets et des corrigés');
  const subjects = ['pommes', 'lactose', 'pots', 'bleu', 'blanc'];
  for (const [label, pack, pages, sources] of [
    ['Dossier élèves · ZIP', 'eleves', 23, ['/supports/classe/biogy-acces.pdf',
      ...['formules', 'methode', ...subjects].map(id => revisionPdf(id))]],
    ['Guide et corrigés · ZIP', 'corriges', 15, ['/supports/classe/biogy-seance.pdf',
      ...subjects.map(id => revisionPdf(id, 'key'))]],
  ]) {
    const link = teacher.getByRole('link', { name: label, exact: true });
    const path = '/supports/biogy-' + pack + '.zip';
    assert(await link.isVisible());
    assert.equal(await link.getAttribute('href'), path);
    assert.notEqual(await link.getAttribute('download'), null);
    const res = await fetch(site + path);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /application\/zip/);
    const bytes = Buffer.from(await res.arrayBuffer());
    // Le navigateur du poste peut refuser les téléchargements HTTP locaux.
    // Tester aussi le clic et le fichier reçu dans Chromium fourni avec la CI.
    if (!channel) {
      const file = teacher.waitForEvent('download');
      await link.click();
      assert((await readFile(await (await file).path())).equals(bytes), path);
    }
    const entries = unzipSync(bytes);
    const names = Object.keys(entries).sort();
    assert.equal(names.length, sources.length);
    assert.equal(names.filter(name => name.includes('Corrige')).length, pack === 'eleves' ? 0 : 5);
    for (const [index, name] of names.entries()) {
      assert(/^[0-9]{2} - [A-Za-z0-9 -]+\.pdf$/.test(name), name);
      const source = await readFile(new URL('../public' + sources[index], import.meta.url));
      assert(source.equals(entries[name]), name);
    }
    const content = Object.values(entries).map(buffer => Buffer.from(buffer).toString('latin1'));
    assert(content.every(pdf => pdf.startsWith('%PDF-')));
    assert.equal(content.join('').match(/\/Type\s*\/Page\b/g)?.length, pages);
  }
  await button(teacher, 'Fermer le guide').click();
  await button(teacher, 'Inviter ma classe').click();
  await teacher.locator('#invite-group').fill(group);
  await button(teacher, 'Créer le code').click();
  const invitation = await teacher.getByLabel('Lien d’inscription').inputValue();
  assert.equal(new URL(invitation).origin, site);
  await checkPage(teacher, 'Invitation');
  await teacher.keyboard.press('Escape');
  await button(teacher, 'Donner du travail').click();
  await teacher.locator('#task-group').selectOption({ label: group });
  await teacher.locator('#task-lesson').selectOption(lesson);
  await teacher.getByLabel('Partie à lire').selectOption('1');
  await teacher.locator('.task-choice input[value=retry]').check();
  await button(teacher, 'Donner ce travail').click();
  await teacher.getByText('Consigne enregistrée pour ' + group + '.').waitFor();

  const student = await device(1280);
  await student.goto(invitation);
  await student.locator('#username').fill(pupil);
  await button(student, 'Créer mon compte').click();
  const code = await student.locator('#access-code').inputValue();
  assert(!await student.evaluate(value => JSON.stringify(localStorage).includes(value), code));
  await student.getByText('J’ai noté mon code').click();
  await student.waitForURL(site + '/progression');
  await synced(student);
  await student.locator('#travail .is-next').filter({ hasText: 'Lire la partie 1' }).click();
  await button(student, 'Marquer cette partie comme lue').first().click();
  await synced(student);
  await student.getByRole('tab', { name: /Quiz/ }).click();
  await answer(student, 0, true);
  await synced(student);
  await student.goto(site + '/apprendre/premiere/module-5-solutions');
  await student.locator('.lesson-formulas').waitFor();
  await synced(student);
  await student.locator('.lesson-formulas').click();
  await student.getByText('Carnet synchronisé').waitFor();
  const linked = forCourse('module-5-solutions');
  await button(student, 'Ce cours ' + linked.length).waitFor();
  await button(student, 'Mon carnet ' + new Set([...linked, ...forCourse(lesson)]).size).waitFor();
  // La liste entière et la barre de symboles ne doivent prendre qu’un arrêt
  // de tabulation chacune. Vérifier le retour au champ et sa sélection.
  const index = student.locator('.formula-index');
  await button(student, 'Fermer le cours').focus();
  await student.keyboard.press('Tab');
  await index.locator('input:checked:focus').waitFor({ state: 'attached' });
  assert.equal(await index.locator('input:checked').inputValue(), 'concentration-masse');
  await student.keyboard.press('ArrowDown');
  assert.equal(await index.locator('input:checked').inputValue(), 'concentration-molaire');
  await student.keyboard.press('ArrowUp');
  await student.keyboard.press('Tab');
  assert(await button(student, 'Fiche précédente').evaluate(el => el.matches(':focus')));
  await button(student, 'Créer une fiche').click();
  const editor = student.locator('dialog[open]');
  const equation = editor.locator('input[name=formula]');
  await equation.fill('a  b');
  await equation.press('Home');
  await equation.press('ArrowRight');
  await equation.press('ArrowRight');
  await equation.press('Tab');
  await student.keyboard.press('ArrowRight');
  await student.keyboard.press('Enter');
  assert.equal(await equation.inputValue(), 'a ÷ b');
  assert(await equation.evaluate(el => el.matches(':focus')));
  await student.keyboard.press('Tab');
  await student.keyboard.press('Tab');
  assert(await editor.locator('input[name=purpose]').evaluate(el => el.matches(':focus')));
  await student.keyboard.press('Escape');
  await button(editor, 'Abandonner').click();
  await button(student, 'Modifier').click();
  await editor.locator('input[name=note]').fill(memo);
  await button(editor, 'Enregistrer').click();
  await student.getByText('Carnet synchronisé').waitFor();
  await checkPage(student, 'Fiche personnelle et carnet du chapitre');
  await student.context().close();

  const phone = await device(320);
  await login(phone, pupil, code, '/progression');
  await synced(phone);
  await phone.locator('#travail .is-next').click();
  await phone.getByText('Question 2 sur').waitFor();
  await checkPage(phone, 'Quiz repris sur un autre appareil');
  for (let i = 1; i < quiz.length; i++) {
    await answer(phone, i);
    await button(phone, i + 1 === quiz.length ? 'Voir mon bilan' : 'Question suivante').click();
  }
  await synced(phone);
  const score = (quiz.length - 1) + '/' + quiz.length;
  await phone.goto(site + '/progression');
  await synced(phone);
  await phone.locator('#travail .is-next').filter({ hasText: 'Corriger les erreurs' }).click();
  await phone.getByText('Reprise 1 sur 1', { exact: true }).waitFor();
  await answer(phone, 0);
  await button(phone, 'Voir mon bilan').click();
  await synced(phone);
  await phone.goto(site + '/progression');
  await synced(phone);
  const work = phone.locator('#travail');
  await work.getByText('Travail terminé', { exact: true }).waitFor();
  assert((await work.innerText()).includes(score + ' au dernier essai'));
  await checkPage(phone, 'Progression sur mobile');

  await phone.goto(site + '/formules?fiche=concentration-masse');
  await phone.getByText('Carnet synchronisé').waitFor();
  assert((await phone.locator('.formula-focus .bristol-note').innerText()).includes(memo));
  await checkPage(phone, 'Formule récupérée sur un autre appareil');
  await phone.goto(site + '/bac/synthese/pommes?mode=chrono');
  await phone.locator('#syn-first').fill(privateDraft);
  await phone.getByRole('link', { name: 'Retrouver le guide' }).click();
  await phone.locator('.syn-tabs').waitFor();
  assert.equal(await phone.locator('#syn-first').inputValue(), privateDraft);
  await phone.getByRole('link', { name: 'Essayer en 30 min' }).click();
  await button(phone, 'Conserver et relire').click();
  await button(phone, 'Comparer au corrigé annoté').click();
  await phone.locator('.syn-mark').nth(3).click();
  await phone.locator('.syn-annotation .syn-doc-link').first().click();
  await button(phone, 'Revenir à mon passage').click();
  await checkPage(phone, 'Lecture du corrigé sur téléphone');
  for (const radio of await phone.locator('.syn-rubric input[value="ok"]').all()) await radio.check();
  await button(phone, 'Valider ma relecture').click();
  await phone.locator('#syn-rewrite').fill('Avec B la perte de masse est de 2 % contre 4 % avec A dans cet essai de 14 jours.');
  await button(phone, 'Terminer ma réécriture').click();
  await synced(phone);
  await phone.reload();
  await phone.locator('.syn-finish').waitFor();
  assert((await phone.locator('.syn-manuscript').innerText()).includes(privateDraft));
  await phone.goto(site + '/bac/blanc#question-12');
  await phone.locator('#answer-12').fill('La différence reste à établir.');
  await button(phone, 'Relire les documents pour la Q12').click();
  await button(phone, 'Agrandir le graphique').click();
  assert(await phone.locator('.syn-figure-frame').evaluate(el => el.scrollWidth > el.clientWidth));
  await button(phone, 'Réduire le graphique').click();
  await button(phone, 'Aller à ma copie · Q12').click();
  assert.equal(new URL(phone.url()).hash, '#question-12');
  assert.equal(await phone.evaluate(() => document.activeElement.id), 'question-12');
  assert.equal(await phone.locator('#answer-12').inputValue(), 'La différence reste à établir.');
  await synced(phone);
  await checkPage(phone, 'Reprise de la partie I du bac blanc');
  await phone.goto(site + '/progression');
  await synced(phone);
  await phone.getByText('3/3 étapes déclarées', { exact: false }).first().waitFor();

  await button(teacher, 'Actualiser').click();
  await teacher.getByLabel('Travail des élèves').selectOption('task-done');
  const row = teacher.locator('.class-row').filter({ hasText: pupil });
  await row.waitFor();
  assert.deepEqual(await teacher.locator('.task-summary dd').allTextContents(), ['1/1', '1/1', '1/1']);
  await checkPage(teacher, 'Suivi de classe');
  await button(teacher, 'Excel et CSV').click();
  await teacher.locator('#export-table').waitFor();
  // La consigne a sélectionné son chapitre. Les écrits hors chapitre
  // doivent rester absents de cet export, puis revenir en vue générale.
  assert.equal(await teacher.locator('#export-table option[value=syntheses]').count(), 0);
  await button(teacher, 'Fermer les exports').click();
  await teacher.locator('#chapter-tracking').selectOption('');
  await teacher.locator('.class-writing summary').click();
  await teacher.locator('.class-writing select').selectOption('pommes');
  await teacher.locator('.writing-groups section').filter({ hasText: 'Réécriture' }).getByText(pupil, { exact: false }).waitFor();
  await teacher.locator('.class-writing select').selectOption('bleu');
  await teacher.getByText('Partie I · 1/16').waitFor();
  await checkPage(teacher, 'Suivi des synthèses de Terminale');
  await teacher.locator('.class-writing summary').click();
  await button(teacher, 'Excel et CSV').click();
  await teacher.locator('#export-table').waitFor();
  await checkPage(teacher, 'Export de la classe');
  const excel = teacher.waitForEvent('download');
  await button(teacher, 'Télécharger Excel').click();
  const book = unzipSync(await readFile(await (await excel).path()));
  const entries = Object.values(book).map(strFrom => strFromU8(strFrom)).join('\n');
  assert(entries.includes(pupil) && entries.includes('Reprises') && !entries.includes(code));
  assert(entries.includes('Synthèses') && entries.includes('Réécriture'));
  assert(!entries.includes(memo) && !entries.includes(privateDraft));
  await teacher.locator('#export-table').selectOption('syntheses');
  const writingDownload = teacher.waitForEvent('download');
  await button(teacher, 'Exporter en CSV').click();
  const writing = await readFile(await (await writingDownload).path(), 'utf8');
  assert(writing.includes('"Premier jet";"Relecture";"Réécriture"'));
  assert(writing.includes('"Oui";"Oui";"Oui";"Terminée"'));
  assert(!writing.includes(memo) && !writing.includes(privateDraft));
  await teacher.locator('#export-table').selectOption('complet');
  const download = teacher.waitForEvent('download');
  await button(teacher, 'Exporter en CSV').click();
  const csv = await readFile(await (await download).path(), 'utf8');
  assert(csv.includes(pupil) && csv.includes('3/3') && !csv.includes(code) && !csv.includes(memo) && !csv.includes(privateDraft));
  await button(teacher, 'Fermer les exports').click();
  await row.click();
  await teacher.getByText('Détail des résultats').first().click();
  await teacher.getByText('Corrigée en reprise', { exact: false }).first().waitFor();
  await button(teacher, 'Bilan individuel').click();
  const report = teacher.locator('.report-preview[open]');
  await report.waitFor();
  assert((await report.innerText()).includes(pupil));
  assert(!(await report.innerText()).includes(code));
  await checkPage(teacher, 'Aperçu du bilan individuel');
  await teacher.emulateMedia({ media: 'print' });
  assert.equal(await teacher.locator('#root').evaluate(node => node.offsetHeight), 0);
  assert((await teacher.locator('.report-print').innerText()).includes(pupil));
  await teacher.emulateMedia({ media: 'screen' });
  await teacher.keyboard.press('Escape');
  await report.waitFor({ state: 'detached' });

  // Nouvelle consigne depuis une activité, sans charger le tableau des élèves
  // sur le cours qu’une enseignante pourrait être en train de projeter.
  const path = '/apprendre/terminale/' + lesson + '?onglet=guide#activite-2';
  await teacher.goto(site + path);
  await teacher.locator('#activite-2').waitFor();
  const catalog = teacher.waitForResponse(site + '/api/progress/task');
  await button(teacher, 'Donner à la classe').click();
  const choices = await (await catalog).json();
  assert(!JSON.stringify(choices).includes(pupil));
  assert.equal(await teacher.locator('#task-group').inputValue(), group);
  assert.equal(await teacher.getByLabel('Activité à rédiger').inputValue(), '2');
  await teacher.locator('.task-preview summary').click();
  assert.equal(await teacher.locator('.task-preview a').getAttribute('href'), path);
  await checkPage(teacher, 'Consigne depuis une activité');
  await button(teacher, 'Remplacer la consigne').click();
  await teacher.getByText('Consigne enregistrée', { exact: true }).waitFor();
  await button(phone, 'Actualiser').click();
  await work.locator('.is-next').filter({ hasText: 'Rédiger l’activité 2' }).click();
  await phone.waitForURL(site + path);
  await phone.locator('#activite-2').waitFor();
  assert(await phone.locator('#activite-2').evaluate(section => section === document.activeElement));
  const views = phone.locator('#lesson-panel-guide .data-viewport');
  await views.first().waitFor();
  assert(await views.evaluateAll(boxes => boxes.every(box => {
    const wide = box.scrollWidth > box.clientWidth;
    return (box.tabIndex === 0) === wide && (box.getAttribute('role') === 'region') === wide;
  })));
  assert.equal(await button(phone, 'Donner à la classe').count(), 0);
  await checkPage(phone, 'Activité ciblée sur mobile');
  const link = phone.locator('#activite-3 .guide-map a').first();
  const target = await link.getAttribute('href');
  await link.click();
  const question = phone.locator(target.slice(target.indexOf('#')));
  await question.getByText('Répondre ici').click();
  await question.locator('textarea').fill('Brouillon privé');
  const documents = question.locator('.guide-question-meta button');
  await documents.click();
  const support = phone.locator('dialog.guide-document-view[open]');
  assert(!(await support.innerText()).includes('Brouillon privé'));
  const wide = support.locator('.data-viewport[role=region]').first();
  await wide.waitFor();
  const values = await wide.locator('tbody tr').evaluateAll(rows =>
    rows.map(row => Array.from(row.cells, cell => cell.textContent)));
  await support.getByRole('button', { name: 'Lire ligne par ligne' }).first().click();
  assert.deepEqual(await support.locator('.table-by-row dl').evaluateAll(rows =>
    rows.map(row => Array.from(row.querySelectorAll('dd'), cell => cell.textContent))), values);
  await checkPage(phone, 'Lecture des données par ligne');
  await phone.keyboard.press('Escape');
  await support.waitFor({ state: 'detached' });
  assert.equal(await question.locator('textarea').inputValue(), 'Brouillon privé');
  assert(await documents.evaluate(node => node === document.activeElement));
  await button(phone, 'Partager le lien ou le QR code').click();
  const share = phone.locator('dialog.lesson-share[open]');
  assert.equal(await share.getByLabel('Lien public').inputValue(), 'https://biogy.netlify.app' + target);
  assert(!(await share.innerText()).includes(pupil));
  await share.locator('canvas').waitFor();
  await checkPage(phone, 'Partager une question');
  await phone.keyboard.press('Escape');
  await share.waitFor({ state: 'detached' });
  await synced(phone);

  // Un lien de fiche doit montrer le début de la figure et le bouton de
  // projection, même si la mise en page de la leçon se stabilise ensuite.
  await phone.goto(site + '/apprendre/terminale/' + lesson + '#figure-interactive');
  await phone.locator('#figure-interactive').waitFor();
  await phone.evaluate(async () => {
    await document.fonts.ready;
    document.documentElement.style.overflowAnchor = 'none';
    const gap = document.createElement('div');
    gap.style.height = '240px';
    document.querySelector('.figure-practice').before(gap);
  });
  await phone.waitForFunction(() => {
    const start = document.querySelector('.figure-present')?.getBoundingClientRect().top;
    const limit = document.querySelector('.lesson-tabs').getBoundingClientRect().bottom;
    return start >= limit && start < limit + 80;
  });
  await phone.keyboard.press('Tab');
  assert(await phone.locator('.figure-practice').evaluate(block => block.contains(document.activeElement)));
  await checkPage(phone, 'Lien direct vers la figure');

  // La classe passe du chapitre à un écrit. Les étapes déjà déclarées
  // sont reconnues, et la première partie reste propre au bac complet.
  await teacher.goto(site + '/bac/synthese/pommes');
  await button(teacher, 'Donner à la classe').click();
  await teacher.locator('#task-lesson').waitFor();
  assert.equal(await teacher.locator('#task-lesson').inputValue(), 'synthese:pommes');
  const picked = () => teacher.locator('.task-choice input:checked').evaluateAll(all => all.map(input => input.value));
  assert.deepEqual(await picked(), ['draft', 'proofread', 'rewrite']);
  await teacher.locator('#task-lesson').selectOption(lesson);
  assert.deepEqual(await picked(), ['guide']);
  assert.equal(await teacher.getByLabel('Activité à rédiger').inputValue(), '2');
  await teacher.locator('#task-lesson').selectOption('synthese:lactose');
  await teacher.locator('#task-lesson').selectOption('module-5-solutions');
  assert.deepEqual(await picked(), ['course', 'quiz']);
  await teacher.locator('#task-lesson').selectOption('synthese:pommes');
  await teacher.locator('.task-choice input[value=rewrite]').uncheck();
  await checkPage(teacher, 'Consigne de rédaction');
  await button(teacher, 'Remplacer la consigne').click();
  await button(teacher, 'Revenir au dossier').click();
  await phone.goto(site + '/progression');
  await work.getByText('Travail terminé', { exact: true }).waitFor();
  assert.equal(await work.locator('.assignment-step').count(), 2);
  await teacher.goto(site + '/bac/blanc?code=prive#question-14');
  await button(teacher, 'Partager le lien ou le QR code').click();
  const qr = teacher.locator('dialog.lesson-share[open]');
  assert.equal(await qr.getByLabel('Lien public').inputValue(), 'https://biogy.netlify.app/bac/blanc#question-14');
  await qr.locator('#share-destination').selectOption('/supports/biogy-blanc-sujet.pdf');
  assert.equal(await qr.getByLabel('Lien public').inputValue(), 'https://biogy.netlify.app/supports/biogy-blanc-sujet.pdf');
  assert(!(await qr.innerText()).includes(pupil));
  await checkPage(teacher, 'Partager le sujet sans les réponses');
  await teacher.keyboard.press('Escape');
  await qr.waitFor({ state: 'detached' });
  await button(teacher, 'Donner à la classe').click();
  await teacher.locator('#task-lesson').waitFor();
  assert.deepEqual(await picked(), ['exam', 'draft', 'proofread', 'rewrite']);
  assert(!(await teacher.locator('dialog[open]').innerText()).includes(pupil));
  await button(teacher, 'Remplacer la consigne').click();
  await button(teacher, 'Revenir au dossier').click();
  await button(phone, 'Actualiser').click();
  await work.locator('.is-next').filter({ hasText: '1/16 réponses renseignées' }).click();
  await phone.waitForURL(site + '/bac/blanc#question-1');
  await phone.locator('#answer-1').fill('Ma réponse à la première question.');
  await synced(phone);
  assert.equal(await button(phone, 'Donner à la classe').count(), 0);
  await teacher.goto(site + '/admin?onglet=suivi');
  await button(teacher, 'Suivre le groupe').click();
  await teacher.locator('#writing-tracking[open]').waitFor();
  assert.equal(await teacher.locator('#writing-tracking select').inputValue(), 'bleu');
  assert((await teacher.locator('#writing-tracking').innerText()).includes('2/16'));
  assert.equal(await teacher.locator('#chapter-tracking').inputValue(), '');
  assert(!(await teacher.locator('body').innerText()).includes('Ma réponse à la première question.'));
  assert.deepEqual(await teacher.locator('.task-summary dd').allTextContents(), ['0/1', '0/1', '0/1', '0/1']);
  await checkPage(teacher, 'Consigne de bac blanc et visibilité de la classe');
  assert.deepEqual(errors, []);
  console.log('Parcours vérifié sur trois appareils avec invitation, reprise, carnet, synthèse, bac blanc, correction, bilan, exports et consigne ciblée.');
} finally {
  try {
    await browser?.close();
  } finally {
    await stop();
  }
}
