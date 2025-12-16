const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize, adminOnly, technicianOrAdmin, allRoles } = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const { registerSchema } = require('../validations/authValidation');
const { updateUserSchema } = require('../validations/userValidation');

// Public routes
router.post('/register', validateRequest(registerSchema), userController.registerPatient);

// Protected routes - require authentication
router.use(authenticateToken);

// Self-management routes (all authenticated users)
router.get('/me', allRoles, userController.getLoggedInUser);
router.put('/me', allRoles, userController.updateMyProfile);

// Admin-only / Technician&Admin routes
router.get('/all', adminOnly, userController.getAllUsers); // Keep this first
router.get('/staff', adminOnly, userController.getAllStaff); // Keep this second
router.get('/patients', technicianOrAdmin, userController.getAllPatients); // Add this line
router.post('/staff', adminOnly, userController.createStaff);
router.get('/staff/:id', adminOnly, userController.getStaffById);
router.get('/:id', adminOnly, userController.getUserById); // Add this after the specific routes
router.put('/:id', adminOnly, validateRequest(updateUserSchema), userController.updateUser);
router.put('/:id/status', adminOnly, userController.toggleUserStatus);
router.delete('/:id', adminOnly, userController.deleteUser);

module.exports = router;