const express = require('express');
const router = express.Router();

// Import controllers
const {
  createTestType,
  getAllTestTypes,
  getTestTypeById,
  updateTestType,
  deleteTestType
} = require('../controllers/testTypeController');

const {
  createPatientTest,
  getPatientTests,
  getPatientTestById,
  updatePatientTest,
  updateTestStatus,
  enterTestResult,
  validateTestResult,
  getMyTests,
  deletePatientTest
} = require('../controllers/patientTestController');

// Import middleware
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');

// Import validation schemas
const {
  createTestTypeSchema,
  updateTestTypeSchema,
  createPatientTestSchema,
  updatePatientTestSchema,
  updateTestStatusSchema,
  enterResultSchema
} = require('../validations/testValidation');

// Apply authentication to all routes
router.use(authenticateToken);

// Test Type Routes
router.post('/types', 
  authorize('ADMIN'), 
  validateRequest(createTestTypeSchema), 
  createTestType
);

router.get('/types', 
  authorize('ADMIN', 'TECHNICIAN'), 
  getAllTestTypes
);

router.get('/types/:id', 
  authorize('ADMIN', 'TECHNICIAN'), 
  getTestTypeById
);

router.put('/types/:id', 
  authorize('ADMIN'), 
  validateRequest(updateTestTypeSchema), 
  updateTestType
);

router.delete('/types/:id', 
  authorize('ADMIN'), 
  deleteTestType
);

// Patient Test Routes
router.post('/patient-tests', 
  authorize('ADMIN', 'TECHNICIAN'), 
  validateRequest(createPatientTestSchema), 
  createPatientTest
);

router.get('/patient-tests', 
  authorize('ADMIN', 'TECHNICIAN', 'PATIENT'), 
  getPatientTests
);

router.get('/patient-tests/:id', 
  authorize('ADMIN', 'TECHNICIAN', 'PATIENT'), 
  getPatientTestById
);

router.put('/patient-tests/:id', 
  authorize('ADMIN', 'TECHNICIAN'), 
  validateRequest(updatePatientTestSchema), 
  updatePatientTest
);

router.put('/patient-tests/:id/status', 
  authorize('ADMIN', 'TECHNICIAN'), 
  validateRequest(updateTestStatusSchema), 
  updateTestStatus
);

router.put('/patient-tests/:id/result', 
  authorize('ADMIN', 'TECHNICIAN'), 
  validateRequest(enterResultSchema), 
  enterTestResult
);

router.put('/patient-tests/:id/validate', 
  authorize('ADMIN'), 
  validateTestResult
);

router.get('/my-tests', 
  authorize('TECHNICIAN'), 
  getMyTests
);


router.delete('/patient-tests/:id', 
  authorize('ADMIN', 'TECHNICIAN'), 
  deletePatientTest
);

module.exports = router;