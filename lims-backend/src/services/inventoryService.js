const { PrismaClient } = require('../generated/prisma');
const { CustomError } = require('../middlewares/errorMiddleware');

const prisma = new PrismaClient();

class InventoryService {
  /**
   * Create new inventory item
   */
  async createInventoryItem(data) {
    const { 
      itemCode, name, description, category, manufacturer, catalogNumber,
      lotNumber, batchNumber, quantity, unit, minimumStock, reorderLevel,
      unitPrice, supplierId, purchaseDate, expiryDate, 
      storageLocation, storageConditions, notes 
    } = data;

    // Check if item code already exists
    const existing = await prisma.inventory.findUnique({
      where: { itemCode }
    });

    if (existing) {
      throw new CustomError('Item code already exists', 400);
    }

    // Create inventory item
    const item = await prisma.inventory.create({
      data: {
        itemCode,
        name,
        description,
        category,
        manufacturer,
        catalogNumber,
        lotNumber,
        batchNumber,
        quantity: parseFloat(quantity),
        unit,
        minimumStock: parseFloat(minimumStock),
        reorderLevel: parseFloat(reorderLevel || minimumStock),
        unitPrice: unitPrice ? parseFloat(unitPrice) : null,
        supplierId,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        storageLocation,
        storageConditions,
        notes
      },
      include: {
        supplier: true
      }
    });

    // Log the initial stock transaction
    await this.createTransaction({
      inventoryId: item.id,
      transactionType: 'PURCHASE',
      quantity: parseFloat(quantity),
      quantityBefore: 0,
      quantityAfter: parseFloat(quantity),
      reference: `Initial stock - ${purchaseDate ? new Date(purchaseDate).toLocaleDateString() : 'N/A'}`,
      notes: `Initial inventory entry`
    });

    // Check if alerts need to be created
    await this.checkAndCreateAlerts(item.id);

    return item;
  }

  /**
   * Get all inventory items with filtering
   */
  async getInventoryItems(filters = {}) {
    const { 
      category, supplierId, isActive, lowStock, expiring, search,
      page = 1, limit = 50 
    } = filters;

    const where = {};

    if (category) where.category = category;
    if (supplierId) where.supplierId = supplierId;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { itemCode: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Low stock filter
    if (lowStock === 'true') {
      const items = await prisma.inventory.findMany({
        where,
        include: {
          supplier: true,
          alerts: {
            where: { 
              alertType: 'LOW_STOCK',
              isResolved: false 
            }
          }
        }
      });
      return items.filter(item => parseFloat(item.quantity) <= parseFloat(item.reorderLevel));
    }

    // Expiring soon filter (within 30 days)
    if (expiring === 'true') {
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      
      where.expiryDate = {
        lte: thirtyDaysFromNow,
        gte: new Date()
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [items, total] = await Promise.all([
      prisma.inventory.findMany({
        where,
        include: {
          supplier: true,
          linkedTestTypes: {
            include: {
              testType: true
            }
          },
          alerts: {
            where: { isResolved: false },
            orderBy: { createdAt: 'desc' }
          }
        },
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.inventory.count({ where })
    ]);

    return {
      items,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    };
  }

  /**
   * Get inventory item by ID
   */
  async getInventoryItemById(id) {
    const item = await prisma.inventory.findUnique({
      where: { id },
      include: {
        supplier: true,
        linkedTestTypes: {
          include: {
            testType: true
          }
        },
        usages: {
          include: {
            patientTest: {
              include: {
                patient: {
                  include: {
                    user: {
                      select: {
                        firstName: true,
                        lastName: true
                      }
                    }
                  }
                },
                testType: true
              }
            }
          },
          orderBy: { loggedAt: 'desc' },
          take: 20
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 20
        },
        alerts: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!item) {
      throw new CustomError('Inventory item not found', 404);
    }

    return item;
  }

  /**
   * Update inventory item
   */
  async updateInventoryItem(id, data) {
    const item = await this.getInventoryItemById(id);

    const updated = await prisma.inventory.update({
      where: { id },
      data: {
        ...data,
        quantity: data.quantity ? parseFloat(data.quantity) : undefined,
        minimumStock: data.minimumStock ? parseFloat(data.minimumStock) : undefined,
        reorderLevel: data.reorderLevel ? parseFloat(data.reorderLevel) : undefined,
        unitPrice: data.unitPrice ? parseFloat(data.unitPrice) : undefined,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined
      },
      include: {
        supplier: true
      }
    });

    // Re-check alerts
    await this.checkAndCreateAlerts(id);

    return updated;
  }

  /**
   * Adjust inventory quantity manually
   */
  async adjustInventory(id, adjustmentData) {
    const { quantity, transactionType, notes, performedBy } = adjustmentData;

    const item = await this.getInventoryItemById(id);
    const currentQuantity = parseFloat(item.quantity);
    const adjustmentQuantity = parseFloat(quantity);
    
    let newQuantity;
    if (transactionType === 'PURCHASE') {
      newQuantity = currentQuantity + adjustmentQuantity;
    } else if (['USAGE', 'WASTE', 'EXPIRED', 'ADJUSTMENT'].includes(transactionType)) {
      newQuantity = currentQuantity - adjustmentQuantity;
    } else {
      throw new CustomError('Invalid transaction type', 400);
    }

    if (newQuantity < 0) {
      throw new CustomError('Insufficient inventory quantity', 400);
    }

    // Update inventory
    const updated = await prisma.inventory.update({
      where: { id },
      data: { quantity: newQuantity }
    });

    // Log transaction
    await this.createTransaction({
      inventoryId: id,
      transactionType,
      quantity: adjustmentQuantity,
      quantityBefore: currentQuantity,
      quantityAfter: newQuantity,
      notes,
      performedBy
    });

    // Check alerts
    await this.checkAndCreateAlerts(id);

    return updated;
  }

  /**
   * Link inventory items to a test type
   */
  async linkInventoryToTest(testTypeId, inventoryLinks) {
    // inventoryLinks = [{ inventoryId, quantityPerTest, isRequired, notes }]
    
    console.log('🔗 linkInventoryToTest - Starting...');
    console.log('   Test Type ID:', testTypeId);
    console.log('   Inventory Links:', inventoryLinks);
    
    // Delete existing links
    const deleted = await prisma.testTypeInventory.deleteMany({
      where: { testTypeId }
    });
    console.log(`   🗑️  Deleted ${deleted.count} existing links`);

    // Create new links
    const links = await Promise.all(
      inventoryLinks.map(link => 
        prisma.testTypeInventory.create({
          data: {
            testTypeId,
            inventoryId: link.inventoryId,
            quantityPerTest: parseFloat(link.quantityPerTest),
            isRequired: link.isRequired !== false,
            notes: link.notes
          },
          include: {
            inventory: true
          }
        })
      )
    );

    console.log(`   ✅ Created ${links.length} new links`);
    return links;
  }

  /**
   * Consume inventory when a test is performed
   * This should be called when a test status changes to PROCESSING
   */
  async consumeInventoryForTest(patientTestId, performedBy) {
    const patientTest = await prisma.patientTest.findUnique({
      where: { id: patientTestId },
      include: {
        testType: {
          include: {
            requiredChemicals: {
              include: {
                inventory: true
              }
            }
          }
        }
      }
    });

    if (!patientTest) {
      throw new CustomError('Patient test not found', 404);
    }

    const requiredItems = patientTest.testType.requiredChemicals;

    if (requiredItems.length === 0) {
      console.log(`No inventory items linked to test type: ${patientTest.testType.name}`);
      return [];
    }

    // Check if sufficient inventory is available
    const insufficientItems = [];
    for (const item of requiredItems) {
      const available = parseFloat(item.inventory.quantity);
      const required = parseFloat(item.quantityPerTest);
      
      if (available < required) {
        insufficientItems.push({
          name: item.inventory.name,
          available,
          required
        });
      }
    }

    if (insufficientItems.length > 0) {
      throw new CustomError(
        `Insufficient inventory: ${insufficientItems.map(i => 
          `${i.name} (available: ${i.available}, required: ${i.required})`
        ).join(', ')}`,
        400
      );
    }

    // Consume inventory
    const usages = [];
    for (const item of requiredItems) {
      const quantityUsed = parseFloat(item.quantityPerTest);
      const currentQuantity = parseFloat(item.inventory.quantity);
      const newQuantity = currentQuantity - quantityUsed;

      // Update inventory
      await prisma.inventory.update({
        where: { id: item.inventory.id },
        data: { quantity: newQuantity }
      });

      // Log usage
      const usage = await prisma.inventoryUsage.create({
        data: {
          inventoryId: item.inventory.id,
          patientTestId,
          quantityUsed,
          loggedBy: performedBy,
          notes: `Used for test: ${patientTest.testType.name}`
        }
      });

      // Log transaction
      await this.createTransaction({
        inventoryId: item.inventory.id,
        transactionType: 'USAGE',
        quantity: quantityUsed,
        quantityBefore: currentQuantity,
        quantityAfter: newQuantity,
        reference: `Test ID: ${patientTestId}`,
        notes: `Test: ${patientTest.testType.name}`,
        performedBy
      });

      // Check alerts
      await this.checkAndCreateAlerts(item.inventory.id);

      usages.push(usage);
    }

    return usages;
  }

  /**
   * Create inventory transaction log
   */
  async createTransaction(data) {
    return await prisma.inventoryTransaction.create({
      data
    });
  }

  /**
   * Check and create alerts for low stock and expiring items
   */
  async checkAndCreateAlerts(inventoryId) {
    const item = await prisma.inventory.findUnique({
      where: { id: inventoryId }
    });

    if (!item || !item.isActive) return;

    const currentQuantity = parseFloat(item.quantity);
    const reorderLevel = parseFloat(item.reorderLevel);
    const minimumStock = parseFloat(item.minimumStock);

    // Check low stock
    if (currentQuantity <= minimumStock) {
      await this.createOrUpdateAlert({
        inventoryId,
        alertType: 'LOW_STOCK',
        message: `Critical: ${item.name} is below minimum stock level (${currentQuantity} ${item.unit} remaining)`,
        threshold: minimumStock
      });
    } else if (currentQuantity <= reorderLevel) {
      await this.createOrUpdateAlert({
        inventoryId,
        alertType: 'LOW_STOCK',
        message: `Warning: ${item.name} is below reorder level (${currentQuantity} ${item.unit} remaining)`,
        threshold: reorderLevel
      });
    } else {
      // Resolve low stock alerts if quantity is now sufficient
      await prisma.inventoryAlert.updateMany({
        where: {
          inventoryId,
          alertType: 'LOW_STOCK',
          isResolved: false
        },
        data: {
          isResolved: true,
          resolvedAt: new Date()
        }
      });
    }

    // Check expiry
    if (item.expiryDate) {
      const now = new Date();
      const expiryDate = new Date(item.expiryDate);
      const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

      if (daysUntilExpiry < 0) {
        await this.createOrUpdateAlert({
          inventoryId,
          alertType: 'EXPIRED',
          message: `Critical: ${item.name} has expired (expired ${Math.abs(daysUntilExpiry)} days ago)`,
          threshold: 0
        });
      } else if (daysUntilExpiry <= 30) {
        await this.createOrUpdateAlert({
          inventoryId,
          alertType: 'EXPIRING_SOON',
          message: `Warning: ${item.name} will expire in ${daysUntilExpiry} days`,
          threshold: 30
        });
      } else {
        // Resolve expiry alerts if date is now far enough
        await prisma.inventoryAlert.updateMany({
          where: {
            inventoryId,
            alertType: { in: ['EXPIRING_SOON', 'EXPIRED'] },
            isResolved: false
          },
          data: {
            isResolved: true,
            resolvedAt: new Date()
          }
        });
      }
    }
  }

  /**
   * Create or update alert
   */
  async createOrUpdateAlert(data) {
    const existing = await prisma.inventoryAlert.findFirst({
      where: {
        inventoryId: data.inventoryId,
        alertType: data.alertType,
        isResolved: false
      }
    });

    if (existing) {
      // Update existing alert
      return await prisma.inventoryAlert.update({
        where: { id: existing.id },
        data: {
          message: data.message,
          threshold: data.threshold
        }
      });
    } else {
      // Create new alert
      return await prisma.inventoryAlert.create({
        data
      });
    }
  }

  /**
   * Get all active alerts
   */
  async getActiveAlerts(filters = {}) {
    const { alertType, isResolved } = filters;
    
    const where = {
      isResolved: isResolved === 'true'
    };

    if (alertType) {
      where.alertType = alertType;
    }

    return await prisma.inventoryAlert.findMany({
      where,
      include: {
        inventory: {
          include: {
            supplier: true
          }
        }
      },
      orderBy: [
        { alertType: 'desc' }, // EXPIRED first, then EXPIRING_SOON, then LOW_STOCK
        { createdAt: 'desc' }
      ]
    });
  }

  /**
   * Resolve alert
   */
  async resolveAlert(alertId) {
    return await prisma.inventoryAlert.update({
      where: { id: alertId },
      data: {
        isResolved: true,
        resolvedAt: new Date()
      }
    });
  }

  /**
   * Get inventory dashboard stats
   */
  async getDashboardStats() {
    const [
      totalItems,
      activeItems,
      lowStockCount,
      expiringCount,
      expiredCount,
      totalValue
    ] = await Promise.all([
      prisma.inventory.count(),
      prisma.inventory.count({ where: { isActive: true } }),
      prisma.inventoryAlert.count({
        where: {
          alertType: 'LOW_STOCK',
          isResolved: false
        }
      }),
      prisma.inventoryAlert.count({
        where: {
          alertType: 'EXPIRING_SOON',
          isResolved: false
        }
      }),
      prisma.inventoryAlert.count({
        where: {
          alertType: 'EXPIRED',
          isResolved: false
        }
      }),
      prisma.inventory.aggregate({
        where: { isActive: true },
        _sum: {
          unitPrice: true
        }
      })
    ]);

    // Get category breakdown
    const categoryBreakdown = await prisma.inventory.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: true
    });

    return {
      totalItems,
      activeItems,
      alerts: {
        lowStock: lowStockCount,
        expiringSoon: expiringCount,
        expired: expiredCount,
        total: lowStockCount + expiringCount + expiredCount
      },
      estimatedTotalValue: totalValue._sum.unitPrice || 0,
      categoryBreakdown
    };
  }

  /**
   * Delete inventory item
   */
  async deleteInventoryItem(id) {
    // Check if item is linked to any test types
    const linkedTests = await prisma.testTypeInventory.count({
      where: { inventoryId: id }
    });

    if (linkedTests > 0) {
      throw new CustomError(
        'Cannot delete inventory item that is linked to test types. Remove links first.',
        400
      );
    }

    return await prisma.inventory.delete({
      where: { id }
    });
  }
}

module.exports = new InventoryService();
