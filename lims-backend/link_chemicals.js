const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function linkChemicals() {
  try {
    console.log('🔗 Linking chemicals to test types...\n');

    // Get all inventory
    const allInventory = await prisma.inventory.findMany();
    const inventoryMapByName = {};
    allInventory.forEach(inv => {
      inventoryMapByName[inv.name] = inv.id;
    });

    // Get all test types
    const allTests = await prisma.testType.findMany();
    const testMapByName = {};
    allTests.forEach(test => {
      testMapByName[test.name] = test.id;
    });

    // Define the linkages
    const testChemicals = {
      'Blood Glucose (Fasting)': [
        { name: 'Glucose Reagent', quantity: 1 },
        { name: 'Control Solution (Glucose)', quantity: 0.2 }
      ],
      'Full Blood Count (FBC)': [
        { name: 'EDTA (Anticoagulant)', quantity: 2 },
        { name: 'Diluent Solution', quantity: 5 },
        { name: 'Lyse Reagent', quantity: 1 }
      ],
      'Liver Function Test (LFT)': [
        { name: 'ALT Reagent', quantity: 1 },
        { name: 'AST Reagent', quantity: 1 },
        { name: 'ALP Reagent', quantity: 1 },
        { name: 'Total Bilirubin Reagent', quantity: 1 }
      ],
      'Kidney Function Test (KFT)': [
        { name: 'Creatinine Reagent', quantity: 1 },
        { name: 'Urea Reagent', quantity: 1 },
        { name: 'Electrolyte ISE Pack', quantity: 1 }
      ],
      'Urine Full Report (UFR)': [
        { name: 'Urine Dipstick Strips', quantity: 1 },
        { name: 'Urine Stain Reagent', quantity: 0.2 }
      ],
      'Blood Grouping': [
        { name: 'Anti-A Reagent', quantity: 1 },
        { name: 'Anti-B Reagent', quantity: 1 },
        { name: 'Anti-D Reagent', quantity: 1 }
      ],
      'Serum Electrolytes': [
        { name: 'Electrolyte ISE Pack', quantity: 1 }
      ],
      'PCR Test': [
        { name: 'Extraction Buffer', quantity: 0.5 },
        { name: 'PCR Master Mix', quantity: 0.02 },
        { name: 'PCR Primers', quantity: 0.01 }
      ]
    };

    for (const [testName, chemicals] of Object.entries(testChemicals)) {
      const testId = testMapByName[testName];
      if (!testId) {
        console.log(`⚠️  Test not found: ${testName}`);
        continue;
      }

      console.log(`\n🧪 ${testName}:`);
      
      for (const chem of chemicals) {
        const inventoryId = inventoryMapByName[chem.name];
        if (!inventoryId) {
          console.log(`   ❌ Chemical not found: ${chem.name}`);
          continue;
        }

        try {
          // Check if link already exists
          const existing = await prisma.testTypeInventory.findFirst({
            where: {
              testTypeId: testId,
              inventoryId: inventoryId
            }
          });

          if (existing) {
            console.log(`   ⏭️  Already linked: ${chem.name}`);
            continue;
          }

          await prisma.testTypeInventory.create({
            data: {
              testTypeId: testId,
              inventoryId: inventoryId,
              quantityPerTest: chem.quantity
            }
          });
          console.log(`   ✅ Linked ${chem.name} (${chem.quantity} unit)`);
        } catch (error) {
          console.log(`   ❌ Failed to link ${chem.name}: ${error.message}`);
        }
      }
    }

    console.log('\n✅ All chemical linkages completed!\n');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

linkChemicals();
