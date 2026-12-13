// Les calculs et les tris gardent les fractions. Seule la présentation passe
// à deux décimales, avec la même virgule dans le suivi, le bilan et le CSV.
const french = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2, useGrouping: false });

export function percentageNumber(value) {
  // Écarter le bruit binaire de la multiplication par 100, par exemple 0,145.
  return Number.isFinite(value) ? french.format(Number(value.toPrecision(14))) : '';
}

export function percentageText(value) {
  const number = percentageNumber(value);
  return number ? number + ' %' : '—';
}
