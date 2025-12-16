const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function addInventoryAndTests() {
  try {
    console.log('🌱 Starting to add inventory items and test types...\n');

    // Get suppliers
    const suppliers = await prisma.supplier.findMany();
    console.log('Found suppliers:', suppliers.map(s => s.name).join(', '));

    const supplierMap = {};
    suppliers.forEach(s => {
      supplierMap[s.name] = s.id;
    });

    // Add Inventory Items
    console.log('\n📦 Adding Inventory Items...\n');

    const inventoryItems = [
      {
        itemCode: 'CHEM-001',
        name: 'EDTA (Anticoagulant)',
        description: 'N/A',
        category: 'CHEMICAL',
        manufacturer: 'Hemas Diagnostics',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 5000,
        unit: 'mL',
        minimumStock: 500,
        reorderLevel: 1500,
        unitPrice: 0,
        supplierId: supplierMap['Hemas Diagnostics'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-002',
        name: 'Diluent Solution',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'DIMO Labs',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 30000,
        unit: 'mL',
        minimumStock: 3000,
        reorderLevel: 8000,
        unitPrice: 0,
        supplierId: supplierMap['DIMO Labs'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-003',
        name: 'Lyse Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Aguila Scientific',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 10000,
        unit: 'mL',
        minimumStock: 1000,
        reorderLevel: 3000,
        unitPrice: 0,
        supplierId: supplierMap['Aguila Scientific'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-004',
        name: 'Glucose Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Roche Suppliers',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 10000,
        unit: 'mL',
        minimumStock: 1500,
        reorderLevel: 3000,
        unitPrice: 0,
        supplierId: supplierMap['Roche Suppliers'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-005',
        name: 'Control Solution (Glucose)',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Hemas Diagnostics',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 1000,
        unit: 'mL',
        minimumStock: 200,
        reorderLevel: 500,
        unitPrice: 0,
        supplierId: supplierMap['Hemas Diagnostics'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-006',
        name: 'ALT Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Access Labs',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 5000,
        unit: 'mL',
        minimumStock: 700,
        reorderLevel: 1500,
        unitPrice: 0,
        supplierId: supplierMap['Access Labs'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-007',
        name: 'AST Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Access Labs',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 5000,
        unit: 'mL',
        minimumStock: 700,
        reorderLevel: 1500,
        unitPrice: 0,
        supplierId: supplierMap['Access Labs'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-008',
        name: 'ALP Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Access Labs',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 5000,
        unit: 'mL',
        minimumStock: 700,
        reorderLevel: 1500,
        unitPrice: 0,
        supplierId: supplierMap['Access Labs'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-009',
        name: 'Total Bilirubin Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'DIMO Labs',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 5000,
        unit: 'mL',
        minimumStock: 700,
        reorderLevel: 1500,
        unitPrice: 0,
        supplierId: supplierMap['DIMO Labs'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-010',
        name: 'Creatinine Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Roche Suppliers',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 10000,
        unit: 'mL',
        minimumStock: 1500,
        reorderLevel: 3000,
        unitPrice: 0,
        supplierId: supplierMap['Roche Suppliers'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-011',
        name: 'Urea Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Roche Suppliers',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 10000,
        unit: 'mL',
        minimumStock: 1500,
        reorderLevel: 3000,
        unitPrice: 0,
        supplierId: supplierMap['Roche Suppliers'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CHEM-012',
        name: 'Electrolyte ISE Pack',
        description: 'N/A',
        category: 'TEST_KIT',
        manufacturer: 'Abbott Sri Lanka',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 10000,
        unit: 'mL',
        minimumStock: 2000,
        reorderLevel: 4000,
        unitPrice: 0,
        supplierId: supplierMap['Abbott Sri Lanka'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CONS-001',
        name: 'Urine Dipstick Strips',
        description: 'N/A',
        category: 'CONSUMABLE',
        manufacturer: 'Hemas Diagnostics',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 500,
        unit: 'strips',
        minimumStock: 100,
        reorderLevel: 200,
        unitPrice: 0,
        supplierId: supplierMap['Hemas Diagnostics'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'CONS-002',
        name: 'Urine Stain Reagent',
        description: 'N/A',
        category: 'CHEMICAL',
        manufacturer: 'Access Labs',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 2000,
        unit: 'mL',
        minimumStock: 300,
        reorderLevel: 700,
        unitPrice: 0,
        supplierId: supplierMap['Access Labs'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'REAG-001',
        name: 'Anti-A Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Aguila Scientific',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 500,
        unit: 'mL',
        minimumStock: 100,
        reorderLevel: 200,
        unitPrice: 0,
        supplierId: supplierMap['Aguila Scientific'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'REAG-002',
        name: 'Anti-B Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Aguila Scientific',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 500,
        unit: 'mL',
        minimumStock: 100,
        reorderLevel: 200,
        unitPrice: 0,
        supplierId: supplierMap['Aguila Scientific'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'REAG-003',
        name: 'Anti-D Reagent',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Aguila Scientific',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 500,
        unit: 'mL',
        minimumStock: 100,
        reorderLevel: 200,
        unitPrice: 0,
        supplierId: supplierMap['Aguila Scientific'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'PCR-001',
        name: 'Extraction Buffer',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Genetech',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 1000,
        unit: 'mL',
        minimumStock: 200,
        reorderLevel: 500,
        unitPrice: 0,
        supplierId: supplierMap['Genetech'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'PCR-002',
        name: 'PCR Master Mix',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Genetech',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 200,
        unit: 'mL',
        minimumStock: 50,
        reorderLevel: 100,
        unitPrice: 0,
        supplierId: supplierMap['Genetech'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      },
      {
        itemCode: 'PCR-003',
        name: 'PCR Primers',
        description: 'N/A',
        category: 'REAGENT',
        manufacturer: 'Genetech',
        catalogNumber: 'N/A',
        lotNumber: 'N/A',
        quantity: 20,
        unit: 'mL',
        minimumStock: 5,
        reorderLevel: 10,
        unitPrice: 0,
        supplierId: supplierMap['Genetech'] || suppliers[0].id,
        purchaseDate: new Date(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        storageLocation: 'N/A',
        storageConditions: 'N/A'
      }
    ];

    for (const item of inventoryItems) {
      try {
        const created = await prisma.inventory.create({
          data: item
        });
        console.log(`✅ Added: ${created.name} (${created.itemCode})`);
      } catch (error) {
        console.log(`❌ Failed to add ${item.name}: ${error.message}`);
      }
    }

    // Get all inventory for test type mapping
    const allInventory = await prisma.inventory.findMany();
    const inventoryMapByName = {};
    allInventory.forEach(inv => {
      inventoryMapByName[inv.name] = inv.id;
    });

    console.log('\n🧪 Adding Test Types...\n');

    // Add Test Types with their chemical requirements
    const testTypes = [
      {
        name: 'Blood Glucose (Fasting)',
        description: 'Measures the amount of glucose present in the blood after fasting.',
        fee: 500,
        unit: 'mg/dL',
        referenceRange: '70-100 mg/dL',
        resultFormat: 'NUMERIC',
        chemicals: [
          { name: 'Glucose Reagent', quantity: 1 },
          { name: 'Control Solution (Glucose)', quantity: 0.2 }
        ]
      },
      {
        name: 'Full Blood Count (FBC)',
        description: 'Measures major blood components including RBC, WBC, platelets, hemoglobin, and hematocrit.',
        fee: 1200,
        unit: 'varies',
        referenceRange: 'Multiple parameters',
        resultFormat: 'MULTI_PARAMETER',
        chemicals: [
          { name: 'EDTA (Anticoagulant)', quantity: 2 },
          { name: 'Diluent Solution', quantity: 5 },
          { name: 'Lyse Reagent', quantity: 1 }
        ]
      },
      {
        name: 'Liver Function Test (LFT)',
        description: 'Measures enzymes and proteins to assess liver health.',
        fee: 2000,
        unit: 'U/L, mg/dL',
        referenceRange: 'Multiple parameters (ALT, AST, ALP, Bilirubin etc.)',
        resultFormat: 'MULTI_PARAMETER',
        chemicals: [
          { name: 'ALT Reagent', quantity: 1 },
          { name: 'AST Reagent', quantity: 1 },
          { name: 'ALP Reagent', quantity: 1 },
          { name: 'Total Bilirubin Reagent', quantity: 1 }
        ]
      },
      {
        name: 'Kidney Function Test (KFT)',
        description: 'Measures creatinine, urea, and electrolytes to evaluate kidney health.',
        fee: 2200,
        unit: 'mg/dL, mmol/L',
        referenceRange: 'Creatinine: 0.6-1.2 mg/dL, Urea: 10-50 mg/dL',
        resultFormat: 'MULTI_PARAMETER',
        chemicals: [
          { name: 'Creatinine Reagent', quantity: 1 },
          { name: 'Urea Reagent', quantity: 1 },
          { name: 'Electrolyte ISE Pack', quantity: 1 }
        ]
      },
      {
        name: 'Lipid Profile',
        description: 'Evaluates cholesterol levels including HDL, LDL and triglycerides.',
        fee: 2500,
        unit: 'mg/dL',
        referenceRange: 'TC: <200 mg/dL, HDL: >40 mg/dL',
        resultFormat: 'MULTI_PARAMETER',
        chemicals: []
      },
      {
        name: 'Urine Full Report (UFR)',
        description: 'Analyzes urine for physical, chemical, and microscopic properties.',
        fee: 600,
        unit: 'varies',
        referenceRange: 'Dipstick ranges and microscopic normal ranges',
        resultFormat: 'MULTI_PARAMETER',
        chemicals: [
          { name: 'Urine Dipstick Strips', quantity: 1 },
          { name: 'Urine Stain Reagent', quantity: 0.2 }
        ]
      },
      {
        name: 'Blood Grouping',
        description: 'Determines ABO and Rh blood type.',
        fee: 800,
        unit: 'N/A',
        referenceRange: 'A, B, AB, O and Rh +/-',
        resultFormat: 'TEXT',
        chemicals: [
          { name: 'Anti-A Reagent', quantity: 1 },
          { name: 'Anti-B Reagent', quantity: 1 },
          { name: 'Anti-D Reagent', quantity: 1 }
        ]
      },
      {
        name: 'Serum Electrolytes',
        description: 'Measures sodium, potassium, chloride levels.',
        fee: 1800,
        unit: 'mmol/L',
        referenceRange: 'Na+: 135-145 mmol/L, K+: 3.5-5.0 mmol/L',
        resultFormat: 'MULTI_PARAMETER',
        chemicals: [
          { name: 'Electrolyte ISE Pack', quantity: 1 }
        ]
      },
      {
        name: 'PCR Test',
        description: 'Detects genetic material using polymerase chain reaction.',
        fee: 9000,
        unit: 'Ct Value',
        referenceRange: 'Negative / Ct < 35 (positive)',
        resultFormat: 'TEXT',
        chemicals: [
          { name: 'Extraction Buffer', quantity: 0.5 },
          { name: 'PCR Master Mix', quantity: 0.02 },
          { name: 'PCR Primers', quantity: 0.01 }
        ]
      }
    ];

    for (const testType of testTypes) {
      try {
        const { chemicals, ...testData } = testType;
        
        const created = await prisma.testType.create({
          data: testData
        });
        
        console.log(`✅ Added test: ${created.name} (Fee: LKR ${created.fee})`);

        // Add chemical requirements
        for (const chem of chemicals) {
          const inventoryId = inventoryMapByName[chem.name];
          if (inventoryId) {
            await prisma.testTypeInventory.create({
              data: {
                testTypeId: created.id,
                inventoryId: inventoryId,
                quantityPerTest: chem.quantity
              }
            });
            console.log(`   ↳ Linked ${chem.name} (${chem.quantity} unit)`);
          } else {
            console.log(`   ⚠️  Chemical not found: ${chem.name}`);
          }
        }
      } catch (error) {
        console.log(`❌ Failed to add test ${testType.name}: ${error.message}`);
      }
    }

    console.log('\n✅ All items and tests added successfully!\n');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addInventoryAndTests();
