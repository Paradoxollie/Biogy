const dateValue = row => Date.parse(row.pubDate) || 0;
const normal = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const linkOf = (value, image = false) => {
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return url.protocol === 'https:' || (!image && url.protocol === 'http:') ? url.href : null;
  } catch { return null; }
};

// Les dossiers permanents n’entrent jamais dans la chronologie de la presse.
export function newsArticles(rows = []) {
  const links = new Set();
  return rows.flatMap(row => {
    if (!row || row.fallback || !row.title?.trim?.() || !row.source?.trim?.()) return [];
    const link = linkOf(row.link);
    if (!link || links.has(link)) return [];
    links.add(link);
    return [{ ...row, link, imageUrl: linkOf(row.imageUrl, true) }];
  }).sort((a, b) => dateValue(b) - dateValue(a));
}

export function selectArticles(rows, { topic, query, period }, now = Date.now()) {
  const words = normal(query).trim().split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    if (topic && row.biotechColor !== topic) return false;
    if (period) {
      const age = now - Date.parse(row.pubDate);
      if (!Number.isFinite(age) || age < 0 || age > Number(period) * 86400000) return false;
    }
    const haystack = normal([row.title, row.source, row.description].join(' '));
    return words.every(word => haystack.includes(word));
  });
}

// Une illustration de la source est privilégiée parmi les parutions les plus
// récentes. Le fil reste chronologique, sans doubler le sujet de une.
export function newsEdition(rows) {
  const first = rows[0];
  if (!first) return { lead: null, wire: [], next: [] };
  const top = dateValue(first);
  const lead = rows.slice(0, 6).find(row =>
    row.imageUrl && row.description && dateValue(row) >= top - 3 * 86400000 && Boolean(dateValue(row)) === Boolean(top)) || first;
  const rest = rows.filter(row => row !== lead);
  return { lead, wire: rest.slice(0, 3), next: rest.slice(3) };
}

export function excerpt(description, max = 215) {
  const clean = String(description || '').replace(/\s+/g, ' ').trim().replace(/\s*\[…\]$/, '…');
  if (clean.length <= max) return clean;
  const part = clean.slice(0, max);
  const stop = Math.max(...['. ', '? ', '! '].map(mark => part.lastIndexOf(mark)));
  return stop > max * 0.5 ? part.slice(0, stop + 1) : part.replace(/\s+\S*$/, '').replace(/[,.:;!?…\s]+$/, '') + '…';
}
