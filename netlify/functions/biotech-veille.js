const Parser = require('rss-parser');
const parser = new Parser({ customFields: { item: [['content:encoded', 'contentEncoded'], ['media:content', 'media'], ['media:thumbnail', 'thumbnail']] } });
const feedCache = new Map();
const parseFeed = async (url, refresh = false) => {
  const cached = feedCache.get(url);
  if (!refresh && cached && cached.until > Date.now()) return cached.feed;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(3500),
    headers: { 'User-Agent': 'Biogy/1.0 (+https://biogy.netlify.app)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
  });
  if (!response.ok) throw new Error(`RSS HTTP ${response.status}`);
  const { items } = await parser.parseString(await response.text());
  const feed = { items: items.slice(0, 20) };
  feedCache.set(url, { feed, until: Date.now() + 300000 });
  return feed;
};

// Mots-clés généraux de biotechnologie pour filtrer les articles
const BIOTECH_KEYWORDS = [
  // Termes généraux
  'biotechnologie', 'biotech', 'biologie', 'génétique', 'génome', 
  'ADN', 'ARN', 'CRISPR', 'bactérie',
  'microbiologie', 'fermentation', 'biocarburant', 'biomatériau',
  'biomolécule', 'bioréacteur', 'thérapie génique', 'OGM', 'transgénique',
  'biosynthèse', 'bioingénierie', 'biocapteur', 'biocatalyseur', 'biomédical',
  'culture cellulaire', 'clonage', 'séquençage', 'micro-organisme', 'levure',
  'immunologie', 'anticorps', 'bioprocédé', 'biotransformation',
  
  // Termes spécifiques à la biotechnologie bleue (marine)
  'aquaculture', 'biotechnologie marine', 'biotechnologie bleue', 'algue', 'microalgue',
  'ressource marine', 'biologie marine', 'biomasse marine', 'biodiversité marine',
  'valorisation marine', 'écosystème marin', 'organisme marin', 'phytoplancton',
  'pisciculture',
  
  // Termes spécifiques à la biotechnologie verte (agronomie)
  'amélioration végétale', 'plante génétiquement', 'agriculture biotech', 'biotechnologie verte',
  'agroalimentaire biotech', 'biofertilisant', 'fertilisation biologique', 'biocontrôle',
  'agronomie', 'semence', 'nutrition végétale', 'sélection variétale', 'photosynthèse',
  
  // Termes spécifiques à la biotechnologie jaune (environnement)
  'biodépollution', 'bioremédiation', 'traitement biologique', 'biorestauration',
  'décontamination biologique', 'dépollution', 'biotechnologie environnementale',
  'recyclage biologique', 'traitement biologique de l’eau',
  
  // Termes spécifiques à la biotechnologie blanche (industrielle)
  'biotechnologie industrielle', 'enzyme industrielle', 'fermentation industrielle',
  'biocatalyse', 'bioéconomie', 'enzyme', 'protéine recombinante', 'protéine thérapeutique',
  'bioproduction', 'biocarburant', 'biomasse', 'chimie verte',
  
];

const resources = require('../../frontend/src/data/scienceWatchResources.json');
const FALLBACK_ARTICLES = Object.fromEntries([...new Set(resources.map(item => item.biotechColor))]
  .map(color => [color, resources.filter(item => item.biotechColor === color)
    .map(item => ({ ...item, fallback: true, pubDate: null, imageUrl: null, langue: 'fr' }))]));

// Sources francaises de biotechnologie - liste auditee (avril 2026)
// Chaque URL a ete verifiee : reponse 200 + contenu RSS non vide.
// Les sources mortes (Allo Docteurs, INRAE /flux/, IFREMER wwz, Le Marin,
// Novethic, Notre Environnement, Process Alimentaire, Formule Verte,
// Pour la Science, The Conversation /sciences/feed) ont ete retirees.
const SOURCES_BIOTECH = [
  // Rouge - Sante / Medecine
  { url: 'https://presse.inserm.fr/feed/', source: 'INSERM', color: 'red', langue: 'fr', priorité: 1 },
  { url: 'https://www.sciencesetavenir.fr/sante/rss.xml', source: 'Sciences et Avenir (Santé)', color: 'red', langue: 'fr', priorité: 1 },
  { url: 'https://www.futura-sciences.com/rss/sante/actualites.xml', source: 'Futura Sciences (Santé)', color: 'red', langue: 'fr', priorité: 1 },
  { url: 'https://www.lemonde.fr/sante/rss_full.xml', source: 'Le Monde (Santé)', color: 'red', langue: 'fr', priorité: 2 },
  { url: 'https://www.lefigaro.fr/rss/figaro_sante.xml', source: 'Le Figaro (Santé)', color: 'red', langue: 'fr', priorité: 2 },
  { url: 'https://destinationsante.com/feed', source: 'Destination Santé', color: 'red', langue: 'fr', priorité: 2 },

  // Verte - Agronomie / Agro-alimentaire
  { url: 'https://agriculture.gouv.fr/rss.xml', source: 'Ministère de l\'Agriculture', color: 'green', langue: 'fr', priorité: 1 },
  { url: 'https://www.terre-net.fr/rss/actualite-agricole', source: 'Terre-Net', color: 'green', langue: 'fr', priorité: 1 },
  { url: 'https://www.agro-media.fr/feed/', source: 'Agro Media', color: 'green', langue: 'fr', priorité: 1 },
  { url: 'https://www.lafranceagricole.fr/rss', source: 'La France Agricole', color: 'green', langue: 'fr', priorité: 2 },
  { url: 'https://www.reussir.fr/rss.xml', source: 'Reussir', color: 'green', langue: 'fr', priorité: 2 },

  // Bleue - Marine / Aquaculture (plus rare en RSS FR, on mixe specialistes + grand public filtre)
  { url: 'https://ocean-climate.org/feed/', source: 'Plateforme Océan & Climat', color: 'blue', langue: 'fr', priorité: 1 },
  { url: 'https://www.sciencesetavenir.fr/nature-environnement/rss.xml', source: 'Sciences et Avenir (Nature)', color: 'blue', langue: 'fr', priorité: 1 },
  { url: 'https://fondationtaraocean.org/feed/', source: 'Fondation Tara Océan', color: 'blue', langue: 'fr', priorité: 1 },
  { url: 'https://surfrider.eu/feed/', source: 'Surfrider Europe', color: 'blue', langue: 'fr', priorité: 2 },

  // Jaune - Environnement / Depollution
  { url: 'https://www.goodplanet.info/feed/', source: 'GoodPlanet Info', color: 'yellow', langue: 'fr', priorité: 1 },
  { url: 'https://reporterre.net/spip.php?page=backend', source: 'Reporterre', color: 'yellow', langue: 'fr', priorité: 1 },
  { url: 'https://www.futura-sciences.com/rss/environnement/actualites.xml', source: 'Futura Sciences (Environnement)', color: 'yellow', langue: 'fr', priorité: 1 },
  { url: 'https://www.20minutes.fr/feeds/rss-planete.xml', source: '20 Minutes Planète', color: 'yellow', langue: 'fr', priorité: 2 },
  { url: 'https://www.encyclopedie-environnement.org/feed/', source: 'Encyclopédie de l\'Environnement', color: 'yellow', langue: 'fr', priorité: 2 },

  // Blanche - Industrielle / Bioeconomie
  { url: 'https://www.techniques-ingenieur.fr/actualite/articles/feed/', source: 'Techniques de l\'Ingénieur', color: 'white', langue: 'fr', priorité: 1 },
  { url: 'https://www.enerzine.com/feed', source: 'Enerzine', color: 'white', langue: 'fr', priorité: 1 },
  { url: 'https://www.biotech-finances.com/feed/', source: 'Biotech Finances', color: 'white', langue: 'fr', priorité: 1 },

  // Multidisciplinaire
  { url: 'https://lejournal.cnrs.fr/rss', source: 'CNRS Le Journal', color: 'multi', langue: 'fr', priorité: 1 },
  { url: 'https://www.futura-sciences.com/rss/actualites.xml', source: 'Futura Sciences', color: 'multi', langue: 'fr', priorité: 1 },
  { url: 'https://www.lemonde.fr/sciences/rss_full.xml', source: 'Le Monde (Sciences)', color: 'multi', langue: 'fr', priorité: 1 },
  { url: 'https://www.sciencesetavenir.fr/rss.xml', source: 'Sciences et Avenir', color: 'multi', langue: 'fr', priorité: 2 },
  { url: 'https://www.numerama.com/sciences/feed/', source: 'Numerama Sciences', color: 'multi', langue: 'fr', priorité: 2 },
  { url: 'https://theconversation.com/fr/articles.atom', source: 'The Conversation (FR)', color: 'multi', langue: 'fr', priorité: 2 }
];

const COLORS = Object.keys(FALLBACK_ARTICLES);
const safeUrl = (value) => {
  try { const url = new URL(value); return !url.username && !url.password && ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
};
const publicationDate = (item) => {
  const value = item.pubDate || item.dcDate || item.isoDate;
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
};
const describe = (item) => String(item.contentSnippet || item.description || item.contentEncoded || item.content || '')
  .replace(/<[^>]*>/g, '').trim().slice(0, 500);
const normalizedWords = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const biotechTerms = BIOTECH_KEYWORDS.map(normalizedWords).filter(term => term.length);
const isBiotech = (article) => {
  const words = normalizedWords(`${article.title} ${article.description}`);
  return biotechTerms.some(term => {
    for (let start = 0; start <= words.length - term.length; start += 1) {
      let matches = true;
      for (let index = 0; index < term.length; index += 1) {
        const value = words[start + index];
        if (value !== term[index] && !(index === term.length - 1 && ['s', 'x'].some(suffix => value === `${term[index]}${suffix}`))) {
          matches = false;
          break;
        }
      }
      if (matches) return true;
    }
    return false;
  });
};
// Un même flux peut couvrir plusieurs rubriques. En cas d’ambiguïté,
// conserver la rubrique de la source plutôt que deviner le sujet du titre.
const themes = [
  ['red', /\b(covid|leucemie|cancers?|sante|vaccins?|vaccination|medicaments?|medecine|maladies?|patients?|alzheimer|diabete|hopitaux|hopital|syndrome)\b/],
  ['blue', /\b(oceans?|marines?|marins?|plancton|abysses|coraux|recifs?|aquacultures?|peche)\b/],
  ['green', /\b(agricultures?|agricoles?|agriculteurs?|elevages?|agronomie|agroecologie|semences?|cultures? vegetales?)\b/],
  ['white', /\b(industriels?|industrielles?|usines?|biocarburants?|biomateriaux|bioproduction|chaufferies?)\b/],
  ['yellow', /\b(climat|biodiversite|environnement|polluants?|pollution|rechauffement|depollution|recyclage|dechets?)\b/],
];
const classify = (title, category) => {
  const text = normalizedWords(title).join(' ');
  const matches = themes.filter(([, expression]) => expression.test(text));
  return matches.length === 1 ? matches[0][0] : category;
};
const mediaUrl = item => {
  const markup = String(item.contentEncoded || item.description || item.content || '');
  const candidates = [
    !item.enclosure?.type || String(item.enclosure.type).startsWith('image/') ? item.enclosure?.url : null,
    item.media?.$?.medium !== 'video' && item.media?.$?.url,
    item.thumbnail?.$?.url,
    markup.match(/<img\b[^>]*?\ssrc=["']([^"']+)["']/i)?.[1]?.replaceAll('&amp;', '&'),
  ];
  return candidates.map(safeUrl).find(url => url?.startsWith('https:') && !/\.(?:mp3|mp4|mov|webm|pdf)(?:\?|$)/i.test(url)) || null;
};
const normalizeArticle = (item, source) => ({
  title: String(item.title || '').trim(),
  link: safeUrl(item.link),
  pubDate: publicationDate(item),
  description: describe(item),
  imageUrl: mediaUrl(item),
  source: source.source,
  biotechColor: classify(item.title, source.color),
  langue: source.langue,
  fallback: false,
});

const relevantForClass = article => {
  if (!isBiotech(article)) return false;
  if (article.source !== 'Biotech Finances') return true;
  const summary = normalizedWords(article.title + ' ' + article.description).join(' ');
  return Boolean(article.description) && !/essentiel de la semaine|levees? de fonds|mega levees?|investissements? financiers?/.test(summary);
};

// Bound every feed independently: one stalled source must not discard the others.
const fetchWithin = async (parseFeed, url, timeoutMs) => {
  let timer;
  try {
    const feed = await Promise.race([
      Promise.resolve().then(() => parseFeed(url)),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Feed timeout')), timeoutMs); }),
    ]);
    return { ok: Array.isArray(feed?.items), items: Array.isArray(feed?.items) ? feed.items : [] };
  } catch { return { ok: false, items: [] }; }
  finally { clearTimeout(timer); }
};

const createHandler = ({ parseFeed: fetchFeed = parseFeed, feedTimeoutMs = 4000, now = () => new Date() } = {}) => async (event) => {
  const params = event.queryStringParameters || {};
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Netlify-CDN-Cache-Control': 'no-store',
    Vary: 'Accept-Encoding',
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod && event.httpMethod !== 'GET') return { statusCode: 405, headers: { ...headers, Allow: 'GET, OPTIONS' }, body: JSON.stringify({ error: 'Méthode non autorisée.' }) };
  const color = params.color || 'all';
  if (color !== 'all' && !COLORS.includes(color)) return { statusCode: 400, headers, body: JSON.stringify({ error: 'Catégorie inconnue.' }) };
  const requestedMax = Number.parseInt(params.max, 10);
  const max = Number.isFinite(requestedMax) ? Math.max(1, Math.min(requestedMax, 30)) : 20;
  const biotechOnly = params.biotechOnly !== 'false';
  const colors = color === 'all' ? COLORS : [color];
  const sources = COLORS.flatMap(key => SOURCES_BIOTECH.filter(source => source.color === key)
    .sort((a, b) => a.priorité - b.priorité).slice(0, key === color ? 6 : 3));
  const results = await Promise.all(sources.map(async source => ({
    source, ...await fetchWithin(url => fetchFeed(url, params.refresh === 'true'), source.url, feedTimeoutMs),
  })));
  const seen = new Set();
  const articles = results.flatMap(({ source, items }) => items.slice(0, 20)
    .map(item => normalizeArticle(item, source))
    .filter(article => article.title && article.link && colors.includes(article.biotechColor) &&
      (!biotechOnly || relevantForClass(article)))
    .slice(0, 5))
    .filter(article => { if (seen.has(article.link)) return false; seen.add(article.link); return true; });

  for (const key of colors) {
    const count = articles.filter(article => article.biotechColor === key).length;
    const needed = Math.max(0, (color === 'all' ? 2 : 3) - count);
    articles.push(...FALLBACK_ARTICLES[key].filter(article => !seen.has(article.link)).slice(0, needed));
  }
  // Undated reference resources always follow actual news. Never invent a date.
  articles.sort((a, b) => Number(Boolean(a.fallback)) - Number(Boolean(b.fallback)) ||
    (Date.parse(b.pubDate) || 0) - (Date.parse(a.pubDate) || 0));
  const limitedArticles = articles.slice(0, max);
  const successful = results.filter(result => result.ok).length;
  const cache = params.refresh === 'true' ? 'no-store' : successful === 0
    ? 'public, s-maxage=120, stale-while-revalidate=600'
    : 'public, s-maxage=1800, stale-while-revalidate=7200';
  return {
    statusCode: 200,
    headers: { ...headers, 'Cache-Control': cache, 'Netlify-CDN-Cache-Control': cache },
    body: JSON.stringify({
      articles: limitedArticles,
      usesFallback: limitedArticles.some(article => article.fallback),
      fetchedAt: now().toISOString(),
      feeds: { successful, total: results.length },
    }),
  };
};

exports.handler = createHandler();
exports.createHandler = createHandler;
