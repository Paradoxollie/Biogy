const { ensureDatabaseAvailable } = require('../utils/database');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { isAdminRole } = require('../utils/roles');

require('dotenv').config();

const extractBearerToken = (req) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    return req.headers.authorization.split(' ')[1];
  }

  return null;
};

const findUserFromRequest = async (req) => {
  const token = extractBearerToken(req);

  if (!token) {
    return null;
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select('+tokenVersion -password');
  if (user && (decoded.version || 0) !== (user.tokenVersion || 0)) return null;
  return user;
};

// Les deux seules routes accessibles par un code temporaire sont la reprise
// de session et le choix d'un mot de passe. Les autres utilisent protect.
const authenticateSession = async (req, res, next) => {
  if (!ensureDatabaseAvailable(res)) return;
  try {
    const user = await findUserFromRequest(req);

    if (!user) {
      return res.status(401).json({
        message: 'Ta session a expiré. Reconnecte-toi.',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      message: 'La session n’est plus valide. Reconnecte-toi.',
    });
  }
};

const protect = (req, res, next) => authenticateSession(req, res, () => {
  if (req.user.mustChangePassword) {
    return res.status(403).json({ message: 'Choisis d’abord ton nouveau mot de passe.' });
  }
  return next();
});

const optionalAuth = async (req, res, next) => {
  try {
    const user = await findUserFromRequest(req);

    if (user && !user.mustChangePassword) {
      req.user = user;
    }
  } catch (error) {
    console.warn('Optional auth skipped due to invalid token:', error.message);
  }

  return next();
};

const admin = (req, res, next) => {
  if (req.user && isAdminRole(req.user.role)) {
    return next();
  }

  return res.status(403).json({
    message: 'Acces refuse. Role administrateur requis.',
  });
};

module.exports = {
  authenticateSession,
  protect,
  optionalAuth,
  admin,
};
