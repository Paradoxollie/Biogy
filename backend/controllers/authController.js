const { ensureDatabaseAvailable } = require('../utils/database');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { DEFAULT_USER_ROLE, normalizeUserRole } = require('../utils/roles');
const { makeAccessCode, credential } = require('../utils/accessCode');
const { invitedGroup, unavailable } = require('../utils/studyGroups');

const { pseudoCollation } = User;

const buildAuthResponse = (user) => {
  const normalizedRole = normalizeUserRole(user.role);

  return {
    _id: user._id,
    token: generateToken(user._id, normalizedRole, user.tokenVersion || 0),
    username: user.username,
    role: normalizedRole,
    mustChangePassword: Boolean(user.mustChangePassword),
  };
};

// @desc    Enregistrer un nouvel utilisateur
// @route   POST /api/auth/register
// @access  Public
const registerUser = (req, res) => createStudent(req, res);
const createStudent = async (req, res, accessCode = null) => {
  if (!ensureDatabaseAvailable(res)) return;
  const password = accessCode || req.body?.password;
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().normalize('NFC') : '';

  if (!username || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Champs manquants' });
  }

  if (username.length < 3 || username.length > 60 || !/^[\p{L}\p{N}][\p{L}\p{N} ._’'-]*$/u.test(username)) {
    return res.status(400).json({ message: 'Le pseudo doit commencer par une lettre ou un chiffre et contenir entre 3 et 60 caractères. Les espaces, points, tirets, apostrophes et traits de soulignement sont autorisés.' });
  }
  if (password.length > 128 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Le mot de passe est trop long (72 octets maximum).' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères.' });
  }

  try {
    const exists = await User.exists({ username }).collation(pseudoCollation);
    if (exists) {
      return res.status(409).json({ message: 'Ce pseudo existe déjà. Connecte-toi ou choisis un autre pseudo.' });
    }

    let studyGroup;
    if (accessCode && req.body.classCode !== undefined) {
      studyGroup = await invitedGroup(req.body.classCode);
      if (!studyGroup) return res.status(400).json({ message: unavailable });
    }
    const user = await User.create({
      username,
      password,
      studyGroup,
      usesAccessCode: Boolean(accessCode),
      role: DEFAULT_USER_ROLE,
    });

    res.set('Cache-Control', 'no-store');
    return res.status(201).json({ ...buildAuthResponse(user), ...(accessCode ? { accessCode } : {}) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Cet identifiant est déjà utilisé.' });
    console.error('Error in registerUser:', error);
    return res.status(500).json({ message: 'Erreur lors de la création du compte' });
  }
};

// Cette clé est affichée une seule fois. Comme un mot de passe, seul son
// condensat bcrypt est conservé. Le pseudo public ne suffit pas pour revenir.
const registerStudent = (req, res) => createStudent(req, res, makeAccessCode());

// @desc    Authentifier l'utilisateur & obtenir le token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  if (!ensureDatabaseAvailable(res)) return;
  const password = req.body?.password;
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().normalize('NFC') : '';

  if (!username || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Champs manquants' });
  }

  try {
    const fields = '+password +tokenVersion +usesAccessCode';
    let user = await User.findOne({ username }).select(fields);
    if (!user) {
      // Ne pas confondre deux anciens comptes qui différaient par les majuscules.
      const accounts = await User.find({ username, usesAccessCode: true }).collation(pseudoCollation).limit(2).select(fields);
      if (accounts.length === 1) user = accounts[0];
    }
    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    const isMatch = await user.matchPassword(credential(user, password));
    if (!isMatch) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    res.set('Cache-Control', 'no-store');
    return res.json(buildAuthResponse(user));
  } catch (error) {
    console.error('Error in loginUser:', error);
    return res.status(500).json({ message: 'Erreur lors de la connexion' });
  }
};

// @desc    Obtenir le profil de l'utilisateur connecte
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable dans la base de données' });
    }

    return res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: normalizeUserRole(user.role),
      createdAt: user.createdAt,
      mustChangePassword: Boolean(user.mustChangePassword),
    });
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    return res.status(500).json({ message: 'Erreur lors de la récupération du profil' });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8 || Buffer.byteLength(newPassword, 'utf8') > 72 || currentPassword === newPassword) {
    return res.status(400).json({ message: 'Choisis un nouveau mot de passe différent, de 8 caractères minimum (72 octets maximum).' });
  }
  try {
    const user = await User.findById(req.user._id).select('+password +tokenVersion +usesAccessCode');
    if (!user || !(await user.matchPassword(credential(user, currentPassword)))) return res.status(400).json({ message: 'Le mot de passe actuel est incorrect.' });
    if (credential(user, currentPassword) === credential(user, newPassword)) {
      return res.status(400).json({ message: 'Choisis un mot de passe différent de ton code actuel.' });
    }
    // Deux modifications concurrentes ne doivent pas invalider la même session.
    user.$where = { password: user.password };
    user.password = newPassword;
    user.usesAccessCode = false;
    user.mustChangePassword = false;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    res.set('Cache-Control', 'no-store');
    return res.json({ user: buildAuthResponse(user) });
  } catch (error) {
    if (error.name === 'DocumentNotFoundError') return res.status(401).json({ message: 'Accès déjà modifié. Reconnecte-toi.' });
    return res.status(500).json({ message: 'Le mot de passe n’a pas pu être modifié.' });
  }
};

module.exports = {
  registerStudent,
  changePassword,
  registerUser,
  loginUser,
  getUserProfile,
};
