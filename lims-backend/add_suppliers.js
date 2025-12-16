const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function addSuppliers() {
  try {
    console.log('🌱 Adding suppliers...\n');

    const suppliers = [
      {
        name: 'Hemas Diagnostics',
        contactPerson: 'N/A',
        email: 'contact@hemas.com',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      },
      {
        name: 'DIMO Labs',
        contactPerson: 'N/A',
        email: 'contact@dimolabs.com',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      },
      {
        name: 'Aguila Scientific',
        contactPerson: 'N/A',
        email: 'contact@aguila.com',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      },
      {
        name: 'Roche Suppliers',
        contactPerson: 'N/A',
        email: 'contact@roche.com',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      },
      {
        name: 'Access Labs',
        contactPerson: 'N/A',
        email: 'contact@accesslabs.com',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      },
      {
        name: 'Abbott Sri Lanka',
        contactPerson: 'N/A',
        email: 'contact@abbott.lk',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      },
      {
        name: 'Genetech',
        contactPerson: 'N/A',
        email: 'contact@genetech.com',
        phone: 'N/A',
        address: 'N/A',
        website: 'N/A'
      }
    ];

    for (const supplier of suppliers) {
      const created = await prisma.supplier.create({
        data: supplier
      });
      console.log(`✅ Added: ${created.name}`);
    }

    console.log('\n✅ All suppliers added!\n');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addSuppliers();
