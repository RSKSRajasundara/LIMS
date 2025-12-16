const express = require('express');
const { generateTestReport, downloadReport } = require('../controllers/reportController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

// Generate test report PDF
router.post('/generate/:testId', authenticateToken, authorize('ADMIN', 'TECHNICIAN'), generateTestReport);

// Download report file
router.get('/download/:filename', authenticateToken, authorize('ADMIN', 'TECHNICIAN', 'PATIENT'), downloadReport);

module.exports = router;