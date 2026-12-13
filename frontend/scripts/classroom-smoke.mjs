// S’exécute uniquement sur le build local et une base Mongo éphémère.
// Aucun accès à un compte ou à une classe existante.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readLessonData } from './read-lessons.mjs';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { strFromU8, unzipSync } from 'fflate';
import fixture from '../../backend/scripts/dev-test-server.js';

const lesson = 's1-enzymes-voies';
const group = 'Terminale STL';
const pupil = 'Azur-47';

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
  const channel = process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'chrome' : undefined);
  browser = await chromium.launch({ channel });
  const teacher = await device(1366);
  await login(teacher, 'test-teacher', 'Biogy-test-2026!', '/admin?onglet=suivi');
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

  await button(teacher, 'Actualiser').click();
  await teacher.getByLabel('Travail des élèves').selectOption('task-done');
  const row = teacher.locator('.class-row').filter({ hasText: pupil });
  await row.waitFor();
  assert.deepEqual(await teacher.locator('.task-summary dd').allTextContents(), ['1/1', '1/1', '1/1']);
  await checkPage(teacher, 'Suivi de classe');
  await button(teacher, 'Excel et CSV').click();
  await teacher.locator('#export-table').waitFor();
  await checkPage(teacher, 'Export de la classe');
  const excel = teacher.waitForEvent('download');
  await button(teacher, 'Télécharger Excel').click();
  const book = unzipSync(await readFile(await (await excel).path()));
  const entries = Object.values(book).map(strFrom => strFromU8(strFrom)).join('\n');
  assert(entries.includes(pupil) && entries.includes('Reprises') && !entries.includes(code));
  await teacher.locator('#export-table').selectOption('complet');
  const download = teacher.waitForEvent('download');
  await button(teacher, 'Exporter en CSV').click();
  const csv = await readFile(await (await download).path(), 'utf8');
  assert(csv.includes(pupil) && csv.includes('3/3') && !csv.includes(code));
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
  assert.deepEqual(errors, []);
  console.log('Parcours vérifié sur trois appareils avec invitation, reprise, correction, bilan, export et consigne ciblée.');
} finally {
  try {
    await browser?.close();
  } finally {
    await stop();
  }
}
