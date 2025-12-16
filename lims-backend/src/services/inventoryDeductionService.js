const { PrismaClient } = require('../generated/prisma');
const { CustomError } = require('../middlewares/errorMiddleware');

const prisma = new PrismaClient();

class InventoryDeductionService {
  /**
   * Validate if sufficient inventory is available for a test
   * @param {string} testTypeId - The test type ID
   * @returns {Promise<Object>} - Validation result with inventory details
   */
  async validateInventoryBeforeTest(testTypeId) {
    // Get all required chemicals for this test type
    const requiredChemicals = await prisma.testTypeInventory.findMany({
      where: { 
        testTypeId,
        isRequired: true 
      },
      include: {
        inventory: true,
        testType: {
          select: { name: true }
        }
      }
    });

    if (requiredChemicals.length === 0) {
      return {
        sufficient: true,
        message: 'No inventory items required for this test',
        details: []
      };
    }

    const insufficientItems = [];
    const sufficientItems = [];

    for (const item of requiredChemicals) {
      const required = parseFloat(item.quantityPerTest);
      const available = parseFloat(item.inventory.quantity);
      
      const itemDetail = {
        itemCode: item.inventory.itemCode,
        itemName: item.inventory.name,
        required,
        available,
        unit: item.inventory.unit,
        sufficient: available >= required
      };

      if (available < required) {
        insufficientItems.push(itemDetail);
      } else {
        sufficientItems.push(itemDetail);
      }
    }

    return {
      sufficient: insufficientItems.length === 0,
      message: insufficientItems.length > 0 
        ? `Insufficient inventory for ${insufficientItems.length} item(s)` 
        : 'Sufficient inventory available',
      insufficientItems,
      sufficientItems,
      testTypeName: requiredChemicals[0]?.testType?.name
    };
  }

  /**
   * Automatically deduct inventory when test result is entered
   * @param {string} testTypeId - The test type ID
   * @param {string} patientTestId - The patient test ID
   * @param {string} userId - The user performing the action
   * @returns {Promise<Object>} - Deduction result
   */
  async deductInventoryForTest(testTypeId, patientTestId, userId) {
    console.log('🔍 Starting inventory deduction for test:', {
      testTypeId,
      patientTestId,
      userId
    });
    
    // First validate inventory availability
    const validation = await this.validateInventoryBeforeTest(testTypeId);
    console.log('📊 Validation result:', validation);

    if (!validation.sufficient) {
      console.log('❌ Insufficient inventory, aborting deduction');
      throw new CustomError(
        `Cannot complete test - ${validation.message}: ${validation.insufficientItems.map(i => `${i.itemName} (need ${i.required}${i.unit}, have ${i.available}${i.unit})`).join(', ')}`,
        400
      );
    }

    // Get all required chemicals
    const requiredChemicals = await prisma.testTypeInventory.findMany({
      where: { 
        testTypeId,
        isRequired: true 
      },
      include: {
        inventory: true,
        testType: {
          select: { id: true, name: true }
        }
      }
    });
    
    console.log(`📦 Found ${requiredChemicals.length} required chemicals for deduction`);

    const usageLogs = [];
    const transactionLogs = [];

    // Use transaction to ensure all deductions happen atomically
    await prisma.$transaction(async (tx) => {
      for (const item of requiredChemicals) {
        const quantityToDeduct = parseFloat(item.quantityPerTest);
        const currentQuantity = parseFloat(item.inventory.quantity);
        const newQuantity = currentQuantity - quantityToDeduct;

        console.log(`   ➖ Deducting ${item.inventory.name}:`, {
          current: currentQuantity,
          toDeduct: quantityToDeduct,
          after: newQuantity,
          unit: item.inventory.unit
        });

        // Update inventory quantity
        const updatedInventory = await tx.inventory.update({
          where: { id: item.inventoryId },
          data: { 
            quantity: newQuantity,
            updatedAt: new Date()
          }
        });

        // Create usage log
        const usageLog = await tx.inventoryUsage.create({
          data: {
            inventoryId: item.inventoryId,
            patientTestId,
            quantityUsed: quantityToDeduct,
            notes: `Automatic deduction for test: ${item.testType.name} (${item.testType.code})`,
            loggedBy: userId,
            loggedAt: new Date()
          },
          include: {
            inventory: {
              select: { itemCode: true, name: true, unit: true }
            }
          }
        });

        usageLogs.push(usageLog);

        // Create transaction log
        const transactionLog = await tx.inventoryTransaction.create({
          data: {
            inventoryId: item.inventoryId,
            transactionType: 'USAGE',
            quantity: quantityToDeduct,
            quantityBefore: currentQuantity,
            quantityAfter: newQuantity,
            reference: `Test: ${patientTestId}`,
            notes: `Automatic deduction for ${item.testType.name}`,
            performedBy: userId,
            createdAt: new Date()
          }
        });

        transactionLogs.push(transactionLog);

        // Check if inventory is below minimum stock and create alert if needed
        if (newQuantity <= parseFloat(item.inventory.minimumStock)) {
          // Check if alert already exists
          const existingAlert = await tx.inventoryAlert.findFirst({
            where: {
              inventoryId: item.inventoryId,
              alertType: 'LOW_STOCK',
              isResolved: false
            }
          });

          if (!existingAlert) {
            await tx.inventoryAlert.create({
              data: {
                inventoryId: item.inventoryId,
                alertType: 'LOW_STOCK',
                message: `Low stock alert: ${item.inventory.name} (${item.inventory.itemCode}) - Current: ${newQuantity}${item.inventory.unit}, Minimum: ${item.inventory.minimumStock}${item.inventory.unit}`,
                severity: newQuantity <= parseFloat(item.inventory.minimumStock) * 0.5 ? 'HIGH' : 'MEDIUM',
                isResolved: false,
                createdAt: new Date()
              }
            });
          }
        }
      }
    });

    return {
      success: true,
      message: `Successfully deducted inventory for ${requiredChemicals.length} item(s)`,
      deductedItems: usageLogs.map(log => ({
        itemCode: log.inventory.itemCode,
        itemName: log.inventory.name,
        quantityUsed: parseFloat(log.quantityUsed),
        unit: log.inventory.unit
      })),
      usageLogs,
      transactionLogs
    };
  }

  /**
   * Get inventory usage history for a specific patient test
   * @param {string} patientTestId - The patient test ID
   * @returns {Promise<Array>} - Usage history
   */
  async getTestInventoryUsage(patientTestId) {
    const usageHistory = await prisma.inventoryUsage.findMany({
      where: { patientTestId },
      include: {
        inventory: {
          select: {
            itemCode: true,
            name: true,
            unit: true,
            category: true
          }
        }
      },
      orderBy: { loggedAt: 'desc' }
    });

    return usageHistory;
  }

  /**
   * Reverse inventory deduction (in case of test cancellation or error)
   * @param {string} patientTestId - The patient test ID
   * @param {string} userId - The user performing the action
   * @param {string} reason - Reason for reversal
   * @returns {Promise<Object>} - Reversal result
   */
  async reverseInventoryDeduction(patientTestId, userId, reason) {
    // Get all usage logs for this test
    const usageLogs = await prisma.inventoryUsage.findMany({
      where: { patientTestId },
      include: {
        inventory: true
      }
    });

    if (usageLogs.length === 0) {
      throw new CustomError('No inventory usage found for this test', 404);
    }

    const reversalLogs = [];

    await prisma.$transaction(async (tx) => {
      for (const log of usageLogs) {
        const quantityToReverse = parseFloat(log.quantityUsed);
        const currentQuantity = parseFloat(log.inventory.quantity);
        const newQuantity = currentQuantity + quantityToReverse;

        // Update inventory quantity
        await tx.inventory.update({
          where: { id: log.inventoryId },
          data: { 
            quantity: newQuantity,
            updatedAt: new Date()
          }
        });

        // Create adjustment transaction
        const reversalLog = await tx.inventoryTransaction.create({
          data: {
            inventoryId: log.inventoryId,
            transactionType: 'ADJUSTMENT',
            quantity: quantityToReverse,
            quantityBefore: currentQuantity,
            quantityAfter: newQuantity,
            reference: `Reversal - Test: ${patientTestId}`,
            notes: `Inventory reversal: ${reason}`,
            performedBy: userId,
            createdAt: new Date()
          }
        });

        reversalLogs.push(reversalLog);
      }
    });

    return {
      success: true,
      message: `Successfully reversed inventory deduction for ${usageLogs.length} item(s)`,
      reversedItems: usageLogs.map(log => ({
        itemCode: log.inventory.itemCode,
        itemName: log.inventory.name,
        quantityReversed: parseFloat(log.quantityUsed),
        unit: log.inventory.unit
      })),
      reversalLogs
    };
  }

  /**
   * Get inventory requirements for a test type
   * @param {string} testTypeId - The test type ID
   * @returns {Promise<Array>} - Inventory requirements
   */
  async getTestTypeInventoryRequirements(testTypeId) {
    const requirements = await prisma.testTypeInventory.findMany({
      where: { testTypeId },
      include: {
        inventory: {
          select: {
            id: true,
            itemCode: true,
            name: true,
            quantity: true,
            unit: true,
            category: true,
            minimumStock: true
          }
        },
        testType: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        isRequired: 'desc'
      }
    });

    return requirements.map(req => ({
      inventoryId: req.inventory.id,
      itemCode: req.inventory.itemCode,
      itemName: req.inventory.name,
      category: req.inventory.category,
      quantityPerTest: parseFloat(req.quantityPerTest),
      currentStock: parseFloat(req.inventory.quantity),
      unit: req.inventory.unit,
      minimumStock: parseFloat(req.inventory.minimumStock),
      isRequired: req.isRequired,
      testsAvailable: req.quantityPerTest > 0 
        ? Math.floor(parseFloat(req.inventory.quantity) / parseFloat(req.quantityPerTest))
        : Infinity,
      notes: req.notes
    }));
  }

  /**
   * Calculate maximum tests possible with current inventory
   * @param {string} testTypeId - The test type ID
   * @returns {Promise<Object>} - Maximum tests calculation
   */
  async calculateMaximumTests(testTypeId) {
    const requirements = await this.getTestTypeInventoryRequirements(testTypeId);

    if (requirements.length === 0) {
      return {
        maxTests: Infinity,
        message: 'No inventory requirements - unlimited tests possible',
        limitingFactor: null
      };
    }

    const requiredItems = requirements.filter(r => r.isRequired);

    if (requiredItems.length === 0) {
      return {
        maxTests: Infinity,
        message: 'No required inventory items - unlimited tests possible',
        limitingFactor: null
      };
    }

    const maxTests = Math.min(...requiredItems.map(r => r.testsAvailable));
    const limitingItem = requiredItems.find(r => r.testsAvailable === maxTests);

    return {
      maxTests,
      message: maxTests > 0 
        ? `Can perform ${maxTests} test(s) with current inventory`
        : 'Insufficient inventory to perform any tests',
      limitingFactor: limitingItem ? {
        itemCode: limitingItem.itemCode,
        itemName: limitingItem.itemName,
        currentStock: limitingItem.currentStock,
        requiredPerTest: limitingItem.quantityPerTest,
        unit: limitingItem.unit
      } : null,
      requirements: requiredItems
    };
  }
}

module.exports = new InventoryDeductionService();
