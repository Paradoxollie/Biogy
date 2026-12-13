const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });

// La sélection peut contenir des pseudonymes et des noms de groupe libres.
// Toujours les citer et neutraliser les préfixes de formule des tableurs.
export function csvText(values) {
  function cell(value) {
    const raw = String(value ?? '').replaceAll('\0', '');
    const safe = typeof value === 'string' && /^[\s\u0001-\u001f\u200b-\u200f\u202a-\u202e]*[=+@\-＝＋＠－]/u.test(raw) ? "'" + raw : raw;
    return '"' + safe.replaceAll('"', '""') + '"';
  }
  return '\uFEFF' + values.map(row => values[0].map((_, i) => cell(row[i])).join(';')).join('\r\n');
}

export function downloadFile(blob, label, extension) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'biogy-' + label + '-' + date.format(new Date()) + '.' + extension;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function downloadCsv(values, label) {
  downloadFile(new Blob([csvText(values)], { type: 'text/csv;charset=utf-8' }), label, 'csv');
}
