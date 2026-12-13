const router = require('express').Router();

const { registerUser, registerStudent, loginUser, getUserProfile, changePassword } = require('../controllers/authController');
const { authenticateSession } = require('../middleware/authMiddleware');
const { authLimiter, authIpLimiter } = require('../middleware/rateLimitMiddleware');

router.post('/register', authIpLimiter, authLimiter, registerUser);
router.post('/join', authIpLimiter, authLimiter, registerStudent);
router.post('/login', authIpLimiter, authLimiter, loginUser);
router.post('/change-password', authenticateSession, authLimiter, changePassword);
router.get('/profile', authenticateSession, getUserProfile);

module.exports = router;
