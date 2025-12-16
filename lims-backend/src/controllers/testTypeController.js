const testTypeService = require('../services/testTypeService');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// @desc    Create new test type
// @route   POST /api/v1/tests/types
// @access  Admin only
const createTestType = asyncHandler(async (req, res) => {
  const testType = await testTypeService.createTestType(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Test type created successfully',
    data: testType
  });
});

// @desc    Get all test types
// @route   GET /api/v1/tests/types
// @access  Admin, Technician
const getAllTestTypes = asyncHandler(async (req, res) => {
  const result = await testTypeService.getAllTestTypes(req.query);
  
  res.status(200).json({
    success: true,
    data: result
  });
});

// @desc    Get test type by ID
// @route   GET /api/v1/tests/types/:id
// @access  Admin, Technician
const getTestTypeById = asyncHandler(async (req, res) => {
  const testType = await testTypeService.getTestTypeById(req.params.id);
  
  res.status(200).json({
    success: true,
    data: testType
  });
});

// @desc    Update test type
// @route   PUT /api/v1/tests/types/:id
// @access  Admin only
const updateTestType = asyncHandler(async (req, res) => {
  const testType = await testTypeService.updateTestType(req.params.id, req.body);
  
  res.status(200).json({
    success: true,
    message: 'Test type updated successfully',
    data: testType
  });
});

// @desc    Delete test type
// @route   DELETE /api/v1/tests/types/:id
// @access  Admin only
const deleteTestType = asyncHandler(async (req, res) => {
  await testTypeService.deleteTestType(req.params.id);
  
  res.status(200).json({
    success: true,
    message: 'Test type deleted successfully'
  });
});

module.exports = {
  createTestType,
  getAllTestTypes,
  getTestTypeById,
  updateTestType,
  deleteTestType
};