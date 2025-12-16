const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();

class IdGeneratorService {
  async generateId(prefix, entityType) {
    try {
      let counter = await prisma.idCounter.findUnique({
        where: { entityType }
      });

      let nextNumber;
      if (!counter) {
        counter = await prisma.idCounter.create({
          data: { entityType, lastNumber: 1 }
        });
        nextNumber = 1;
      } else {
        counter = await prisma.idCounter.update({
          where: { entityType },
          data: { lastNumber: { increment: 1 } }
        });
        nextNumber = counter.lastNumber;
      }

      return `${prefix}-${String(nextNumber).padStart(5, '0')}`;
    } catch (error) {
      console.error('Error generating ID:', error);
      throw new Error('Failed to generate ID');
    }
  }

  async generatePatientId() {
    return this.generateId('PT', 'patient');
  }

  async generateTechnicianId() {
    return this.generateId('TC', 'technician');
  }

  async generateAdminId() {
    return this.generateId('AD', 'admin');
  }

  async generateTestId() {
    return this.generateId('TS', 'test');
  }
}

module.exports = new IdGeneratorService();
