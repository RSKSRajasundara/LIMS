const inventoryService = require('../services/inventoryService');
const inventoryDeductionService = require('../services/inventoryDeductionService');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// @desc    Create new inventory item
// @route   POST /api/v1/inventory
// @access  Admin
const createInventoryItem = asyncHandler(async (req, res) => {
  const item = await inventoryService.createInventoryItem(req.body);

  res.status(201).json({
    success: true,
    message: 'Inventory item created successfully',
    data: item
  });
});

// @desc    Get all inventory items
// @route   GET /api/v1/inventory
// @access  Admin, Technician
const getInventoryItems = asyncHandler(async (req, res) => {
  const result = await inventoryService.getInventoryItems(req.query);

  res.status(200).json({
    success: true,
    data: result
  });
});

// @desc    Get inventory item by ID
// @route   GET /api/v1/inventory/:id
// @access  Admin, Technician
const getInventoryItemById = asyncHandler(async (req, res) => {
  const item = await inventoryService.getInventoryItemById(req.params.id);

  res.status(200).json({
    success: true,
    data: item
  });
});

// @desc    Update inventory item
// @route   PUT /api/v1/inventory/:id
// @access  Admin
const updateInventoryItem = asyncHandler(async (req, res) => {
  const item = await inventoryService.updateInventoryItem(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Inventory item updated successfully',
    data: item
  });
});

// @desc    Adjust inventory quantity
// @route   POST /api/v1/inventory/:id/adjust
// @access  Admin
const adjustInventory = asyncHandler(async (req, res) => {
  const adjustmentData = {
    ...req.body,
    performedBy: req.user.id
  };

  const item = await inventoryService.adjustInventory(req.params.id, adjustmentData);

  res.status(200).json({
    success: true,
    message: 'Inventory adjusted successfully',
    data: item
  });
});

// @desc    Link inventory items to test type
// @route   POST /api/v1/inventory/link-to-test/:testTypeId
// @access  Admin
const linkInventoryToTest = asyncHandler(async (req, res) => {
  const { inventoryLinks } = req.body;

  console.log('🔗 LINK INVENTORY TO TEST - Received request:');
  console.log('   Test Type ID:', req.params.testTypeId);
  console.log('   Inventory Links:', JSON.stringify(inventoryLinks, null, 2));

  const links = await inventoryService.linkInventoryToTest(
    req.params.testTypeId,
    inventoryLinks
  );

  console.log('✅ LINK SUCCESSFUL - Created links:', links.length);

  res.status(200).json({
    success: true,
    message: 'Inventory items linked to test type successfully',
    data: links
  });
});

// @desc    Get inventory dashboard stats
// @route   GET /api/v1/inventory/dashboard/stats
// @access  Admin, Technician
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await inventoryService.getDashboardStats();

  res.status(200).json({
    success: true,
    data: stats
  });
});

// @desc    Get active alerts
// @route   GET /api/v1/inventory/alerts
// @access  Admin, Technician
const getActiveAlerts = asyncHandler(async (req, res) => {
  const alerts = await inventoryService.getActiveAlerts(req.query);

  res.status(200).json({
    success: true,
    data: alerts
  });
});

// @desc    Resolve alert
// @route   PUT /api/v1/inventory/alerts/:id/resolve
// @access  Admin
const resolveAlert = asyncHandler(async (req, res) => {
  const alert = await inventoryService.resolveAlert(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Alert resolved successfully',
    data: alert
  });
});

// @desc    Delete inventory item
// @route   DELETE /api/v1/inventory/:id
// @access  Admin
const deleteInventoryItem = asyncHandler(async (req, res) => {
  await inventoryService.deleteInventoryItem(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Inventory item deleted successfully'
  });
});

// @desc    Validate inventory availability for a test type
// @route   GET /api/v1/inventory/validate-test/:testTypeId
// @access  Admin, Technician
const validateInventoryForTest = asyncHandler(async (req, res) => {
  const validation = await inventoryDeductionService.validateInventoryBeforeTest(req.params.testTypeId);

  res.status(200).json({
    success: true,
    data: validation
  });
});

// @desc    Get test type inventory requirements
// @route   GET /api/v1/inventory/test-requirements/:testTypeId
// @access  Admin, Technician
const getTestTypeRequirements = asyncHandler(async (req, res) => {
  const requirements = await inventoryDeductionService.getTestTypeInventoryRequirements(req.params.testTypeId);

  res.status(200).json({
    success: true,
    data: requirements
  });
});

// @desc    Calculate maximum tests possible with current inventory
// @route   GET /api/v1/inventory/max-tests/:testTypeId
// @access  Admin, Technician
const calculateMaxTests = asyncHandler(async (req, res) => {
  const result = await inventoryDeductionService.calculateMaximumTests(req.params.testTypeId);

  res.status(200).json({
    success: true,
    data: result
  });
});

// @desc    Get inventory usage history for a test
// @route   GET /api/v1/inventory/usage/:patientTestId
// @access  Admin, Technician
const getTestInventoryUsage = asyncHandler(async (req, res) => {
  const usage = await inventoryDeductionService.getTestInventoryUsage(req.params.patientTestId);

  res.status(200).json({
    success: true,
    data: usage
  });
});

// @desc    Reverse inventory deduction (admin only)
// @route   POST /api/v1/inventory/reverse/:patientTestId
// @access  Admin
const reverseInventoryDeduction = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const result = await inventoryDeductionService.reverseInventoryDeduction(
    req.params.patientTestId,
    req.user.id,
    reason
  );

  res.status(200).json({
    success: true,
    message: result.message,
    data: result
  });
});

module.exports = {
  createInventoryItem,
  getInventoryItems,
  getInventoryItemById,
  updateInventoryItem,
  adjustInventory,
  linkInventoryToTest,
  getDashboardStats,
  getActiveAlerts,
  resolveAlert,
  deleteInventoryItem,
  validateInventoryForTest,
  getTestTypeRequirements,
  calculateMaxTests,
  getTestInventoryUsage,
  reverseInventoryDeduction
};
