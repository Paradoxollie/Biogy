const { randomInt } = require('node:crypto');
const ClassInvitation = require('../models/ClassInvitation');
const User = require('../models/User');
const { invitedGroup, normalizeGroup, unavailable } = require('../utils/studyGroups');

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codeForClass = () => Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join('');
const duration = 24 * 60 * 60 * 1000;

async function listInvitations(req, res, next) {
  try {
    const invitations = await ClassInvitation.find({ expiresAt: { $gt: new Date() } })
      .select('group expiresAt +code').sort({ group: 1 }).lean();
    res.json({ invitations });
  } catch (error) { next(error); }
}

async function createInvitation(req, res, next) {
  const group = normalizeGroup(req.body?.group);
  if (!group || !/^[\p{L}\p{N}]/u.test(group)) {
    return res.status(400).json({ message: 'Commence par une lettre ou un chiffre et utilise 40 caractères maximum.' });
  }
  try {
    await ClassInvitation.deleteOne({ group, expiresAt: { $lte: new Date() } });
    const expiresAt = new Date(Date.now() + duration);
    const { _id, code } = await ClassInvitation.create({ group, code: codeForClass(), expiresAt });
    res.status(201).json({ invitation: { _id, code, group, expiresAt } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Une invitation existe déjà. Rouvre les invitations pour la retrouver.' });
    next(error);
  }
}

async function closeInvitation(req, res, next) {
  const { id } = req.params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return res.status(400).json({ message: 'Invitation invalide.' });
  try {
    await ClassInvitation.deleteOne({ _id: id });
    res.json({ removed: true });
  } catch (error) { next(error); }
}

async function joinClass(req, res, next) {
  if (req.user.role === 'admin') return res.status(403).json({ message: 'Les invitations sont réservées aux élèves.' });
  try {
    const group = await invitedGroup(req.body?.classCode);
    if (!group) return res.status(400).json({ message: unavailable });
    // Aucun transfert par code entre les classes. L’enseignante peut déplacer un compte.
    const result = await User.updateOne({ _id: req.user.id, role: { $ne: 'admin' }, studyGroup: { $in: [null, '', group] } },
      { $set: { studyGroup: group } });
    if (!result.matchedCount) return res.status(409).json({ message: 'Tu as déjà un groupe. Demande à ton enseignante de le modifier.' });
    res.json({ group });
  } catch (error) { next(error); }
}

module.exports = { listInvitations, createInvitation, closeInvitation, joinClass };
