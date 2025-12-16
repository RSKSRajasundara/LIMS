const patientTestService = require('../services/patientTestService');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// @desc    Create new patient test order
// @route   POST /api/v1/tests/patient-tests
// @access  Admin, Technician
const createPatientTest = asyncHandler(async (req, res) => {
  const patientTest = await patientTestService.createPatientTest(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Patient test created successfully',
    data: patientTest
  });
});

// @desc    Get patient tests with filtering
// @route   GET /api/v1/tests/patient-tests
// @access  Admin, Technician, Patient (own tests only)
// const getPatientTests = asyncHandler(async (req, res) => {
//   // If user is patient, filter to their tests only
//   if (req.user.role === 'PATIENT') {
//     req.query.patientId = req.user.patient.id;
//   }
  
//   const result = await patientTestService.getPatientTests(req.query);
  
//   res.status(200).json({
//     success: true,
//     data: result
//   });
// });

const getPatientTests = asyncHandler(async (req, res) => {
  if (req.user.role === 'PATIENT') {
    req.query.patientId = req.user.patient.id;
  }
  const result = await patientTestService.getPatientTests(req.query, req.user); // Pass user
  res.status(200).json({
    success: true,
    data: result
  });
});

// @desc    Get patient test by ID
// @route   GET /api/v1/tests/patient-tests/:id
// @access  Admin, Technician, Patient (own test only)
const getPatientTestById = asyncHandler(async (req, res) => {
  const patientTest = await patientTestService.getPatientTestById(req.params.id);
  
  // If user is patient, ensure they can only access their own test
  if (req.user.role === 'PATIENT' && patientTest.patientId !== req.user.patient.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }
  
  res.status(200).json({
    success: true,
    data: patientTest
  });
});

// @desc    Update patient test
// @route   PUT /api/v1/tests/patient-tests/:id
// @access  Admin, Technician
const updatePatientTest = asyncHandler(async (req, res) => {
  const patientTest = await patientTestService.updatePatientTest(req.params.id, req.body);
  
  res.status(200).json({
    success: true,
    message: 'Patient test updated successfully',
    data: patientTest
  });
});

// @desc    Update test status
// @route   PUT /api/v1/tests/patient-tests/:id/status
// @access  Admin, Technician
const updateTestStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const patientTest = await patientTestService.updateTestStatus(
    req.params.id, 
    status, 
    req.user.id
  );
  
  res.status(200).json({
    success: true,
    message: 'Test status updated successfully',
    data: patientTest
  });
});

// @desc    Enter test results
// @route   PUT /api/v1/tests/patient-tests/:id/result
// @access  Technician, Admin
const enterTestResult = asyncHandler(async (req, res) => {
  const patientTest = await patientTestService.enterTestResult(
    req.params.id, 
    req.body.result, 
    req.user.id
  );
  
  res.status(200).json({
    success: true,
    message: 'Test result entered successfully',
    data: patientTest
  });
});

// @desc    Validate test results
// @route   PUT /api/v1/tests/patient-tests/:id/validate
// @access  Admin only
const validateTestResult = asyncHandler(async (req, res) => {
  const patientTest = await patientTestService.validateTestResult(
    req.params.id, 
    req.user.id
  );
  
  res.status(200).json({
    success: true,
    message: 'Test result validated successfully',
    data: patientTest
  });
});

// @desc    Get technician's assigned tests
// @route   GET /api/v1/tests/my-tests
// @access  Technician
const getMyTests = asyncHandler(async (req, res) => {
  if (req.user.role !== 'TECHNICIAN') {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }
  
  const tests = await patientTestService.getTechnicianTests(
    req.user.staff.id, 
    req.query.status
  );
  
  res.status(200).json({
    success: true,
    data: tests
  });
}); // Add this missing closing parenthesis and semicolon

// @desc    Delete patient test
// @route   DELETE /api/v1/tests/patient-tests/:id
// @access  Admin, Technician
const deletePatientTest = asyncHandler(async (req, res) => {
  const patientTest = await patientTestService.deletePatientTest(
    req.params.id, 
    req.user.id
  );
  
  res.status(200).json({
    success: true,
    message: 'Patient test deleted successfully',
    data: patientTest
  });
});

module.exports = {
  createPatientTest,
  getPatientTests,
  getPatientTestById,
  updatePatientTest,
  updateTestStatus,
  enterTestResult,
  validateTestResult,
  getMyTests,
  deletePatientTest
};