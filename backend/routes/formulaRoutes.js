// Monté après protect sur /api/progress/me/formulas. Le carnet personnel
// ne rejoint jamais studyRecords, les indicateurs de classe ou leur export.
const router = require('express').Router();
const { isDeepStrictEqual } = require('node:util');
const User = require('../models/User');
const { cleanCard, limits, personalId, CardError } = require('../learning/formulas.mjs');

const read = id => User.findById(id).select('formulaBook formulaRevision').lean();
const snapshot = user => ({ revision: user.formulaRevision ?? 0, cards: user.formulaBook || {} });

router.get('/', async (req, res, next) => {
  try {
    const user = await read(req.user.id);
    if (!user) return res.sendStatus(401);
    res.json(snapshot(user));
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  const { id } = req.params;
  const { base } = req.body || {};
  if (!Number.isSafeInteger(base) || base < 0) return res.status(400).json({ message: 'Version de fiche manquante.' });
  try {
    const card = cleanCard(id, req.body.card);
    // Deux onglets peuvent enregistrer des fiches différentes en même temps.
    // Ne jamais remplacer en silence un texte édité sur un autre appareil.
    for (let attempt = 0; attempt < 5; attempt++) {
      const user = await read(req.user.id);
      if (!user) return res.sendStatus(401);
      const { cards, revision } = snapshot(user);
      const current = cards[id];
      if (isDeepStrictEqual(current?.card ?? null, card)) return res.json({ revision, cards });
      if ((current?.version || 0) !== base) {
        return res.status(409).json({ message: 'La fiche a été modifiée sur un autre appareil.', revision, cards });
      }
      if (!current && personalId(id) && Object.keys(cards).filter(personalId).length >= limits.personal) {
        return res.status(422).json({ message: 'Ton carnet contient déjà ' + limits.personal + ' fiches personnelles.' });
      }
      const path = 'formulaBook.' + id;
      const updated = { version: revision + 1, card };
      const change = card ? { $set: { [path]: updated } } : { $unset: { [path]: 1 } };
      const result = await User.updateOne(
        { _id: user._id, formulaRevision: user.formulaRevision ?? { $exists: false } },
        { ...change, $inc: { formulaRevision: 1 } }, { timestamps: false },
      );
      if (!result.matchedCount) continue;
      if (card) cards[id] = updated;
      else delete cards[id];
      return res.json({ revision: revision + 1, cards });
    }
    res.status(503).json({ message: 'Nouvel enregistrement en cours. Réessaie dans un instant.' });
  } catch (error) {
    if (error instanceof CardError) return res.status(400).json({ message: error.message });
    next(error);
  }
});

module.exports = router;
