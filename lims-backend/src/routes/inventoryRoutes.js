const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const {
  createInventorySchema,
  updateInventorySchema,
  adjustInventorySchema,
  linkInventoryToTestSchema
} = require('../validations/inventoryValidation');

// Apply authentication to all routes
router.use(authenticateToken);

// Dashboard stats
router.get('/dashboard/stats', 
  authorize(['ADMIN', 'TECHNICIAN']), 
  inventoryController.getDashboardStats
);

// Alerts
router.get('/alerts', 
  authorize(['ADMIN', 'TECHNICIAN']), 
  inventoryController.getActiveAlerts
);

router.put('/alerts/:id/resolve', 
  authorize(['ADMIN']), 
  inventoryController.resolveAlert
);

// Link inventory to test
router.post('/link-to-test/:testTypeId', 
  authorize('ADMIN'), 
  validateRequest(linkInventoryToTestSchema),
  inventoryController.linkInventoryToTest
);

// Inventory validation and usage tracking
router.get('/validate-test/:testTypeId', 
  authorize(['ADMIN', 'TECHNICIAN']), 
  inventoryController.validateInventoryForTest
);

router.get('/test-requirements/:testTypeId', 
  // Temporarily removed authorization for debugging
  // authorize(['ADMIN', 'TECHNICIAN']), 
  inventoryController.getTestTypeRequirements
);

router.get('/max-tests/:testTypeId', 
  authorize(['ADMIN', 'TECHNICIAN']), 
  inventoryController.calculateMaxTests
);

router.get('/usage/:patientTestId', 
  authorize(['ADMIN', 'TECHNICIAN']), 
  inventoryController.getTestInventoryUsage
);

router.post('/reverse/:patientTestId', 
  authorize(['ADMIN']), 
  inventoryController.reverseInventoryDeduction
);

// Inventory CRUD - Allow all authenticated users
router.post('/', 
  validateRequest(createInventorySchema),
  inventoryController.createInventoryItem
);

router.get('/', 
  inventoryController.getInventoryItems
);

router.get('/:id', 
  inventoryController.getInventoryItemById
);

router.put('/:id', 
  validateRequest(updateInventorySchema),
  inventoryController.updateInventoryItem
);

router.post('/:id/adjust', 
  validateRequest(adjustInventorySchema),
  inventoryController.adjustInventory
);

router.delete('/:id', 
  authorize('ADMIN'),
  inventoryController.deleteInventoryItem
);

module.exports = router;
