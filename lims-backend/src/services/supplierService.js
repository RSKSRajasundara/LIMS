const { PrismaClient } = require('../generated/prisma');
const { CustomError } = require('../middlewares/errorMiddleware');

const prisma = new PrismaClient();

class SupplierService {
  /**
   * Create new supplier
   */
  async createSupplier(data) {
    const { name, contactPerson, email, phone, address, website, notes } = data;

    // Check if supplier with same name exists
    const existing = await prisma.supplier.findFirst({
      where: { 
        name: {
          equals: name,
          mode: 'insensitive'
        }
      }
    });

    if (existing) {
      throw new CustomError('Supplier with this name already exists', 400);
    }

    return await prisma.supplier.create({
      data: {
        name,
        contactPerson,
        email,
        phone,
        address,
        website,
        notes
      }
    });
  }

  /**
   * Get all suppliers
   */
  async getSuppliers(filters = {}) {
    const { isActive, search, page = 1, limit = 50 } = filters;

    const where = {};

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { contactPerson: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [suppliers, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        include: {
          _count: {
            select: { inventory: true }
          }
        },
        skip,
        take: parseInt(limit),
        orderBy: { name: 'asc' }
      }),
      prisma.supplier.count({ where })
    ]);

    return {
      suppliers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    };
  }

  /**
   * Get supplier by ID
   */
  async getSupplierById(id) {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        inventory: {
          where: { isActive: true },
          orderBy: { name: 'asc' }
        }
      }
    });

    if (!supplier) {
      throw new CustomError('Supplier not found', 404);
    }

    return supplier;
  }

  /**
   * Update supplier
   */
  async updateSupplier(id, data) {
    await this.getSupplierById(id);

    return await prisma.supplier.update({
      where: { id },
      data
    });
  }

  /**
   * Delete supplier
   */
  async deleteSupplier(id) {
    // Check if supplier has inventory items
    const inventoryCount = await prisma.inventory.count({
      where: { supplierId: id }
    });

    if (inventoryCount > 0) {
      throw new CustomError(
        'Cannot delete supplier with associated inventory items. Remove associations first.',
        400
      );
    }

    return await prisma.supplier.delete({
      where: { id }
    });
  }

  /**
   * Toggle supplier active status
   */
  async toggleSupplierStatus(id) {
    const supplier = await this.getSupplierById(id);

    return await prisma.supplier.update({
      where: { id },
      data: {
        isActive: !supplier.isActive
      }
    });
  }
}

module.exports = new SupplierService();
