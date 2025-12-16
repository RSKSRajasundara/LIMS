const { PrismaClient } = require('../src/generated/prisma');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create admin user
  const password = 'admin123'; // Default password
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@example.com',
      phoneNumber: '1234567890',
      status: 'ACTIVE'
    }
  });
  console.log('✅ Created admin user:', admin.username);

  // Create suppliers
  const suppliers = await Promise.all([
    prisma.supplier.upsert({
      where: { name: 'Sigma-Aldrich' },
      update: {},
      create: {
        name: 'Sigma-Aldrich',
        contactPerson: 'John Smith',
        email: 'sales@sigmaaldrich.com',
        phone: '+1-800-325-3010',
        address: '3050 Spruce St, St. Louis, MO 63103, USA',
        website: 'https://www.sigmaaldrich.com'
      }
    }),
    prisma.supplier.upsert({
      where: { name: 'Thermo Fisher Scientific' },
      update: {},
      create: {
        name: 'Thermo Fisher Scientific',
        contactPerson: 'Jane Doe',
        email: 'customer.service@thermofisher.com',
        phone: '+1-800-678-5599',
        address: '168 Third Avenue, Waltham, MA 02451, USA',
        website: 'https://www.thermofisher.com'
      }
    }),
    prisma.supplier.upsert({
      where: { name: 'Bio-Rad Laboratories' },
      update: {},
      create: {
        name: 'Bio-Rad Laboratories',
        contactPerson: 'Robert Johnson',
        email: 'support@bio-rad.com',
        phone: '+1-800-424-6723',
        address: '1000 Alfred Nobel Drive, Hercules, CA 94547, USA',
        website: 'https://www.bio-rad.com'
      }
    })
  ]);
  console.log(`✅ Created ${suppliers.length} suppliers`);

  // Create inventory items (common medical lab chemicals and consumables)
  const inventoryItems = [
    // Chemicals & Reagents
    {
      itemCode: 'CHEM-001',
      name: 'Sodium Chloride (NaCl)',
      description: 'ACS reagent grade, ≥99.0%',
      category: 'CHEMICAL',
      manufacturer: 'Sigma-Aldrich',
      catalogNumber: 'S9888-500G',
      lotNumber: 'SLCF1234',
      quantity: 2500,
      unit: 'g',
      minimumStock: 500,
      reorderLevel: 1000,
      unitPrice: 45.50,
      supplierId: suppliers[0].id,
      purchaseDate: new Date('2024-09-15'),
      expiryDate: new Date('2026-09-15'),
      storageLocation: 'Room 101, Shelf A3',
      storageConditions: 'Room temperature, dry place'
    },
    {
      itemCode: 'CHEM-002',
      name: 'Hydrochloric Acid (HCl)',
      description: '37% concentration, ACS reagent',
      category: 'CHEMICAL',
      manufacturer: 'Sigma-Aldrich',
      catalogNumber: 'H1758-500ML',
      lotNumber: 'SLCF5678',
      quantity: 1000,
      unit: 'mL',
      minimumStock: 200,
      reorderLevel: 500,
      unitPrice: 62.00,
      supplierId: suppliers[0].id,
      purchaseDate: new Date('2024-08-20'),
      expiryDate: new Date('2026-08-20'),
      storageLocation: 'Acid Cabinet, Room 102',
      storageConditions: 'Cool, well-ventilated area, away from bases'
    },
    {
      itemCode: 'REAG-001',
      name: 'Glucose Oxidase Reagent',
      description: 'For glucose determination',
      category: 'REAGENT',
      manufacturer: 'Thermo Fisher Scientific',
      catalogNumber: 'TR1001-100ML',
      lotNumber: 'LOT98765',
      quantity: 500,
      unit: 'mL',
      minimumStock: 100,
      reorderLevel: 250,
      unitPrice: 125.00,
      supplierId: suppliers[1].id,
      purchaseDate: new Date('2024-10-01'),
      expiryDate: new Date('2025-04-01'),
      storageLocation: 'Refrigerator R1, Shelf 2',
      storageConditions: '2-8°C, protect from light'
    },
    {
      itemCode: 'REAG-002',
      name: 'Hemoglobin Reagent Kit',
      description: 'Cyanmethemoglobin method',
      category: 'REAGENT',
      manufacturer: 'Bio-Rad Laboratories',
      catalogNumber: 'HB-KIT-250',
      lotNumber: 'BR2024-10',
      quantity: 250,
      unit: 'tests',
      minimumStock: 50,
      reorderLevel: 100,
      unitPrice: 280.00,
      supplierId: suppliers[2].id,
      purchaseDate: new Date('2024-09-25'),
      expiryDate: new Date('2025-03-25'),
      storageLocation: 'Refrigerator R2, Shelf 1',
      storageConditions: '2-8°C'
    },
    {
      itemCode: 'REAG-003',
      name: 'Creatinine Reagent',
      description: 'Jaffé reaction method',
      category: 'REAGENT',
      manufacturer: 'Thermo Fisher Scientific',
      catalogNumber: 'CREAT-500',
      lotNumber: 'TF-2024-09',
      quantity: 800,
      unit: 'mL',
      minimumStock: 150,
      reorderLevel: 300,
      unitPrice: 95.00,
      supplierId: suppliers[1].id,
      purchaseDate: new Date('2024-10-05'),
      expiryDate: new Date('2025-10-05'),
      storageLocation: 'Room 101, Shelf B2',
      storageConditions: 'Room temperature'
    },
    // Test Kits
    {
      itemCode: 'KIT-001',
      name: 'Complete Blood Count (CBC) Test Kit',
      description: 'Automated hematology analyzer reagent kit',
      category: 'TEST_KIT',
      manufacturer: 'Bio-Rad Laboratories',
      catalogNumber: 'CBC-AUTO-1000',
      lotNumber: 'BR-CBC-2024',
      quantity: 500,
      unit: 'tests',
      minimumStock: 100,
      reorderLevel: 200,
      unitPrice: 450.00,
      supplierId: suppliers[2].id,
      purchaseDate: new Date('2024-09-10'),
      expiryDate: new Date('2025-09-10'),
      storageLocation: 'Refrigerator R3, Shelf 1',
      storageConditions: '2-8°C'
    },
    {
      itemCode: 'KIT-002',
      name: 'Liver Function Test (LFT) Kit',
      description: 'Includes ALT, AST, ALP, Bilirubin reagents',
      category: 'TEST_KIT',
      manufacturer: 'Thermo Fisher Scientific',
      catalogNumber: 'LFT-COMP-500',
      lotNumber: 'TF-LFT-24',
      quantity: 300,
      unit: 'tests',
      minimumStock: 50,
      reorderLevel: 150,
      unitPrice: 380.00,
      supplierId: suppliers[1].id,
      purchaseDate: new Date('2024-10-01'),
      expiryDate: new Date('2025-04-01'),
      storageLocation: 'Refrigerator R2, Shelf 3',
      storageConditions: '2-8°C'
    },
    // Consumables
    {
      itemCode: 'CONS-001',
      name: 'Blood Collection Tubes (EDTA)',
      description: 'Lavender top, 5mL, K2EDTA anticoagulant',
      category: 'CONSUMABLE',
      manufacturer: 'BD Vacutainer',
      catalogNumber: 'BD-367841',
      lotNumber: 'BD-2024-08',
      quantity: 5000,
      unit: 'tubes',
      minimumStock: 1000,
      reorderLevel: 2000,
      unitPrice: 0.45,
      supplierId: suppliers[1].id,
      purchaseDate: new Date('2024-09-01'),
      expiryDate: new Date('2026-09-01'),
      storageLocation: 'Storage Room, Cabinet C',
      storageConditions: 'Room temperature'
    },
    {
      itemCode: 'CONS-002',
      name: 'Pipette Tips (1000μL)',
      description: 'Sterile, filtered, low retention',
      category: 'CONSUMABLE',
      manufacturer: 'Eppendorf',
      catalogNumber: 'EP-022491555',
      lotNumber: 'EP-2024-10',
      quantity: 10000,
      unit: 'tips',
      minimumStock: 2000,
      reorderLevel: 5000,
      unitPrice: 0.08,
      supplierId: suppliers[0].id,
      purchaseDate: new Date('2024-10-01'),
      expiryDate: new Date('2027-10-01'),
      storageLocation: 'Lab Bench Drawer 1',
      storageConditions: 'Room temperature, dry'
    },
    {
      itemCode: 'CONS-003',
      name: 'Microscope Slides',
      description: 'Pre-cleaned, 75x25mm, frosted end',
      category: 'CONSUMABLE',
      manufacturer: 'Thermo Fisher Scientific',
      catalogNumber: 'TF-12-550-15',
      lotNumber: 'TF-SLIDE-24',
      quantity: 2000,
      unit: 'slides',
      minimumStock: 500,
      reorderLevel: 1000,
      unitPrice: 0.12,
      supplierId: suppliers[1].id,
      purchaseDate: new Date('2024-09-20'),
      expiryDate: new Date('2029-09-20'),
      storageLocation: 'Storage Room, Shelf D1',
      storageConditions: 'Room temperature, dry'
    },
    {
      itemCode: 'CONS-004',
      name: 'Gloves - Nitrile (Medium)',
      description: 'Powder-free, latex-free, 100/box',
      category: 'CONSUMABLE',
      manufacturer: 'Kimberly-Clark',
      catalogNumber: 'KC-55082',
      lotNumber: 'KC-2024-09',
      quantity: 50,
      unit: 'boxes',
      minimumStock: 10,
      reorderLevel: 20,
      unitPrice: 12.50,
      supplierId: suppliers[0].id,
      purchaseDate: new Date('2024-09-15'),
      expiryDate: new Date('2027-09-15'),
      storageLocation: 'PPE Storage',
      storageConditions: 'Cool, dry place'
    }
  ];

  for (const item of inventoryItems) {
    await prisma.inventory.upsert({
      where: { itemCode: item.itemCode },
      update: {},
      create: item
    });
  }
  console.log(`✅ Created ${inventoryItems.length} inventory items`);

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });