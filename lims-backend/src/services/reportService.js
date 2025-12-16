const puppeteer = require('puppeteer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');
const { PrismaClient } = require('../generated/prisma');
const { CustomError } = require('../middlewares/errorMiddleware');

const prisma = new PrismaClient();

class ReportService {
  constructor() {
    this.templatePath = path.join(__dirname, '../templates/test-report.hbs');
    this.reportsDir = path.join(__dirname, '../../reports');
    this.ensureReportsDirectory();
    this.registerHelpers();
  }

  registerHelpers() {
    // Register Handlebars helpers for date formatting
    handlebars.registerHelper('formatDate', function(date) {
      if (!date) return 'N/A';
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    });

    handlebars.registerHelper('formatDateTime', function(date) {
      if (!date) return 'N/A';
      return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    });

    // Helper to determine result status based on reference range
    handlebars.registerHelper('getResultStatus', function(value, referenceRange, unit) {
      try {
        // This is a simplified status determination
        // You can implement more sophisticated logic based on your needs
        if (!value || !referenceRange) return 'unknown';
        
        // Example: Parse range like "4.5-5.5" or "Normal: 4.5-5.5"
        const rangeMatch = referenceRange.match(/(\d+\.?\d*)\s*-\s*(\d+\.?\d*)/);
        if (rangeMatch && !isNaN(value)) {
          const min = parseFloat(rangeMatch[1]);
          const max = parseFloat(rangeMatch[2]);
          const numValue = parseFloat(value);
          
          if (numValue < min || numValue > max) {
            return 'abnormal';
          }
        }
        
        return 'normal';
      } catch (error) {
        return 'unknown';
      }
    });

    // Helper to format test ID into readable segments
    handlebars.registerHelper('substring', function(str, start, end) {
      if (!str) return '';
      return str.substring(start, end).toUpperCase();
    });
  }

  async ensureReportsDirectory() {
    try {
      await fs.access(this.reportsDir);
    } catch {
      await fs.mkdir(this.reportsDir, { recursive: true });
    }
  }

  async generateTestReport(testId) {
    try {
      // Get test data with all related information
      const testData = await this.getTestDataForReport(testId);
      
      // Process test results for better display
      const processedData = this.processTestResults(testData);
      
      // Generate HTML from template
      const html = await this.generateHTML(processedData);
      
      // Generate PDF from HTML using testNumber or fallback to testId
      const fileIdentifier = testData.test.testNumber || `test-${testId.substring(0, 8)}`;
      const pdfPath = await this.generatePDF(html, fileIdentifier);
      
      // Update the PatientTest with the report URL
      await prisma.patientTest.update({
        where: { id: testId },
        data: { reportUrl: `/api/v1/reports/download/${path.basename(pdfPath)}` }
      });

      return `/api/v1/reports/download/${path.basename(pdfPath)}`;
    } catch (error) {
      throw new CustomError(`Failed to generate report: ${error.message}`, 500);
    }
  }

  // Add this missing method
async getTestDataForReport(testId) {
  try {
    const patientTest = await prisma.patientTest.findUnique({
      where: { id: testId },
      include: {
        patient: {
          select: {
            patientId: true,
            dob: true,
            gender: true,
            address: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                phoneNumber: true
              }
            }
          }
        },
        testType: {
          select: {
            name: true,
            description: true,
            fee: true,
            unit: true,
            referenceRange: true
          }
        },
        technician: {
          select: {
            staffId: true,
            designation: true,
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        },
        sample: {
          select: {
            barcode: true,
            collectionDate: true,
            status: true
          }
        }
      }
    });

    if (!patientTest) {
      throw new CustomError('Patient test not found', 404);
    }

    // Check if test is validated (required for report generation)
    if (patientTest.status !== 'VALIDATED') {
      throw new CustomError('Report can only be generated for validated tests', 400);
    }

    // Structure the data to match the template exactly
    return {
      test: {
        id: patientTest.id,
        status: patientTest.status,
        referredBy: patientTest.referredBy,
        result: patientTest.result,
        createdAt: patientTest.createdAt,
        completedAt: patientTest.completedAt
      },
      // Keep the nested structure that the template expects
      patient: {
        patientId: patientTest.patient.patientId,
        dob: patientTest.patient.dob,
        gender: patientTest.patient.gender,
        address: patientTest.patient.address,
        user: {
          firstName: patientTest.patient.user.firstName,
          lastName: patientTest.patient.user.lastName,
          email: patientTest.patient.user.email,
          phoneNumber: patientTest.patient.user.phoneNumber
        },
        // Add calculated fields
        age: this.calculateAge(patientTest.patient.dob)
      },
      testType: {
        name: patientTest.testType.name,
        description: patientTest.testType.description,
        unit: patientTest.testType.unit,
        referenceRange: patientTest.testType.referenceRange,
        fee: patientTest.testType.fee
      },
      technician: patientTest.technician ? {
        staffId: patientTest.technician.staffId,
        designation: patientTest.technician.designation,
        user: {
          firstName: patientTest.technician.user.firstName,
          lastName: patientTest.technician.user.lastName
        }
      } : null,
      sample: patientTest.sample ? {
        barcode: patientTest.sample.barcode,
        collectionDate: patientTest.sample.collectionDate,
        status: patientTest.sample.status
      } : null,
      // Additional data for template
      reportId: `RPT-${Date.now()}`,
      generatedAt: new Date(),
      laboratory: {
        name: "LIMS Medical Laboratory",
        address: "123 Medical Street, Health City",
        phone: "+94-11-1234567",
        email: "lab@lims.edu",
        license: "LAB-2024-001"
      }
    };
  } catch (error) {
    throw new CustomError(`Failed to fetch test data: ${error.message}`, 500);
  }
}

  // Helper method to calculate age
  calculateAge(dateOfBirth) {
    if (!dateOfBirth) return 'N/A';
    
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

// Add the missing processTestResults method
  processTestResults(testData) {
    if (!testData || !testData.test || !testData.test.result) {
      return testData;
    }

    const processedData = { ...testData };
    
    // Process the test result data
    if (testData.test.result && typeof testData.test.result === 'object') {
      processedData.test.processedResult = this.processTestResult(
        testData.test.result, 
        testData.testType
      );
    }

    return processedData;
  }

// Helper method to process test results
processTestResult(resultData, testType) {
  if (!resultData || typeof resultData !== 'object') {
    return resultData;
  }

  const processedResult = {};
  
  Object.keys(resultData).forEach(parameter => {
    const value = resultData[parameter];
    
    // If the value is already an object with status, keep as is
    if (typeof value === 'object' && value !== null && value.hasOwnProperty('value')) {
      processedResult[parameter] = value;
    } else {
      // Process simple values
      processedResult[parameter] = {
        value: value,
        status: this.determineResultStatus(value, testType.referenceRange),
        unit: testType.unit,
        timestamp: new Date().toISOString()
      };
    }
  });

  return processedResult;
}

// Helper method to determine result status
determineResultStatus(value, referenceRange) {
  try {
    if (!value || !referenceRange) return 'normal';
    
    // Parse numeric ranges
    const rangeMatch = referenceRange.match(/(\d+\.?\d*)\s*-\s*(\d+\.?\d*)/);
    if (rangeMatch && !isNaN(value)) {
      const min = parseFloat(rangeMatch[1]);
      const max = parseFloat(rangeMatch[2]);
      const numValue = parseFloat(value);
      
      if (numValue < min || numValue > max) {
        return 'abnormal';
      }
    }
    
    return 'normal';
  } catch (error) {
    return 'normal';
  }
}



async generateHTML(data) {
  try {
    // Add debugging
    console.log('Template data:', JSON.stringify(data, null, 2));
    
    const templateContent = await fs.readFile(this.templatePath, 'utf8');
    const template = handlebars.compile(templateContent);
    return template(data);
  } catch (error) {
    throw new Error(`Template error: ${error.message}`);
  }
}

  async generatePDF(html, fileIdentifier) {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      
      const pdfPath = path.join(this.reportsDir, `Report-${fileIdentifier}.pdf`);
      
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm'
        }
      });

      return pdfPath;
    } finally {
      await browser.close();
    }
  }

  async getReportFile(filename) {
    const filePath = path.join(this.reportsDir, filename);
    
    try {
      await fs.access(filePath);
      return filePath;
    } catch {
      throw new CustomError('Report file not found', 404);
    }
  }
}

module.exports = new ReportService();