const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const {
  createSupplierSchema,
  updateSupplierSchema
} = require('../validations/supplierValidation');

// Apply authentication to all routes
router.use(authenticateToken);

// Supplier CRUD
router.post('/', 
  authorize(['ADMIN']), 
  validateRequest(createSupplierSchema),
  supplierController.createSupplier
);

router.get('/', 
  supplierController.getSuppliers
);

router.get('/:id', 
  supplierController.getSupplierById
);

router.put('/:id', 
  authorize(['ADMIN']), 
  validateRequest(updateSupplierSchema),
  supplierController.updateSupplier
);

router.patch('/:id/toggle-status', 
  authorize(['ADMIN']), 
  supplierController.toggleSupplierStatus
);

router.delete('/:id', 
  authorize(['ADMIN']), 
  supplierController.deleteSupplier
);

module.exports = router;
