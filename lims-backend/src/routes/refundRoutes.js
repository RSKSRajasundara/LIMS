const express = require('express');
const router = express.Router();
const refundController = require('../controllers/refundController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Get all refunds (Admin only)
router.get('/', authorize('ADMIN'), refundController.getAllRefunds);

// Create refund (Patients can request, Admin can create)
router.post('/', authorize('ADMIN', 'PATIENT'), refundController.createRefund);

// Approve refund (Admin only)
router.put('/:id/approve', authorize('ADMIN'), refundController.approveRefund);

// Reject refund (Admin only)
router.put('/:id/reject', authorize('ADMIN'), refundController.rejectRefund);

module.exports = router;