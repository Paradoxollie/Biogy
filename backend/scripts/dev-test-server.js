// Démonstration et tests locaux. La base temporaire est créée ici pour chaque
// processus. Aucune connexion au stockage ou à la base de l’établissement.
const { MongoMemoryServer } = require('mongodb-memory-server');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const { once } = require('node:events');
const express = require('express');

async function startFixture({ port = 0, build = false, demo = false } = {}) {
  if (process.env.NODE_ENV === 'production' || require('mongoose').connection.readyState !== 0) {
    throw new Error('Démonstration réservée à un processus local indépendant.');
  }
  const folder = path.resolve(__dirname, '../../frontend/build');
  if (build && !fs.existsSync(path.join(folder, 'index.html'))) {
    throw new Error('Compile le site avec npm run build --prefix frontend.');
  }
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  for (const name of ['CLOUDINARY_URL', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
    process.env[name] = '';
  }
  const mongo = await MongoMemoryServer.create();
  let server;
  async function stop() {
    if (server?.listening) {
      const closed = once(server, 'close');
      server.close();
      server.closeAllConnections();
      await closed;
    }
    await require('mongoose').disconnect();
    await mongo.stop();
  }
  try {
    process.env.MONGO_URI = mongo.getUri();
    await require('../config/db')();
    const local = express();
    local.disable('x-powered-by');
    local.use((req, res, next) => {
      res.set('X-Robots-Tag', 'noindex, nofollow');
      res.set('Content-Security-Policy', "connect-src 'self'");
      if (!['localhost', '127.0.0.1'].includes(req.hostname)) return res.sendStatus(403);
      if (req.is('multipart/form-data')) {
        return res.status(403).json({ message: 'Envoi de fichiers désactivé sur le site de démonstration.' });
      }
      next();
    });
    if (demo) {
      await require('./sample-class')(local);
      require('./demo-public')(local);
    } else {
      await require('../models/User').create([
        { username: 'test-student', password: 'Biogy-test-2026!', role: 'student' },
        { username: 'test-teacher', password: 'Biogy-test-2026!', role: 'admin' },
      ]);
    }
    const api = require('../app');
    local.use((req, res, next) => req.path.startsWith('/api/') ? api(req, res, next) : next());
    local.get('/.netlify/functions/biotech-veille', (_, res) => res.json({ articles: [] }));
    if (build) {
      local.use(express.static(folder, { etag: true, index: false }));
      local.get('*', (_, res) => res.set('Cache-Control', 'no-store').sendFile(path.join(folder, 'index.html')));
    }
    server = local.listen(port, '127.0.0.1');
    await once(server, 'listening');
    return { stop, site: 'http://127.0.0.1:' + server.address().port };
  } catch (error) {
    await stop();
    throw error;
  }
}

if (require.main === module) {
  const demo = process.argv.includes('--demo');
  startFixture({ demo, build: demo, port: demo ? 4178 : 5000 }).then(({ site, stop }) => {
    console.log(demo ? 'Biogy en démonstration · ' + site + '/demo' : 'Isolated test API listening on ' + site);
    let closing = false;
    const shutdown = async () => {
      if (closing) return;
      closing = true;
      await stop();
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }).catch(error => { console.error(error); process.exitCode = 1; });
}
module.exports = { startFixture };
