const { randomUUID } = require('node:crypto');
const ClassTask = require('../models/ClassTask');
const ClassInvitation = require('../models/ClassInvitation');
const User = require('../models/User');
const { catalog } = require('../learning/progress.mjs');
const { writingStepsFor } = require('../learning/writingTask.mjs');

const conflict = 'Cette consigne a déjà changé. Actualise le suivi pour retrouver la version en cours.';

function validDay(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value + 'T12:00:00Z');
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

const currentTasks = () => ClassTask.find({}).select('group lesson steps due part activity version -_id').sort({ group: 1 }).lean();
const openInvitations = () => ClassInvitation.find({ expiresAt: { $gt: new Date() } }).select('group -_id').sort({ group: 1 }).lean();

// Depuis un cours projeté, l’enseignante choisit un groupe sans jamais
// charger les pseudos, les résultats ni les codes d’inscription.
async function taskChoices(req, res, next) {
  try {
    const [counts, invitations, tasks] = await Promise.all([
      User.aggregate([
        { $match: { role: { $ne: 'admin' }, studyGroup: { $type: 'string', $ne: '' } } },
        { $group: { _id: '$studyGroup', count: { $sum: 1 } } },
      ]),
      openInvitations(), currentTasks(),
    ]);
    const groups = new Map(invitations.map(({ group }) => [group, 0]));
    for (const { _id, count } of counts) groups.set(_id, count);
    res.json({
      groups: Array.from(groups, ([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, 'fr')),
      tasks: tasks.filter(task => groups.has(task.group)),
    });
  } catch (error) { next(error); }
}

async function setTask(req, res, next) {
  const { group, lesson, steps, due = '', version = '', part, activity } = req.body || {};
  if (typeof group !== 'string' || !group.trim() || group.length > 40 || typeof version !== 'string') {
    return res.status(400).json({ message: 'Choisis un groupe existant.' });
  }
  const writing = writingStepsFor(lesson);
  const order = writing || ClassTask.stepOrder;
  if (!writing && (typeof lesson !== 'string' || !Object.hasOwn(catalog, 'course:' + lesson))) {
    return res.status(400).json({ message: 'Choisis un chapitre ou un dossier de synthèse du catalogue.' });
  }
  if (!Array.isArray(steps) || steps.length === 0 || steps.length > order.length ||
      new Set(steps).size !== steps.length || (steps.includes('retry') && !steps.includes('quiz')) ||
      !steps.every(step => order.includes(step) && (writing || step === 'retry' || Object.hasOwn(catalog, step + ':' + lesson)))) {
    return res.status(400).json({ message: writing ? 'Choisis les étapes de ce dossier.' :
      'Choisis les étapes du travail. La reprise des erreurs demande aussi le quiz.' });
  }
  if (!validDay(due)) return res.status(400).json({ message: 'La date demandée est invalide.' });
  if (part !== undefined && (!steps.includes('course') || !Number.isInteger(part) ||
      part < 1 || part > catalog['course:' + lesson].total)) {
    return res.status(400).json({ message: 'Vérifie la partie du cours à lire.' });
  }
  if (activity !== undefined && (!steps.includes('guide') || !Number.isInteger(activity) ||
      activity < 1 || activity > catalog['guide:' + lesson].sizes.length)) {
    return res.status(400).json({ message: 'Vérifie le numéro de l’activité guidée.' });
  }
  try {
    if (!await User.exists({ studyGroup: group, role: { $ne: 'admin' } }) &&
        !await ClassInvitation.exists({ group, expiresAt: { $gt: new Date() } })) {
      return res.status(404).json({ message: 'Ce groupe ne contient aucun élève. Actualise la classe.' });
    }
    const task = { group, lesson, steps: order.filter(step => steps.includes(step)), due, version: randomUUID() };
    if (part) task.part = part;
    if (activity) task.activity = activity;
    if (version) {
      const clear = {};
      if (!part) clear.part = 1;
      if (!activity) clear.activity = 1;
      const result = await ClassTask.updateOne({ group, version }, { $set: task, $unset: clear }, { runValidators: true });
      if (!result.matchedCount) return res.status(409).json({ message: conflict });
    } else await ClassTask.create(task);
    res.status(version ? 200 : 201).json({ task });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: conflict });
    next(error);
  }
}

async function clearTask(req, res, next) {
  try {
    const { deletedCount } = await ClassTask.deleteOne({ version: req.params.version });
    if (!deletedCount) return res.status(409).json({ message: conflict });
    res.json({ removed: true });
  } catch (error) { next(error); }
}

module.exports = { currentTasks, openInvitations, taskChoices, setTask, clearTask };
