// Trois familles disjointes par niveau. Les numéros ci-dessous sont les
// positions, en partant de 1, de questions autonomes des quiz de cours.
const questions = (lesson, ...positions) => positions.map(number => ({ lesson, index: number - 1 }));
export const dailyPools = {
  premiere: [
    [
      ...questions('bbb-1-observer-vivant', 1, 3, 5, 6, 7, 8, 9),
      ...questions('bba-4-membranes', 2, 5, 6, 7, 8),
      ...questions('bbb-2-divisions-cellulaires', 1, 2, 3, 5, 7, 8, 9),
      ...questions('bb2-1-genotype-phenotype', 1, 2),
      ...questions('bb2-5-transmission-caracteres', 1, 2, 5, 6, 7),
    ],
    [
      ...questions('bb1-1-se-nourrir', 3, 6, 7),
      ...questions('bb1-3-absorption-devenir', 1, 2, 3, 6, 7, 8, 9),
      ...questions('bb1-4-rein-excretion', 1, 2, 3, 9),
      ...questions('bb1-5-stabilite-milieu-interieur', 1, 5, 6, 7, 8, 9),
      ...questions('bbc-1-communication-hormonale', 1, 2, 4, 8, 9),
      ...questions('bbc-2-transport-molecules', 1, 4, 6, 8),
    ],
    [
      ...questions('bbd-1-analyser-document', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('bbd-3-analyser-courbe', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('bbd-4-utiliser-echelle', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('c8b-spectrophotometrie', 1, 2, 3, 4, 6, 7, 8, 9, 10),
    ],
  ],
  terminale: [
    [
      ...questions('s1-enzymes-voies', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('s2-immunite', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10),
      ...questions('s3-adn-replication', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10),
    ],
    [
      ...questions('t1-diversite-vivant', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('t6-biomolecules', 2, 3, 4, 5, 6, 7, 8),
      ...questions('t10-technologies-vegetales', 1, 2, 3, 4, 5, 6, 7, 8),
    ],
    [
      ...questions('t8-concentration', 1, 2, 4, 5, 6, 7, 8),
      ...questions('l1-projet', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('l3-mesures', 1, 2, 3, 4, 5, 6, 7, 8),
      ...questions('l4-numerique', 1, 2, 3, 4, 5, 6, 7, 8),
    ],
  ],
};

const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
export const parisDay = (now = new Date()) => dayFormat.format(new Date(now));
export const dayOffset = (day, offset) => new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);
export const validDay = day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
  Number.isFinite(Date.parse(day)) && dayOffset(day, 0) === day;

function stride(size) {
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  let step = Math.floor(size * .38);
  while (gcd(size, step) !== 1) step++;
  return step;
}

// Un pas premier avec la longueur parcourt la famille entière sans répétition.
// Tous les élèves d’un niveau ont les mêmes questions un jour donné à Paris.
export function dailyPlan(level, day) {
  if (!Object.hasOwn(dailyPools, level) || !validDay(day)) return [];
  const n = Math.floor(Date.parse(day) / 86400000);
  const index = (i, size) => ((i % size) + size) % size;
  const pools = dailyPools[level];
  return pools.map((_, i) => {
    const pool = pools[index(n + i, pools.length)];
    return pool[index(n * stride(pool.length), pool.length)];
  });
}
