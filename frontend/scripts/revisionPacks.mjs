import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { zipSync } from 'fflate';
import { revisionPdf } from '../src/data/revisionPdf.mjs';

// Construire les deux ZIP à partir des seuls fichiers publics, jamais d'un
// compte ou d’un brouillon. Une archive = un seul téléchargement en classe.
const files = [
  ['pommes', 'Les pommes'], ['lactose', 'Le lait et le lactose'],
  ['pots', 'Le pot biosource'], ['bleu', 'Le bleu - Synthese seule'], ['blanc', 'Bac blanc - Sujet complet'],
];
const packs = new Map([
  ['supports/biogy-eleves.zip', [
    ['00 - Acces directs et QR codes', '/supports/classe/biogy-acces.pdf'],
    ['01 - Fiches de formules', revisionPdf('formules')],
    ['02 - Methode de synthese', revisionPdf('methode')],
    ...files.map(([id, title], i) => ['0' + (i + 3) + ' - ' + title, revisionPdf(id)]),
  ]],
  ['supports/biogy-corriges.zip', [
    ['00 - Conduire la seance', '/supports/classe/biogy-seance.pdf'],
    ...files.map(([id, title], i) => ['0' + (i + 3) + ' - Corrige - ' + title, revisionPdf(id, 'key')]),
  ]],
]);

async function archive(dir, list) {
  const entries = await Promise.all(list.map(async ([name, path]) => {
    const pdf = await readFile(join(dir, path));
    if (pdf.toString('ascii', 0, 5) !== '%PDF-' || !pdf.subarray(-64).includes('%%EOF')) {
      throw new Error('Support incomplet · ' + path);
    }
    return [name + '.pdf', pdf];
  }));
  // Les PDF sont déjà compressés. Un horodatage commun permet de comparer
  // le résultat des compilations sur plusieurs machines.
  return zipSync(Object.fromEntries(entries), { level: 0, mtime: new Date(2026, 0, 1) });
}

export function revisionPacksPlugin() {
  let config;
  return {
    name: 'biogy-revision-packs',
    configResolved(value) { config = value; },
    async generateBundle() {
      if (config.mode === 'supports') return;
      for (const [fileName, list] of packs) {
        this.emitFile({ type: 'asset', fileName, source: await archive(config.publicDir, list) });
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0].slice(1);
        const list = packs.get(path);
        if (!list || !['HEAD', 'GET'].includes(req.method)) return next();
        try {
          const bytes = await archive(config.publicDir, list);
          res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': bytes.length });
          res.end(req.method === 'HEAD' ? undefined : bytes);
        } catch (error) { next(error); }
      });
    },
  };
}
