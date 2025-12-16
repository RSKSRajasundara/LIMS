const cron = require('node-cron');
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

/**
 * Scheduled job to check inventory alerts
 * Runs daily at 8:00 AM to check for:
 * - Low stock items
 * - Expiring items (within 30 days)
 * - Expired items
 */
function startInventoryAlertScheduler() {
  cron.schedule('0 8 * * *', async () => {
    console.log('🔍 Running daily inventory alert check...');
    
    try {
      const inventoryItems = await prisma.inventory.findMany({
        where: { isActive: true }
      });

      let alertsCreated = 0;

      for (const item of inventoryItems) {
        const currentQuantity = parseFloat(item.quantity);
        const minimumStock = parseFloat(item.minimumStock);
        const reorderLevel = parseFloat(item.reorderLevel);

        // Check low stock
        if (currentQuantity <= minimumStock) {
          await createOrUpdateAlert({
            inventoryId: item.id,
            alertType: 'LOW_STOCK',
            message: `Critical: ${item.name} is below minimum stock level (${currentQuantity} ${item.unit} remaining)`,
            threshold: minimumStock
          });
          alertsCreated++;
        } else if (currentQuantity <= reorderLevel) {
          await createOrUpdateAlert({
            inventoryId: item.id,
            alertType: 'LOW_STOCK',
            message: `Warning: ${item.name} is below reorder level (${currentQuantity} ${item.unit} remaining)`,
            threshold: reorderLevel
          });
          alertsCreated++;
        }

        // Check expiry
        if (item.expiryDate) {
          const now = new Date();
          const expiryDate = new Date(item.expiryDate);
          const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

          if (daysUntilExpiry < 0) {
            await createOrUpdateAlert({
              inventoryId: item.id,
              alertType: 'EXPIRED',
              message: `Critical: ${item.name} has expired (expired ${Math.abs(daysUntilExpiry)} days ago)`,
              threshold: 0
            });
            alertsCreated++;
          } else if (daysUntilExpiry <= 30) {
            await createOrUpdateAlert({
              inventoryId: item.id,
              alertType: 'EXPIRING_SOON',
              message: `Warning: ${item.name} will expire in ${daysUntilExpiry} days`,
              threshold: 30
            });
            alertsCreated++;
          }
        }
      }

      console.log(`✅ Inventory alert check completed. ${alertsCreated} alerts created/updated.`);
    } catch (error) {
      console.error('❌ Error in inventory alert scheduler:', error);
    }
  });

  console.log('📦 Inventory alert scheduler started (runs daily at 8:00 AM)');
}

/**
 * Helper function to create or update alerts
 */
async function createOrUpdateAlert(data) {
  const existing = await prisma.inventoryAlert.findFirst({
    where: {
      inventoryId: data.inventoryId,
      alertType: data.alertType,
      isResolved: false
    }
  });

  if (existing) {
    return await prisma.inventoryAlert.update({
      where: { id: existing.id },
      data: {
        message: data.message,
        threshold: data.threshold
      }
    });
  } else {
    return await prisma.inventoryAlert.create({
      data
    });
  }
}

module.exports = { startInventoryAlertScheduler };
