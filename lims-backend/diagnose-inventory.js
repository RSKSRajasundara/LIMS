/**
 * Diagnostic Script - Check Inventory Deduction System
 * Run this from lims-backend directory: node diagnose-inventory.js
 */

const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function diagnose() {
  console.log('🔍 LIMS Inventory Deduction Diagnostic\n');
  console.log('='.repeat(70));
  
  try {
    // 1. Check if Lipid test exists
    console.log('\n1️⃣  Checking for Lipid test type...');
    const lipidTest = await prisma.testType.findFirst({
      where: {
        name: {
          contains: 'lipid',
          mode: 'insensitive'
        }
      }
    });
    
    if (!lipidTest) {
      console.log('   ❌ No Lipid test found!');
      console.log('   → Please create a test type with "Lipid" in the name');
      process.exit(1);
    }
    
    console.log('   ✅ Found:', lipidTest.name);
    console.log('      ID:', lipidTest.id);
    
    // 2. Check inventory requirements
    console.log('\n2️⃣  Checking inventory requirements for Lipid test...');
    const requirements = await prisma.testTypeInventory.findMany({
      where: { testTypeId: lipidTest.id },
      include: {
        inventory: true
      }
    });
    
    if (requirements.length === 0) {
      console.log('   ❌ NO INVENTORY REQUIREMENTS SET!');
      console.log('   → This is why deduction doesn\'t work!');
      console.log('   → Go to Admin Portal → Edit Lipid Test → Add Chemical');
      process.exit(1);
    }
    
    console.log('   ✅ Found', requirements.length, 'requirement(s):');
    requirements.forEach(req => {
      console.log(`      - ${req.inventory.name} (${req.inventory.itemCode})`);
      console.log(`        Quantity per test: ${req.quantityPerTest} ${req.inventory.unit}`);
      console.log(`        Current stock: ${req.inventory.quantity} ${req.inventory.unit}`);
      console.log(`        Required: ${req.isRequired ? 'Yes' : 'No'}`);
    });
    
    // 3. Check for patient tests
    console.log('\n3️⃣  Checking for patient tests with Lipid test type...');
    const patientTests = await prisma.patientTest.findMany({
      where: { testTypeId: lipidTest.id },
      include: {
        patient: {
          include: {
            user: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    
    if (patientTests.length === 0) {
      console.log('   ⚠️  No patient tests found for Lipid test');
      console.log('   → Create a patient test to verify deduction');
    } else {
      console.log('   ✅ Found', patientTests.length, 'patient test(s):');
      patientTests.forEach(test => {
        console.log(`      - Test ID: ${test.id}`);
        console.log(`        Patient: ${test.patient.user.firstName} ${test.patient.user.lastName}`);
        console.log(`        Status: ${test.status}`);
        console.log(`        Created: ${test.createdAt}`);
      });
    }
    
    // 4. Check inventory usage logs
    console.log('\n4️⃣  Checking inventory usage history...');
    const usageLogs = await prisma.inventoryUsage.findMany({
      where: {
        patientTest: {
          testTypeId: lipidTest.id
        }
      },
      include: {
        inventory: true,
        patientTest: true
      },
      orderBy: { loggedAt: 'desc' },
      take: 10
    });
    
    if (usageLogs.length === 0) {
      console.log('   ⚠️  No inventory usage found yet');
      console.log('   → This means no test results have been submitted');
    } else {
      console.log('   ✅ Found', usageLogs.length, 'usage log(s):');
      usageLogs.forEach(log => {
        console.log(`      - ${log.inventory.name}: ${log.quantityUsed} ${log.inventory.unit}`);
        console.log(`        Test: ${log.patientTestId}`);
        console.log(`        Date: ${log.loggedAt}`);
        console.log(`        Notes: ${log.notes}`);
      });
    }
    
    // 5. Summary
    console.log('\n' + '='.repeat(70));
    console.log('📊 DIAGNOSTIC SUMMARY\n');
    
    if (requirements.length > 0) {
      console.log('✅ Inventory requirements configured correctly');
      console.log('✅ Automatic deduction system is ready');
      console.log('\n📝 To test:');
      console.log('   1. Go to Technician portal');
      console.log('   2. Create/find a patient test with Lipid test type');
      console.log('   3. Enter test results');
      console.log('   4. Watch backend console for deduction logs (🔍 📦 ➖ ✅)');
      console.log('   5. Check inventory - should decrease by configured amount');
    } else {
      console.log('❌ PROBLEM FOUND: No inventory requirements set!');
      console.log('\n🔧 TO FIX:');
      console.log('   1. Login to Admin Portal');
      console.log('   2. Go to Test Management → Test Types tab');
      console.log('   3. Click Edit on "Lipid" test');
      console.log('   4. Scroll to "Required Chemicals / Inventory"');
      console.log('   5. Click "+ Add Chemical"');
      console.log('   6. Select sulphate (CHEM-03)');
      console.log('   7. Enter quantity: 50');
      console.log('   8. Click "Update Test Type"');
      console.log('   9. Try submitting test results again');
    }
    
  } catch (error) {
    console.error('\n❌ Error during diagnostic:', error);
  } finally {
    await prisma.$disconnect();
  }
}

diagnose();
