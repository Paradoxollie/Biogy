// Petits modèles pédagogiques. Les valeurs sont fictives et leur domaine
// reste borné par les commandes proposées dans les figures.
export const parentTypes = ['AA', 'Aa', 'aa'];
export function combinations(first, second) {
  const grid = [...first].map(a => [...second].map(b => a === 'a' && b === 'A' ? 'Aa' : a + b));
  return { grid, recessive: grid.flat().filter(pair => pair === 'aa').length };
}

export const curve = [4, 12, 16, 16, 16, 10, 2];
export function intervalSlope(index) {
  const start = index * 2;
  const delta = curve[index + 1] - curve[index];
  return { start, end: start + 2, delta, slope: delta / 2 };
}

// Longueurs en centièmes de millimètre, y compris pour le test des bornes.
export const tolerance = { min: 1980, max: 2020 };
export function compareInterval(center, spread) {
  const left = center - spread, right = center + spread;
  const inside = left >= tolerance.min && right <= tolerance.max;
  const outside = left > tolerance.max || right < tolerance.min;
  return { left, right, inside, outside };
}

export const particleMotion = [
  // Indices des points qui changent de compartiment à chaque instant.
  { right: [], left: [] },
  { right: [3, 5, 6], left: [10] },
  { right: [2, 8], left: [11] },
  { right: [0, 7], left: [3, 9] },
  { right: [3, 4], left: [2, 6] },
];

export function particleFrame(step) {
  const left = new Set([0,1,2,3,4,5,6,7,8]);
  for (const move of particleMotion.slice(1, step + 1)) {
    move.right.forEach(i => left.delete(i));
    move.left.forEach(i => left.add(i));
  }
  const numbers = Array.from({ length: 12 }, (_, i) => i);
  const right = numbers.filter(i => !left.has(i));
  return { left: numbers.filter(i => left.has(i)), right, moves: particleMotion[step] };
}

export const carbonBalance = harvest => 9400 - 6800 - harvest;
export const suppliedValues = [12, 16, null, 17];
export function dataMean(useZero) {
  const total = suppliedValues.reduce((value, n) => value + (n ?? 0), 0);
  const count = suppliedValues.filter(n => useZero || n !== null).length;
  return { count, total, mean: total / count };
}

export const portion = grams => 24 * grams / 100;
export const excretion = (takenBack, secreted) => 40 - takenBack + secreted;
export function thermostat(start, step) {
  const temperature = step < 3 ? start : 20;
  const offset = temperature - 20;
  return { temperature, offset, action: step !== 2 ? 'En veille' : offset > 0 ? 'Refroidir' : 'Chauffer' };
}
export const cellStages = [
  { title: 'Une cellule diploïde', count: 1, chromosomes: 4, copies: 1, dna: 'Q' },
  { title: 'Après la réplication', count: 1, chromosomes: 4, copies: 2, dna: '2Q' },
  { title: 'Après la première division', count: 2, chromosomes: 2, copies: 2, dna: 'Q' },
  { title: 'Après la deuxième division', count: 4, chromosomes: 2, copies: 1, dna: 'Q/2' },
];

export const antibodyData = [[0, 0, 3, 10, 18, 19, 16, 11], [0, 9, 21, 33, 39, 38, 35, 29]];
export const dnaDistribution = [48, 7, 6, 8, 7, 24];
export const communityShare = other => 4 / (4 + other) * 100;
export const visitors = [10, 30, 100, 300, 1000];
export const chartY = (n, logarithmic) =>
  177 - (logarithmic ? (Math.log10(n) - 1) / 2 : n / 1000) * 140;
export const groupsOfLeaves = [[79, 1], [12, 8]];
export function leafAccuracy(row) {
  const values = row === 0 ? groupsOfLeaves.flat() : groupsOfLeaves[row - 1];
  const correct = row === 0 ? values[0] + values[3] : values[row - 1];
  const total = values.reduce((a,b) => a + b, 0);
  return { correct, total, percent: correct / total * 100 };
}

export const parkMap = [
  [1,2,1,1,6], [1,1,1,1,4], [0,1,1,1,5], [2,0,1,1,5],
];
export function parkExample(mode) {
  const edge = parkMap.map(row => row.at(-1)), centre = parkMap.flatMap(row => row.slice(0,-1));
  const selected = mode === 0 ? edge : mode === 1 ? centre : parkMap.flat();
  const total = selected.reduce((a,b) => a+b,0);
  return { total, n: selected.length, mean: total / selected.length };
}
export const filesWithMilk = [[8,2], [4,16]];
export const foodLabel = water => ({
  grams: 20 + water,
  asSold: 600 / (20 + water),
  dry: 600 / 20,
});
export const orchard = ['A','A','A','A','A','A','B','B','B','C','C','D'];
export const posterScores = [[17, 44], [15, 28], [16, 36]];
export function posters(minimum, seconds) {
  return posterScores.map(([correct, time]) => correct >= minimum && time <= seconds);
}

export function filterLight(count) {
  const transmission = 0.5 ** count;
  return { transmission, percent: 100 * transmission, absorbance: count * Math.log10(2) };
}
