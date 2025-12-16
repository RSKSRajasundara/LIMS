const reportService = require('../services/reportService');
const { asyncHandler } = require('../middlewares/errorMiddleware');
const path = require('path');

// @desc    Generate test report PDF
// @route   POST /api/v1/reports/generate/:testId
// @access  Admin, Technician
const generateTestReport = asyncHandler(async (req, res) => {
  const reportUrl = await reportService.generateTestReport(req.params.testId);
  
  res.status(200).json({
    success: true,
    message: 'Report generated successfully',
    data: { reportUrl }
  });
});

// @desc    Download report file
// @route   GET /api/v1/reports/download/:filename
// @access  Admin, Technician, Patient (own reports only)
const downloadReport = asyncHandler(async (req, res) => {
  const { filename } = req.params;
  const filePath = await reportService.getReportFile(filename);
  
  // Set appropriate headers for PDF download
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  
  // Send the file
  res.sendFile(path.resolve(filePath));
});

module.exports = {
  generateTestReport,
  downloadReport
};