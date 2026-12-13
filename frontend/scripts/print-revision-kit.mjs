// Imprime depuis le site compilé, en visiteur, avec un navigateur vierge.
// Pas de compte, de base de données ou de dépendance à un service en ligne.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { revisionPdf } from '../src/data/revisionPdf.mjs';
import { synthesisCases, synthesisUrl } from '../src/data/synthesisIndex.js';
import { formulas } from '../src/data/formulas.js';

const server = await preview({
  logLevel: 'error',
  preview: { host: '127.0.0.1', port: 0, strictPort: true, open: false },
});
const site = 'http://127.0.0.1:' + server.httpServer.address().port;
const files = new Map();
const errors = [];
let browser;
try {
  const channel = process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'chrome' : undefined);
  browser = await chromium.launch({ channel });
  const context = await browser.newContext({
    locale: 'fr-FR', colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block',
    viewport: { width: 1366, height: 900 },
  });
  await context.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== site || !['HEAD', 'GET'].includes(req.method())) {
      errors.push(req.method() + ' ' + url.origin);
      return route.abort();
    }
    if (url.pathname === '/api/health') return route.fulfill({ json: { status: 'ok' } });
    if (/^\/(api|\.netlify)\//.test(url.pathname)) {
      errors.push(url.pathname);
      return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.addInitScript(() => { window.print = () => { window.biogyPrint = true; }; });
  async function open(path, selector) {
    await page.goto(site + path);
    await page.locator(selector).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
  }
  const click = name => page.getByRole('button', { name, exact: true }).click();
  async function save(id, title, action, pages, kind = 'subject') {
    const path = revisionPdf(id, kind);
    await page.locator('a[download][href="' + path + '"]').first().waitFor();
    await click(action);
    await page.waitForFunction(() => window.biogyPrint === true);
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(async heading => {
      document.title = 'Biogy · ' + heading;
      await new Promise(resolve => requestAnimationFrame(resolve));
      await document.fonts.ready;
    }, title);
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const data = pdf.toString('latin1');
    assert(data.includes('/StructTreeRoot'), path + ' · structure du document absente');
    assert.equal(data.match(/\/Type\s*\/Page\b/g)?.length, pages, path + ' · pagination inattendue');
    assert(!data.includes('127.0.0.1'), path + ' · lien local');
    assert(!files.has(path), path + ' · doublon');
    files.set(path, pdf);
    console.log(path, pages, 'p.');
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => {
      window.dispatchEvent(new Event('afterprint'));
      window.biogyPrint = false;
    });
  }

  await open('/formules', 'h1');
  await click('Imprimer');
  await click('Tout sélectionner');
  await save('formules', 'STL · Fiches de formules', 'Imprimer (' + formulas.length + ')', Math.ceil(formulas.length / 4));
  await open(synthesisUrl(), '.syn-home h1');
  await save('methode', 'Terminale STL · Rédiger une synthèse', 'Imprimer la fiche méthode', 1);
  for (const { id, title } of [...synthesisCases, { id: 'blanc', title: 'Bac blanc · Le bleu de la phycocyanine' }]) {
    const exam = id === 'blanc';
    await open(exam ? '/bac/blanc' : synthesisUrl(id), '.syn-desk h1');
    await save(id, 'Sujet · ' + title, 'Imprimer le sujet vierge', exam ? 6 : 2);
    await page.locator('.syn-read-only summary').first().click();
    await save(id, 'Corrigé · ' + title, exam ? 'Imprimer le corrigé complet' : 'Imprimer le corrigé annoté', exam ? 4 : 2, 'key');
  }
  assert.deepEqual(errors, []);
  // N'écrire que si l'ensemble des impressions est valide.
  const root = new URL('../public/', import.meta.url);
  await mkdir(new URL('supports/', root), { recursive: true });
  for (const [path, pdf] of files) await writeFile(new URL(path.slice(1), root), pdf);
  console.log(files.size, 'supports générés dans public/supports. Relancer le build pour les servir.');
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
