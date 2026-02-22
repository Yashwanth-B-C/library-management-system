// ============================================================
// Authentication Routes
// ============================================================
// Routes for user authentication: register, login, profile.

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const { validateRegistration, validateLogin } = require('../middleware/validation');

// Public routes
router.post('/register', validateRegistration, authController.register);
router.post('/login', validateLogin, authController.login);

// Protected routes
router.get('/profile', verifyToken, authController.getProfile);

module.exports = router;
