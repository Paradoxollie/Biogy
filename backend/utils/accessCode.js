const { randomInt } = require('node:crypto');

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Douze caractères faciles à dicter. Un mot de passe choisi manuellement,
// même semblable à un code, reste sensible à la casse et aux séparateurs.
function makeAccessCode() {
  const group = () => Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('');
  return [group(), group(), group()].join('-');
}

function credential(user, value) {
  if (!user.usesAccessCode) return value;
  const compact = value.toUpperCase().replace(/[-\s]/g, '');
  return /^[A-HJ-NP-Z2-9]{12}$/.test(compact) ? compact.match(/.{4}/g).join('-') : value;
}

module.exports = { makeAccessCode, credential };
