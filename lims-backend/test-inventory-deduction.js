/**
 * Test Script for Automatic Inventory Deduction System
 * 
 * This script demonstrates the automatic inventory deduction functionality
 * Run this after setting up test requirements in the database
 */

const { PrismaClient } = require('./src/generated/prisma');
const inventoryDeductionService = require('./src/services/inventoryDeductionService');

const prisma = new PrismaClient();

async function testInventoryDeductionSystem() {
  console.log('🧪 Testing Automatic Inventory Deduction System\n');
  console.log('=' .repeat(60));

  try {
    // 1. Get a test type with inventory requirements
    console.log('\n📋 Step 1: Finding test type with inventory requirements...');
    const testTypeWithInventory = await prisma.testType.findFirst({
      include: {
        requiredChemicals: {
          include: {
            inventory: true
          }
        }
      },
      where: {
        requiredChemicals: {
          some: {}
        }
      }
    });

    if (!testTypeWithInventory) {
      console.log('❌ No test types found with inventory requirements');
      console.log('💡 Please set up test-to-inventory links first using:');
      console.log('   POST /api/v1/inventory/link-to-test/:testTypeId');
      return;
    }

    console.log(`✅ Found test type: ${testTypeWithInventory.name} (${testTypeWithInventory.code})`);
    console.log(`   Required chemicals: ${testTypeWithInventory.requiredChemicals.length}`);

    // 2. Get inventory requirements
    console.log('\n📦 Step 2: Checking inventory requirements...');
    const requirements = await inventoryDeductionService.getTestTypeInventoryRequirements(testTypeWithInventory.id);
    
    console.log('\n   Inventory Requirements:');
    requirements.forEach((req, index) => {
      console.log(`   ${index + 1}. ${req.itemName} (${req.itemCode})`);
      console.log(`      - Required per test: ${req.quantityPerTest} ${req.unit}`);
      console.log(`      - Current stock: ${req.currentStock} ${req.unit}`);
      console.log(`      - Tests available: ${req.testsAvailable === Infinity ? '∞' : req.testsAvailable}`);
      console.log(`      - Required: ${req.isRequired ? 'Yes' : 'No'}`);
    });

    // 3. Validate inventory availability
    console.log('\n✓ Step 3: Validating inventory availability...');
    const validation = await inventoryDeductionService.validateInventoryBeforeTest(testTypeWithInventory.id);
    
    if (validation.sufficient) {
      console.log('✅ Sufficient inventory available');
      console.log(`   ${validation.message}`);
    } else {
      console.log('❌ Insufficient inventory');
      console.log(`   ${validation.message}`);
      console.log('\n   Insufficient items:');
      validation.insufficientItems.forEach(item => {
        console.log(`   - ${item.itemName}: Need ${item.required}${item.unit}, Have ${item.available}${item.unit}`);
      });
      return;
    }

    // 4. Calculate maximum tests
    console.log('\n🔢 Step 4: Calculating maximum tests possible...');
    const maxTests = await inventoryDeductionService.calculateMaximumTests(testTypeWithInventory.id);
    
    console.log(`   ${maxTests.message}`);
    if (maxTests.limitingFactor) {
      console.log(`   Limiting factor: ${maxTests.limitingFactor.itemName} (${maxTests.limitingFactor.itemCode})`);
      console.log(`   - Current: ${maxTests.limitingFactor.currentStock}${maxTests.limitingFactor.unit}`);
      console.log(`   - Per test: ${maxTests.limitingFactor.requiredPerTest}${maxTests.limitingFactor.unit}`);
    }

    // 5. Find or create a test in PROCESSING status
    console.log('\n🔍 Step 5: Finding a test in PROCESSING status...');
    let patientTest = await prisma.patientTest.findFirst({
      where: {
        testTypeId: testTypeWithInventory.id,
        status: 'PROCESSING'
      },
      include: {
        patient: {
          include: {
            user: true
          }
        }
      }
    });

    if (!patientTest) {
      console.log('   No test in PROCESSING status found');
      console.log('   Creating a sample test for demonstration...');
      
      // Get first patient
      const patient = await prisma.patient.findFirst({
        include: { user: true }
      });

      if (!patient) {
        console.log('❌ No patients found in database');
        return;
      }

      // Create a test
      patientTest = await prisma.patientTest.create({
        data: {
          patientId: patient.id,
          testTypeId: testTypeWithInventory.id,
          status: 'PROCESSING',
          priority: 'NORMAL',
          requestedBy: patient.user.id,
          sampleCollectedAt: new Date()
        },
        include: {
          patient: {
            include: {
              user: true
            }
          }
        }
      });

      console.log(`✅ Created test ID: ${patientTest.id}`);
    } else {
      console.log(`✅ Found test ID: ${patientTest.id}`);
    }

    console.log(`   Patient: ${patientTest.patient.user.firstName} ${patientTest.patient.user.lastName}`);
    console.log(`   Status: ${patientTest.status}`);

    // 6. Simulate inventory deduction
    console.log('\n💉 Step 6: Simulating automatic inventory deduction...');
    console.log('   (This would normally happen when test result is entered)');
    
    // Get current inventory levels
    const beforeInventory = {};
    for (const req of requirements) {
      const inv = await prisma.inventory.findUnique({
        where: { id: req.inventoryId }
      });
      beforeInventory[req.inventoryId] = parseFloat(inv.quantity);
    }

    console.log('\n   Before deduction:');
    requirements.forEach(req => {
      console.log(`   - ${req.itemName}: ${beforeInventory[req.inventoryId]} ${req.unit}`);
    });

    // Perform deduction (get first admin/tech user for simulation)
    const adminUser = await prisma.user.findFirst({
      where: {
        OR: [
          { role: 'ADMIN' },
          { role: 'TECHNICIAN' }
        ]
      }
    });

    const deductionResult = await inventoryDeductionService.deductInventoryForTest(
      testTypeWithInventory.id,
      patientTest.id,
      adminUser.id
    );

    console.log('\n✅ Deduction successful!');
    console.log(`   ${deductionResult.message}`);
    
    console.log('\n   After deduction:');
    for (const item of deductionResult.deductedItems) {
      console.log(`   - ${item.itemName}: ${item.quantityUsed} ${item.unit} deducted`);
    }

    // Get updated inventory levels
    console.log('\n   Updated stock levels:');
    for (const req of requirements) {
      const inv = await prisma.inventory.findUnique({
        where: { id: req.inventoryId }
      });
      const before = beforeInventory[req.inventoryId];
      const after = parseFloat(inv.quantity);
      const diff = before - after;
      console.log(`   - ${req.itemName}: ${after} ${req.unit} (${diff} ${req.unit} deducted)`);
    }

    // 7. Check usage logs
    console.log('\n📊 Step 7: Checking usage logs...');
    const usageLogs = await inventoryDeductionService.getTestInventoryUsage(patientTest.id);
    
    console.log(`   Total usage records: ${usageLogs.length}`);
    usageLogs.forEach((log, index) => {
      console.log(`\n   Usage ${index + 1}:`);
      console.log(`   - Item: ${log.inventory.name} (${log.inventory.itemCode})`);
      console.log(`   - Quantity: ${parseFloat(log.quantityUsed)} ${log.inventory.unit}`);
      console.log(`   - Logged: ${new Date(log.loggedAt).toLocaleString()}`);
      console.log(`   - Notes: ${log.notes}`);
    });

    // 8. Check for low stock alerts
    console.log('\n🚨 Step 8: Checking for low stock alerts...');
    const alerts = await prisma.inventoryAlert.findMany({
      where: {
        isResolved: false,
        alertType: 'LOW_STOCK'
      },
      include: {
        inventory: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    });

    if (alerts.length > 0) {
      console.log(`   Found ${alerts.length} active low stock alert(s):`);
      alerts.forEach((alert, index) => {
        console.log(`\n   Alert ${index + 1}:`);
        console.log(`   - Item: ${alert.inventory.name} (${alert.inventory.itemCode})`);
        console.log(`   - Severity: ${alert.severity}`);
        console.log(`   - Message: ${alert.message}`);
        console.log(`   - Created: ${new Date(alert.createdAt).toLocaleString()}`);
      });
    } else {
      console.log('   No active low stock alerts');
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Test completed successfully!');
    console.log('\n💡 Summary:');
    console.log(`   - Test Type: ${testTypeWithInventory.name}`);
    console.log(`   - Chemicals Used: ${deductionResult.deductedItems.length}`);
    console.log(`   - Max Tests Remaining: ${maxTests.maxTests === Infinity ? '∞' : maxTests.maxTests}`);
    console.log(`   - Active Alerts: ${alerts.length}`);

  } catch (error) {
    console.error('\n❌ Error during test:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testInventoryDeductionSystem()
  .then(() => {
    console.log('\n✅ Test script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test script failed:', error);
    process.exit(1);
  });
