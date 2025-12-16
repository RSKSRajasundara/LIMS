const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Get payment statistics
router.get('/stats', authorize('ADMIN'), paymentController.getPaymentStats);

// Get daily revenue trend
router.get('/revenue-trend', authorize('ADMIN'), paymentController.getDailyRevenueTrend);

// Get all payments (Admin can see all, Patient can see their own)
router.get('/', authorize('ADMIN', 'PATIENT'), paymentController.getAllPayments);

// Create payment
router.post('/', authorize('ADMIN'), paymentController.createPayment);

// Get payment by ID
router.get('/:id', authorize('ADMIN'), paymentController.getPaymentById);

// Update payment
router.put('/:id', authorize('ADMIN'), paymentController.updatePayment);

// Update payment status
router.put('/:id/status', authorize('ADMIN'), paymentController.updatePaymentStatus);

// Generate receipt (Allow both ADMIN and PATIENT to generate receipts)
router.post('/:id/receipt', authorize('ADMIN', 'PATIENT'), paymentController.generateReceipt);

// Send payment reminder
router.post('/:id/remind', authorize('ADMIN'), paymentController.sendReminder);

// Delete payment
router.delete('/:id', authorize('ADMIN'), paymentController.deletePayment);

module.exports = router;