const { PrismaClient } = require('../generated/prisma');
const { CustomError } = require('../middlewares/errorMiddleware');

const prisma = new PrismaClient();

class TestTypeService {
  // Create new test type
  async createTestType(testTypeData) {
    const { name, description, fee, unit, referenceRange, resultFormat } = testTypeData;

     // Valid result formats could be: 'JSON', 'PDF', 'XML', 'TEXT', etc.
    if (resultFormat) {
      const validFormats = ['JSON', 'PDF', 'XML', 'TEXT', 'CSV'];
      if (!validFormats.includes(resultFormat.toUpperCase())) {
        throw new CustomError(`Invalid result format. Allowed formats: ${validFormats.join(', ')}`, 400);
      }
    }    

    return await prisma.testType.create({
      data: {
        name,
        description,
        fee,
        unit,
        referenceRange,
        resultFormat
      }
    });
  }

  // Get all test types with pagination
  async getAllTestTypes(params = {}) {
    const { page = 1, limit = 10, search } = params;
    const skip = (page - 1) * limit;

    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    } : {};

    const [testTypes, total] = await Promise.all([
      prisma.testType.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { name: 'asc' },
        include: {
          requiredChemicals: {
            include: {
              inventory: true
            }
          }
        }
      }),
      prisma.testType.count({ where })
    ]);

    return {
      testTypes,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    };
  }

  // Get test type by ID
  async getTestTypeById(testTypeId) {
    const testType = await prisma.testType.findUnique({
      where: { id: testTypeId },
      include: {
        requiredChemicals: {
          include: {
            inventory: true
          }
        }
      }
    });

    if (!testType) {
      throw new CustomError('Test type not found', 404);
    }

    return testType;
  }

// Update test type
  async updateTestType(testTypeId, updateData) {
    const existingTestType = await this.getTestTypeById(testTypeId);
    
    if (updateData.resultFormat) {
      const validFormats = ['JSON', 'PDF', 'XML', 'TEXT', 'CSV'];
      if (!validFormats.includes(updateData.resultFormat.toUpperCase())) {
        throw new CustomError(`Invalid result format. Allowed formats: ${validFormats.join(', ')}`, 400);
      }
    }

    return await prisma.testType.update({
      where: { id: testTypeId },
      data: updateData
    });
  }

  // Delete test type (soft delete - check for dependencies)
  async deleteTestType(testTypeId) {
    // Check if test type has associated patient tests
    const patientTestCount = await prisma.patientTest.count({
      where: { testTypeId }
    });

    if (patientTestCount > 0) {
      throw new CustomError(
        `Cannot delete test type. It has ${patientTestCount} associated patient test(s). Please delete those tests first or contact support.`, 
        409
      );
    }

    // Delete related inventory links first
    await prisma.testTypeInventory.deleteMany({
      where: { testTypeId }
    });

    // Delete the test type
    return await prisma.testType.delete({
      where: { id: testTypeId }
    });
  }
}

module.exports = new TestTypeService();