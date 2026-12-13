export const conditions = [
  { id: 'light-start', label: 'Lumière, 0 h', simulated: ['0,60', '0,61', '0,59'] },
  { id: 'dark-start', label: 'Obscurité, 0 h', simulated: ['0,61', '0,59', '0,60'] },
  { id: 'light-end', label: 'Lumière, 24 h', simulated: ['0,42', '0,40', '0,41'] },
  { id: 'dark-end', label: 'Obscurité, 24 h', simulated: ['0,58', '0,59', '0,57'] },
];

const formatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export function asMeasure(input) {
  const text = String(input ?? '').trim().replace(',', '.').replace('−', '-');
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

export function formatted(number) {
  if (number === null || !Number.isFinite(number)) return '—';
  return formatter.format(Math.abs(number) < 0.0005 ? 0 : number);
}

export function measurements(source, field) {
  return conditions.map(condition => {
    const values = source === 'simule' ? condition.simulated : [1, 2, 3].map(n => field(condition.id + '-' + n));
    const numbers = values.map(asMeasure);
    const complete = numbers.every(Number.isFinite);
    const mean = complete ? numbers.reduce((a, b) => a + b, 0) / numbers.length : null;
    return { ...condition, values, numbers, mean: Number.isFinite(mean) ? mean : null };
  });
}

// Toutes les barres gardent les mêmes bornes, même au changement de portion.
export function compareMeasures(rows, portion = -1) {
  if (rows.length !== 4 || rows.some(row => row.mean === null)) return null;
  const raw = rows.flatMap(row => row.numbers);
  const min = Math.min(0, ...raw);
  const max = Math.max(0, ...raw);
  const pos = n => 100 * ((n - min) / (max - min || 1));
  const values = rows.map(row => portion < 0 ? row.mean : row.numbers[portion]);
  return {
    min, max: max || (min < 0 ? 0 : 1), origin: pos(0),
    bars: values.map((value, i) => ({
      value, label: rows[i].label, left: Math.min(pos(0), pos(value)), width: Math.abs(pos(value) - pos(0)),
    })),
    differences: [values[2] - values[0], values[3] - values[1]],
  };
}
