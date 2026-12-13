// En démo, seules deux lectures publiques sont possibles. Aucun cookie,
// travail, identifiant ni en-tête de l’utilisateur n’est retransmis.
async function readPublic(path, res) {
  res.set({ 'Cache-Control': 'no-store', 'X-Biogy-Read-Only': '1' });
  try {
    const remote = await fetch('https://biogy.netlify.app' + path, {
      method: 'GET', redirect: 'error', signal: AbortSignal.timeout(14000),
    });
    if (!remote.ok || !remote.headers.get('content-type')?.includes('application/json')
      || remote.headers.get('X-Biogy-Database-Unavailable') === '1') throw Error();
    const data = await remote.json();
    if (path === '/api/posts' ? !Array.isArray(data) : !Array.isArray(data.articles)) throw Error();
    return res.json(data);
  } catch {
    return res.status(503).json({ message: 'La lecture du site public est momentanément indisponible.' });
  }
}

module.exports = function demoPublic(local) {
  local.get('/api/posts', (_, res) => readPublic('/api/posts', res));
  local.use('/api/posts', (_, res) => res.status(403).json({ message: 'Galerie en lecture seule sur la démonstration.' }));
  local.get('/.netlify/functions/biotech-veille', (req, res) => {
    const query = new URLSearchParams({ max: '25', biotechOnly: String(req.query.biotechOnly !== 'false') });
    if (['red', 'green', 'white', 'blue', 'grey', 'yellow', 'black'].includes(req.query.color)) query.set('color', req.query.color);
    return readPublic('/.netlify/functions/biotech-veille?' + query, res);
  });
};
