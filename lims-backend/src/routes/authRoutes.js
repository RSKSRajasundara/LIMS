const express = require('express');
const router = express.Router();

// Import controllers
const {
  register,
  login,
  logout,
  getProfile,
  changePassword
} = require('../controllers/authController');

// Import middleware
const { authenticateToken } = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');

// Import validation schemas
const {
  registerSchema,
  loginSchema,
  changePasswordSchema
} = require('../validations/authValidation');

// Public routes
router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);

// Protected routes
router.use(authenticateToken); // All routes below require authentication

router.post('/logout', logout);
router.get('/me', getProfile);
router.put('/change-password', validateRequest(changePasswordSchema), changePassword);

module.exports = router;