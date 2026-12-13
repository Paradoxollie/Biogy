const router = require('express').Router();
const { createHash } = require('node:crypto');
const { protect, admin } = require('../middleware/authMiddleware');
const User = require('../models/User');
const LabSubmission = require('../models/LabSubmission');
const ClassTask = require('../models/ClassTask');
const { authIpLimiter, authLimiter } = require('../middleware/rateLimitMiddleware');
const { normalizeGroup } = require('../utils/studyGroups');
const { listInvitations, createInvitation, closeInvitation, joinClass } = require('../controllers/classInvitationController');
const { currentTasks, openInvitations, taskChoices, setTask, clearTask } = require('../controllers/classTaskController');
const { InvalidProgress, catalog, mergeProgress } = require('../learning/progress.mjs');

const submissions = (user) => LabSubmission.find(user ? { user } : {})
  .select('user activityId activityTitle lastSubmittedAt review.status version').sort({ _id: 1 }).lean();

router.use(protect);
router.use('/me/formulas', require('./formulaRoutes'));

router.get('/me', async (req, res, next) => {
  try {
    // Même si les résultats sont identiques, le groupe, le travail demandé
    // ou la correction d’un TP peuvent avoir changé entre deux passages.
    const since = typeof req.query.since === 'string' && /^\d{1,15}$/.test(req.query.since) ? Number(req.query.since) : -1;
    const read = async () => {
      if (since >= 0) {
        const filter = since ? { studyRevision: since } : { $or: [{ studyRevision: 0 }, { studyRevision: { $exists: false } }] };
        const match = await User.findOne({ _id: req.user.id, ...filter }).select('studyGroup studyRevision').lean();
        if (match) return match;
      }
      return User.findById(req.user.id).select('studyRecords studyGroup studyRevision').lean();
    };
    const [user, copies] = await Promise.all([
      read(), submissions(req.user.id),
    ]);
    if (!user) return res.sendStatus(401);
    const task = user.studyGroup && req.user.role !== 'admin'
      ? await ClassTask.findOne({ group: user.studyGroup }).select('lesson steps due part activity -_id').lean() : null;
    const revision = user.studyRevision ?? 0;
    const progress = since === revision ? { unchanged: true } : { records: user.studyRecords || {} };
    res.json({ ...progress, revision, group: user.studyGroup || '', submissions: copies, task });
  } catch (error) { next(error); }
});

router.post('/me', async (req, res, next) => {
  const events = req.body?.events;
  if (!Array.isArray(events) || !events.length || events.length > 50) {
    return res.status(400).json({ message: 'Envoie entre 1 et 50 étapes de travail.' });
  }
  const keys = [...new Set(events.map(e => e?.key))];
  if (!keys.every(key => typeof key === 'string' && Object.hasOwn(catalog, key) && !/[.$]/.test(key))) {
    return res.status(400).json({ message: 'Cette activité est inconnue. Recharge le site.' });
  }
  const base = req.body.revision;
  try {
    // Une seule écriture atomique. Si deux appareils répondent simultanément,
    // relire les données récentes au lieu de perdre le travail de l’autre.
    for (let retry = 0; retry < 5; retry += 1) {
      // Si cet appareil a déjà la bonne version, seuls les chapitres touchés
      // sont relus. Sinon on renvoie un état complet, y compris au client ancien.
      const partial = retry === 0 && Number.isSafeInteger(base) && base > 0
        ? await User.findOne({ _id: req.user.id, studyRevision: base })
          .select(['studyRevision', ...keys.map(key => 'studyRecords.' + key)]).lean()
        : null;
      const user = partial || await User.findById(req.user.id).select('studyRecords studyRevision').lean();
      if (!user) return res.sendStatus(401);
      const records = mergeProgress(user.studyRecords, events);
      const changes = Object.fromEntries(keys.filter(key => records[key]).map(key => ['studyRecords.' + key, records[key]]));
      const result = await User.updateOne(
        { _id: user._id, studyRevision: user.studyRevision ?? { $exists: false } },
        { $set: changes, $inc: { studyRevision: 1 } },
        { timestamps: false },
      );
      if (result.matchedCount) {
        const revision = (user.studyRevision ?? 0) + 1;
        if (partial) return res.json({ revision, updates: Object.fromEntries(keys.map(key => [key, records[key] ?? null])) });
        return res.json({ revision, records });
      }
    }
    return res.status(409).json({ message: 'Un autre appareil synchronise ce compte. Réessaie dans un instant.' });
  } catch (error) {
    if (error instanceof InvalidProgress) return res.status(400).json({ message: error.message });
    next(error);
  }
});

router.post('/join-class', authIpLimiter, authLimiter, joinClass);
router.use(admin);
router.get('/invitations', listInvitations);
router.post('/invitations', createInvitation);
router.delete('/invitations/:id', closeInvitation);

// Une classe ouverte en séance ne relit pas tous les historiques tant que
// ni les comptes, ni leurs résultats, ni la liste des TP n'ont changé.
const classroom = (full, ids) => User.find({ role: { $ne: 'admin' }, ...(ids ? { _id: { $in: ids } } : {}) })
  .select('username studyGroup studyRevision' + (full ? ' studyRecords' : ''))
  .sort({ username: 1, _id: 1 }).lean();
function classVersion(students, copies, tasks, openGroups) {
  const identities = students.map(s => [s._id, s.username, s.studyGroup, s.studyRevision]);
  return createHash('sha256').update(JSON.stringify([identities, copies, tasks, openGroups])).digest('base64url');
}

// Pour l’actualisation, la liste des révisions détenues par l’écran reste dans
// le corps de la requête. Seules les données des élèves ayant avancé reviennent.
async function getClass(req, res, next) {
  try {
    const since = typeof req.query.since === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(req.query.since) ? req.query.since : '';
    const revisions = req.method === 'POST' ? req.body?.revisions : null;
    if (req.method === 'POST' && (!since || !revisions || Array.isArray(revisions) ||
      typeof revisions !== 'object' || Object.keys(revisions).length > 2000 ||
      !Object.entries(revisions).every(([id, n]) => /^[a-f0-9]{24}$/.test(id) && Number.isSafeInteger(n) && n >= 0))) {
      return res.status(400).json({ message: 'Actualise la liste complète de la classe.' });
    }
    const [snapshot, copies, tasks, activeInvites] = await Promise.all([
      classroom(!since), submissions(),
      currentTasks(), openInvitations(),
    ]);
    const openGroups = activeInvites.map(t => t.group);
    if (since && since === classVersion(snapshot, copies, tasks, openGroups)) return res.json({ unchanged: true, version: since });
    let students = snapshot;
    if (revisions) {
      const changed = snapshot.filter(s => revisions[String(s._id)] !== (s.studyRevision ?? 0)).map(s => s._id);
      const fresh = changed.length ? await classroom(true, changed) : [];
      const byId = new Map(fresh.map(student => [String(student._id), student]));
      students = snapshot.map(s => revisions[String(s._id)] === (s.studyRevision ?? 0)
        ? { ...s, retained: true } : byId.get(String(s._id))).filter(Boolean);
    } else if (since) students = await classroom(true);
    const version = classVersion(students, copies, tasks, openGroups);
    const byStudent = new Map();
    for (const { user, ...copy } of copies) {
      const key = String(user);
      if (!byStudent.has(key)) byStudent.set(key, []);
      byStudent.get(key).push(copy);
    }
    res.json({ version, tasks, openGroups, students: students.map(({ _id, username, studyRecords, studyGroup, studyRevision, retained }) => {
      const info = { _id, username, group: studyGroup || '', revision: studyRevision ?? 0,
        submissions: byStudent.get(String(_id)) || [] };
      if (retained) return { ...info, retained: true };
      // L’enseignante voit les bilans et le nombre de réponses, jamais le brouillon en cours.
      const records = studyRecords || {};
      for (const entry of Object.values(records)) {
        // Défi du jour : ne partager que les dates, les scores et le nombre de réponses.
        if (entry.result) delete entry.result;
        if (entry.pending) entry.pending = { count: entry.pending.count };
        if (entry.stages) {
          entry.written = Object.values(entry.stages).filter(stage => stage.written).length;
          delete entry.stages;
        }
        if (entry.history) entry.history = entry.history.map(({ score, at }) => ({ score, at }));
      }
      return { ...info, records };
    }) });
  } catch (error) { next(error); }
}
router.get('/class', getClass);
router.post('/class', getClass);

async function saveGroup(req, res, next) {
  const ids = req.params.id ? [req.params.id] : req.body?.studentIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 200 ||
      !ids.every(id => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id)) ||
      new Set(ids.map(id => id.toLowerCase())).size !== ids.length) {
    return res.status(400).json({ message: 'Sélectionne de 1 à 200 élèves différents.' });
  }
  const group = normalizeGroup(req.body?.group);
  if (group === null) {
    return res.status(400).json({ message: 'Choisis un nom de groupe simple, de 40 caractères maximum.' });
  }
  const filter = { _id: { $in: ids }, role: { $ne: 'admin' } };
  try {
    if (await User.countDocuments(filter) !== ids.length) {
      return res.status(404).json({ message: 'Un compte élève est introuvable. Actualise la classe pour réessayer.' });
    }
    const result = await User.updateMany(filter, { $set: { studyGroup: group } });
    if (result.matchedCount !== ids.length) {
      return res.status(409).json({ message: 'La classe a changé pendant la modification. Actualise la liste pour vérifier les groupes.' });
    }
    res.json({ group, count: result.matchedCount });
  } catch (error) { next(error); }
}

router.put('/class', saveGroup);
router.put('/class/:id', saveGroup);
router.get('/task', taskChoices);
router.put('/task', setTask);
router.delete('/task/:version', clearTask);

module.exports = router;
