const mongoose = require('mongoose');

// Ce code collectif ne donne accès à aucun compte ni aux résultats du groupe.
// L’expiration est aussi vérifiée à la lecture, sans attendre le nettoyage TTL.
const schema = new mongoose.Schema({
  group: { type: String, required: true, unique: true, maxlength: 40 },
  code: { type: String, select: false, required: true, unique: true, maxlength: 10 },
  expiresAt: { type: Date, required: true, expires: 0 },
});

module.exports = mongoose.model('ClassInvitation', schema);
