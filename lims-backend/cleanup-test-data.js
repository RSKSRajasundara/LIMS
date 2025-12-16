const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function cleanupTestData() {
  console.log('🧹 Starting cleanup of test-related data...\n');

  try {
    // 1. Delete Refunds
    console.log('1️⃣  Deleting refunds...');
    const refundsDeleted = await prisma.refund.deleteMany({});
    console.log(`   ✅ Deleted ${refundsDeleted.count} refunds\n`);

    // 2. Delete Payments
    console.log('2️⃣  Deleting payments...');
    const paymentsDeleted = await prisma.payment.deleteMany({});
    console.log(`   ✅ Deleted ${paymentsDeleted.count} payments\n`);

    // 3. Delete Inventory Usage Logs
    console.log('3️⃣  Deleting inventory usage logs...');
    const usageDeleted = await prisma.inventoryUsage.deleteMany({});
    console.log(`   ✅ Deleted ${usageDeleted.count} inventory usage logs\n`);

    // 4. Delete Patient Tests
    console.log('4️⃣  Deleting patient tests...');
    const testsDeleted = await prisma.patientTest.deleteMany({});
    console.log(`   ✅ Deleted ${testsDeleted.count} patient tests\n`);

    // 5. Delete Test Type Inventory Links
    console.log('5️⃣  Deleting test type inventory requirements...');
    const linksDeleted = await prisma.testTypeInventory.deleteMany({});
    console.log(`   ✅ Deleted ${linksDeleted.count} test type inventory links\n`);

    // 6. Delete Test Types
    console.log('6️⃣  Deleting test types...');
    const testTypesDeleted = await prisma.testType.deleteMany({});
    console.log(`   ✅ Deleted ${testTypesDeleted.count} test types\n`);

    // 7. Delete Samples
    console.log('7️⃣  Deleting samples...');
    const samplesDeleted = await prisma.sample.deleteMany({});
    console.log(`   ✅ Deleted ${samplesDeleted.count} samples\n`);

    // 8. Delete Inventory Transactions
    console.log('8️⃣  Deleting inventory transactions...');
    const transactionsDeleted = await prisma.inventoryTransaction.deleteMany({});
    console.log(`   ✅ Deleted ${transactionsDeleted.count} inventory transactions\n`);

    // 9. Delete Inventory Alerts
    console.log('9️⃣  Deleting inventory alerts...');
    const alertsDeleted = await prisma.inventoryAlert.deleteMany({});
    console.log(`   ✅ Deleted ${alertsDeleted.count} inventory alerts\n`);

    // 10. Delete Inventory Items
    console.log('🔟 Deleting inventory items...');
    const inventoryDeleted = await prisma.inventory.deleteMany({});
    console.log(`   ✅ Deleted ${inventoryDeleted.count} inventory items\n`);

    console.log('✅ Cleanup completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Refunds: ${refundsDeleted.count}`);
    console.log(`   - Payments: ${paymentsDeleted.count}`);
    console.log(`   - Inventory Usage: ${usageDeleted.count}`);
    console.log(`   - Patient Tests: ${testsDeleted.count}`);
    console.log(`   - Test Type Links: ${linksDeleted.count}`);
    console.log(`   - Test Types: ${testTypesDeleted.count}`);
    console.log(`   - Samples: ${samplesDeleted.count}`);
    console.log(`   - Inventory Transactions: ${transactionsDeleted.count}`);
    console.log(`   - Inventory Alerts: ${alertsDeleted.count}`);
    console.log(`   - Inventory Items: ${inventoryDeleted.count}`);
    console.log('\n✅ Users and Suppliers remain intact.\n');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the cleanup
cleanupTestData()
  .then(() => {
    console.log('🎉 Done! You can now add fresh test data.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  });
