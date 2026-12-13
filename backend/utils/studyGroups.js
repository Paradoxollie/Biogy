const ClassInvitation = require('../models/ClassInvitation');

function normalizeGroup(input) {
  if (typeof input !== 'string' || input.length > 40 || !/^[\p{L}\p{M}\p{N} ._’'()\/-]*$/u.test(input)) return null;
  return input.trim().replace(/ +/g, ' ').normalize('NFC');
}

const unavailable = 'Ce code de classe est incorrect, expiré ou désactivé. Demande à ton enseignante de le vérifier.';
async function invitedGroup(value) {
  if (typeof value !== 'string' || value.length > 20) return null;
  const code = value.toUpperCase().replace(/[-\s]/g, '');
  if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code)) return null;
  const invite = await ClassInvitation.findOne({ code, expiresAt: { $gt: new Date() } }).select('group').lean();
  return invite?.group || null;
}

module.exports = { invitedGroup, normalizeGroup, unavailable };
