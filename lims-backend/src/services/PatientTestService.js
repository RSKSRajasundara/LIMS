const { PrismaClient } = require('../generated/prisma');
const { CustomError } = require('../middlewares/errorMiddleware');
const testTypeService = require('./testTypeService');
const reportService = require('./reportService'); 
const inventoryService = require('./inventoryService'); 

const prisma = new PrismaClient();

class PatientTestService {
  // Generate unique test number
  async generateTestNumber() {
    // Find the latest test number
    const latestTest = await prisma.patientTest.findFirst({
      where: {
        testNumber: {
          startsWith: 'TID-'
        }
      },
      orderBy: {
        testNumber: 'desc'
      }
    });

    let sequence = 1;
    if (latestTest && latestTest.testNumber) {
      const lastSequence = parseInt(latestTest.testNumber.split('-')[1]);
      sequence = lastSequence + 1;
    }

    return `TID-${String(sequence).padStart(5, '0')}`;
  }

  // Create new patient test order
  async createPatientTest(testData) {
    const { patientId, testTypeId, technicianId, referredBy } = testData;

    // Validate patient exists
    const patient = await prisma.patient.findUnique({
      where: { id: patientId }
    });
    if (!patient) {
      throw new CustomError('Patient not found', 404);
    }

    // Validate test type exists and get fee
    const testType = await testTypeService.getTestTypeById(testTypeId);

    // Validate technician if provided
    if (technicianId) {
      const technician = await prisma.staff.findUnique({
        where: { id: technicianId }
      });
      if (!technician) {
        throw new CustomError('Technician not found', 404);
      }
    }

    // Generate test number
    const testNumber = await this.generateTestNumber();

    // Create test and payment in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the patient test
      const newTest = await tx.patientTest.create({
        data: {
          testNumber,
          patientId,
          testTypeId,
          technicianId,
          referredBy,
          status: 'PENDING'
        },
        include: {
          patient: {
            select: { patientId: true, user: { select: { firstName: true, lastName: true } } }
          },
          testType: { select: { name: true, fee: true, unit: true, referenceRange: true } },
          technician: {
            select: { staffId: true, user: { select: { firstName: true, lastName: true } } }
          }
        }
      });

      // Automatically create a COMPLETED payment for this test (patients pay upfront)
      console.log(`💰 Creating payment for test ${newTest.id}, amount: ${testType.fee}`);
      const payment = await tx.payment.create({
        data: {
          patientId,
          patientTestId: newTest.id,
          amount: testType.fee, // Use the test type fee
          status: 'COMPLETED',
          paymentMethod: 'CASH', // Default payment method
          notes: `Payment for ${testType.name} test`
        }
      });
      console.log(`✅ Payment created successfully: ${payment.id}`);

      return { ...newTest, payment };
    });

    return result;
  }

  // Get patient test by ID
  async getPatientTestById(testId) {
    const patientTest = await prisma.patientTest.findUnique({
      where: { id: testId },
      include: {
        patient: {
          select: { 
            patientId: true, 
            user: { select: { firstName: true, lastName: true, email: true } }
          }
        },
        testType: { 
          select: { 
            name: true, 
            fee: true, 
            unit: true, 
            referenceRange: true, 
            description: true 
          } 
        },
        technician: {
          select: { 
            staffId: true, 
            user: { select: { firstName: true, lastName: true } }
          }
        },
        sample: { select: { barcode: true, status: true, collectionDate: true } }
      }
    });

    if (!patientTest) {
      throw new CustomError('Patient test not found', 404);
    }

    return patientTest;
  }

// Update patient test
async updatePatientTest(testId, updateData) {
  const existingTest = await this.getPatientTestById(testId);
  
  const { 
    patientId, 
    testTypeId, 
    technicianId, 
    referredBy, 
    status, 
    result,
    reportUrl,
    completedAt 
  } = updateData;

  // Validate references if they're being updated
  if (patientId && patientId !== existingTest.patientId) {
    const patient = await prisma.patient.findUnique({
      where: { id: patientId }
    });
    if (!patient) {
      throw new CustomError('Patient not found', 404);
    }
  }

  if (testTypeId && testTypeId !== existingTest.testTypeId) {
    await testTypeService.getTestTypeById(testTypeId);
  }

  if (technicianId && technicianId !== existingTest.technicianId) {
    const technician = await prisma.staff.findUnique({
      where: { id: technicianId }
    });
    if (!technician) {
      throw new CustomError('Technician not found', 404);
    }
  }

  // Validate status if provided
  if (status) {
    const validStatuses = ['PENDING', 'PROCESSING', 'COMPLETED', 'VALIDATED'];
    if (!validStatuses.includes(status)) {
      throw new CustomError('Invalid test status', 400);
    }
  }

  // Prepare update data - only include fields that are provided
  const updateFields = {};
  
  if (patientId !== undefined) updateFields.patientId = patientId;
  if (testTypeId !== undefined) updateFields.testTypeId = testTypeId;
  if (technicianId !== undefined) updateFields.technicianId = technicianId;
  if (referredBy !== undefined) updateFields.referredBy = referredBy;
  if (status !== undefined) updateFields.status = status;
  if (reportUrl !== undefined) updateFields.reportUrl = reportUrl;
  
  // Handle result field - can be JSON object or null
  if (result !== undefined) {
    if (result === null) {
      updateFields.result = null;
    } else {
      // Validate that result can be stored as JSON
      try {
        JSON.stringify(result);
        updateFields.result = result;
      } catch (error) {
        throw new CustomError('Invalid result format - must be valid JSON structure', 400);
      }
    }
  }
  
  // Handle completedAt field
  if (completedAt !== undefined) {
    if (completedAt === null) {
      updateFields.completedAt = null;
    } else {
      // Validate date format
      const date = new Date(completedAt);
      if (isNaN(date.getTime())) {
        throw new CustomError('Invalid completedAt date format', 400);
      }
      updateFields.completedAt = date;
    }
  }

  // Auto-set completedAt when status changes to COMPLETED (if not explicitly provided)
  if (status === 'COMPLETED' && completedAt === undefined && !existingTest.completedAt) {
    updateFields.completedAt = new Date();
  }

  // Clear completedAt if status changes away from COMPLETED/VALIDATED (if not explicitly provided)
  if (status && ['PENDING', 'PROCESSING'].includes(status) && completedAt === undefined) {
    updateFields.completedAt = null;
  }

  return await prisma.patientTest.update({
    where: { id: testId },
    data: updateFields,
    include: {
      patient: {
        select: { 
          patientId: true, 
          user: { select: { firstName: true, lastName: true, email: true } }
        }
      },
      testType: { 
        select: { 
          name: true, 
          fee: true, 
          unit: true, 
          referenceRange: true,
          description: true 
        } 
      },
      technician: {
        select: { 
          staffId: true, 
          user: { select: { firstName: true, lastName: true } }
        }
      }
    }
  });
}


  // Get patient tests with filtering and pagination
  // async getPatientTests(params = {}) {
  //   const { 
  //     page = 1, 
  //     limit = 10, 
  //     status, 
  //     patientId, 
  //     technicianId, 
  //     testTypeId,
  //     referredBy,
  //     dateFrom,
  //     dateTo 
  //   } = params;
    
  //   const skip = (page - 1) * limit;
    
  //   const where = {};
  //   if (status) where.status = status;
  //   if (patientId) where.patientId = patientId;
  //   if (technicianId) where.technicianId = technicianId;
  //   if (testTypeId) where.testTypeId = testTypeId;
  //   if (referredBy) where.referredBy = { contains: referredBy, mode: 'insensitive' };
    
  //   if (dateFrom || dateTo) {
  //     where.createdAt = {};
  //     if (dateFrom) where.createdAt.gte = new Date(dateFrom);
  //     if (dateTo) where.createdAt.lte = new Date(dateTo);
  //   }

  //   const [patientTests, total] = await Promise.all([
  //     prisma.patientTest.findMany({
  //       where,
  //       skip,
  //       take: Number(limit),
  //       orderBy: { createdAt: 'desc' },
  //       include: {
  //         patient: {
  //           select: { 
  //             patientId: true, 
  //             user: { select: { firstName: true, lastName: true, email: true } }
  //           }
  //         },
  //         testType: { select: { name: true, fee: true, unit: true, referenceRange: true } },
  //         technician: {
  //           select: { 
  //             staffId: true, 
  //             user: { select: { firstName: true, lastName: true } }
  //           }
  //         },
  //         sample: { select: { barcode: true, status: true } }
  //       }
  //     }),
  //     prisma.patientTest.count({ where })
  //   ]);

  //   return {
  //     patientTests,
  //     pagination: {
  //       total,
  //       page: Number(page),
  //       limit: Number(limit),
  //       pages: Math.ceil(total / limit)
  //     }
  //   };
  // }

  async getPatientTests(params = {}, user = null) {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      patientId, 
      technicianId, 
      testTypeId,
      referredBy,
      dateFrom,
      dateTo 
    } = params;
    
    const skip = (page - 1) * limit;
    const where = {};

    // Enforce patientId for patients
    if (user && user.role === 'PATIENT') {
      where.patientId = user.patient.id;
    } else {
      if (patientId) where.patientId = patientId;
    }

    if (status) where.status = status;
    if (technicianId) where.technicianId = technicianId;
    if (testTypeId) where.testTypeId = testTypeId;
    if (referredBy) where.referredBy = { contains: referredBy, mode: 'insensitive' };
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const [patientTests, total] = await Promise.all([
      prisma.patientTest.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          patient: {
            select: { 
              patientId: true, 
              user: { select: { firstName: true, lastName: true, email: true } }
            }
          },
          testType: { select: { name: true, fee: true, unit: true, referenceRange: true } },
          technician: {
            select: { 
              staffId: true, 
              user: { select: { firstName: true, lastName: true } }
            }
          },
          sample: { select: { barcode: true, status: true } },
          payment: true
        }
      }),
      prisma.patientTest.count({ where })
    ]);

    return {
      patientTests,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    };
  }

    // Update test status
  async updateTestStatus(testId, newStatus, userId) {
    const validStatuses = ['PENDING', 'PROCESSING', 'COMPLETED', 'VALIDATED'];
    if (!validStatuses.includes(newStatus)) {
      throw new CustomError('Invalid test status', 400);
    }

    const patientTest = await prisma.patientTest.findUnique({
      where: { id: testId },
      include: { testType: true }
    });

    if (!patientTest) {
      throw new CustomError('Patient test not found', 404);
    }

    // Status progression validation - Allow free status changes
    // Removed restrictive status progression validation to allow any status transition

    const updateData = { status: newStatus };
    
    // Set completion timestamp when completed
    if (newStatus === 'COMPLETED') {
      updateData.completedAt = new Date();
    }

    // Auto-consume inventory when test moves to PROCESSING
    if (newStatus === 'PROCESSING' && patientTest.status !== 'PROCESSING') {
      try {
        await inventoryService.consumeInventoryForTest(testId, userId);
        console.log(`✅ Inventory consumed for test ${testId}`);
      } catch (error) {
        // If inventory consumption fails, don't update status
        console.error(`❌ Inventory consumption failed for test ${testId}:`, error.message);
        throw new CustomError(
          `Cannot process test: ${error.message}`,
          400
        );
      }
    }

    // Log status change in audit log
    await this._logStatusChange(testId, patientTest.status, newStatus, userId);

    return await prisma.patientTest.update({
      where: { id: testId },
      data: updateData,
      include: {
        patient: { select: { patientId: true, user: { select: { firstName: true, lastName: true } } } },
        testType: { select: { name: true } }
      }
    });
  }

  // Enter test results (Technician only)
  async enterTestResult(testId, resultData, userId) {
    const patientTest = await prisma.patientTest.findUnique({
      where: { id: testId },
      include: { testType: true }
    });

    if (!patientTest) {
      throw new CustomError('Patient test not found', 404);
    }

      // if (patientTest.status !== 'PROCESSING') {
      //   throw new CustomError('Can only enter results for tests in PROCESSING status', 400);
      // }

    // Format Validation
    if (patientTest.testType.resultFormat === 'JSON') {
        // If the format is JSON, you might want to validate that the result is valid JSON structure
        try {
        JSON.stringify(resultData); // This validates that result can be stringified to JSON
        } catch (error) {
        throw new CustomError('Invalid result format - must be valid JSON structure', 400);
        }
    }

    // Validate inventory availability before completing the test
    const inventoryDeductionService = require('./inventoryDeductionService');
    const inventoryValidation = await inventoryDeductionService.validateInventoryBeforeTest(patientTest.testTypeId);
    
    if (!inventoryValidation.sufficient) {
      throw new CustomError(
        `Cannot complete test - ${inventoryValidation.message}: ${inventoryValidation.insufficientItems.map(i => `${i.itemName} (need ${i.required}${i.unit}, have ${i.available}${i.unit})`).join(', ')}`,
        400
      );
    }

    // Update result and status
    const updatedTest = await prisma.patientTest.update({
      where: { id: testId },
      data: {
        result: resultData,
        status: 'COMPLETED',
        completedAt: new Date()
      },
      include: {
        patient: { select: { patientId: true, user: { select: { firstName: true, lastName: true } } } },
        testType: { select: { name: true } }
      }
    });

    // Automatically deduct inventory for the test
    try {
      const deductionResult = await inventoryDeductionService.deductInventoryForTest(
        patientTest.testTypeId,
        testId,
        userId
      );
      console.log('✅ Inventory deducted successfully:', deductionResult.message);
      console.log('   Deducted items:', deductionResult.deductedItems);
    } catch (deductionError) {
      // Log detailed error information
      console.error('❌ Inventory deduction failed:', deductionError.message);
      console.error('   Test ID:', testId);
      console.error('   Test Type ID:', patientTest.testTypeId);
      console.error('   Full error:', deductionError);
      
      // Don't fail the test completion, but log prominently for admin attention
      // Consider creating a notification or alert here
    }

    // Log result entry
    await this._logStatusChange(testId, 'PROCESSING', 'COMPLETED', userId);

    return updatedTest;
  }

// Validate test results (Admin/Senior Technician only)
async validateTestResult(testId, userId) {
  const patientTest = await prisma.patientTest.findUnique({
    where: { id: testId }
  });

  if (!patientTest) {
    throw new CustomError('Patient test not found', 404);
  }

  if (patientTest.status !== 'COMPLETED') {
    throw new CustomError('Can only validate completed tests', 400);
  }

  if (!patientTest.result) {
    throw new CustomError('Cannot validate test without results', 400);
  }

  // First update the status to VALIDATED
  const validatedTest = await prisma.patientTest.update({
    where: { id: testId },
    data: {
      status: 'VALIDATED'
    },
    include: {
      patient: { select: { patientId: true, user: { select: { firstName: true, lastName: true } } } },
      testType: { select: { name: true } }
    }
  });

  // Then generate report URL (now that status is VALIDATED)
  try {
    const reportUrl = await this._generateTestReport(testId);
    
    // Update with the report URL
    await prisma.patientTest.update({
      where: { id: testId },
      data: { reportUrl }
    });
    
    validatedTest.reportUrl = reportUrl;
  } catch (error) {
    // If report generation fails, log the error but don't fail validation
    console.error('Report generation failed:', error);
    // Optionally, you could set reportUrl to null or a placeholder
  }

  // Log validation
  await this._logStatusChange(testId, 'COMPLETED', 'VALIDATED', userId);

  return validatedTest;
}
  // Get tests by technician (for workload management)
  async getTechnicianTests(technicianId, status = null) {
    const where = { technicianId };
    if (status) where.status = status;

    return await prisma.patientTest.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        patient: { select: { patientId: true, user: { select: { firstName: true, lastName: true } } } },
        testType: { select: { name: true, fee: true } },
        sample: { select: { barcode: true, status: true } }
      }
    });
  }

  // Private helper methods
  async _validateResultFormat(result, expectedFormat) {
    // Implement result format validation logic based on your schema
    // This is a simplified example
    if (typeof expectedFormat === 'object' && expectedFormat.type) {
      switch (expectedFormat.type) {
        case 'number':
          if (typeof result.value !== 'number') {
            throw new Error('Expected numeric result');
          }
          if (expectedFormat.min && result.value < expectedFormat.min) {
            throw new Error(`Result below minimum value: ${expectedFormat.min}`);
          }
          if (expectedFormat.max && result.value > expectedFormat.max) {
            throw new Error(`Result above maximum value: ${expectedFormat.max}`);
          }
          break;
        case 'string':
          if (typeof result.value !== 'string') {
            throw new Error('Expected string result');
          }
          break;
        default:
          // Allow any format for now
          break;
      }
    }
  }

  async _logStatusChange(testId, fromStatus, toStatus, userId) {
    await prisma.auditLog.create({
      data: {
        userId,
        action: `Test status changed from ${fromStatus} to ${toStatus}`,
        entityType: 'PatientTest',
        entityId: testId,
        ipAddress: '0.0.0.0' // Should be passed from request
      }
    });
  }

  async _generateTestReport(testId) {
    // Use the new report service to generate PDF
    return await reportService.generateTestReport(testId);
  }

  // Delete patient test
  async deletePatientTest(testId, userId) {
    const patientTest = await prisma.patientTest.findUnique({
      where: { id: testId },
      include: {
        patient: { select: { patientId: true, user: { select: { firstName: true, lastName: true } } } },
        testType: { select: { name: true } }
      }
    });

    if (!patientTest) {
      throw new CustomError('Patient test not found', 404);
    }

    // // Only allow deletion if test is in PENDING status
    // if (patientTest.status !== 'PENDING') {
    //   throw new CustomError('Can only delete tests in PENDING status', 400);
    // }

    // Log deletion in audit log
    await this._logStatusChange(testId, patientTest.status, 'DELETED', userId);

    // Delete related records first to avoid foreign key constraints
    // Find payments to delete their refunds first
    const payments = await prisma.payment.findMany({
      where: { patientTestId: testId },
      select: { id: true }
    });
    
    // Delete refunds related to payments
    for (const payment of payments) {
      await prisma.refund.deleteMany({
        where: { paymentId: payment.id }
      });
    }

    // Delete associated payments
    await prisma.payment.deleteMany({
      where: { patientTestId: testId }
    });

    // Delete inventory usage logs
    await prisma.inventoryUsage.deleteMany({
      where: { patientTestId: testId }
    });

    // Delete the patient test
    await prisma.patientTest.delete({
      where: { id: testId }
    });

    return patientTest;
  }

}

module.exports = new PatientTestService();