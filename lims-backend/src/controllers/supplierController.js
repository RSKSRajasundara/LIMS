const supplierService = require('../services/supplierService');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// @desc    Create new supplier
// @route   POST /api/v1/suppliers
// @access  Admin
const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await supplierService.createSupplier(req.body);

  res.status(201).json({
    success: true,
    message: 'Supplier created successfully',
    data: supplier
  });
});

// @desc    Get all suppliers
// @route   GET /api/v1/suppliers
// @access  Admin, Technician
const getSuppliers = asyncHandler(async (req, res) => {
  const result = await supplierService.getSuppliers(req.query);

  res.status(200).json({
    success: true,
    data: result
  });
});

// @desc    Get supplier by ID
// @route   GET /api/v1/suppliers/:id
// @access  Admin, Technician
const getSupplierById = asyncHandler(async (req, res) => {
  const supplier = await supplierService.getSupplierById(req.params.id);

  res.status(200).json({
    success: true,
    data: supplier
  });
});

// @desc    Update supplier
// @route   PUT /api/v1/suppliers/:id
// @access  Admin
const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await supplierService.updateSupplier(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Supplier updated successfully',
    data: supplier
  });
});

// @desc    Toggle supplier active status
// @route   PATCH /api/v1/suppliers/:id/toggle-status
// @access  Admin
const toggleSupplierStatus = asyncHandler(async (req, res) => {
  const supplier = await supplierService.toggleSupplierStatus(req.params.id);

  res.status(200).json({
    success: true,
    message: `Supplier ${supplier.isActive ? 'activated' : 'deactivated'} successfully`,
    data: supplier
  });
});

// @desc    Delete supplier
// @route   DELETE /api/v1/suppliers/:id
// @access  Admin
const deleteSupplier = asyncHandler(async (req, res) => {
  await supplierService.deleteSupplier(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Supplier deleted successfully'
  });
});

module.exports = {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  toggleSupplierStatus,
  deleteSupplier
};
