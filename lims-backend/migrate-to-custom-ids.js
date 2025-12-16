const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function updateExistingIds() {
  console.log('Starting ID migration...\n');

  try {
    // First, create the id_counters table
    console.log('Creating id_counters table...');
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS id_counters (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        entity_type VARCHAR(50) UNIQUE NOT NULL,
        last_number INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Table created\n');

    // Initialize counters
    await prisma.$executeRawUnsafe(`INSERT INTO id_counters (entity_type, last_number) VALUES ('patient', 0) ON CONFLICT (entity_type) DO NOTHING`);
    await prisma.$executeRawUnsafe(`INSERT INTO id_counters (entity_type, last_number) VALUES ('admin', 0) ON CONFLICT (entity_type) DO NOTHING`);
    await prisma.$executeRawUnsafe(`INSERT INTO id_counters (entity_type, last_number) VALUES ('technician', 0) ON CONFLICT (entity_type) DO NOTHING`);

    // Update Patients
    console.log('Updating Patient IDs...');
    const patients = await prisma.patient.findMany({
      include: { user: true },
      orderBy: { user: { createdAt: 'asc' } }
    });

    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const newId = `PT-${String(i + 1).padStart(5, '0')}`;
      
      await prisma.patient.update({
        where: { id: patient.id },
        data: { patientId: newId }
      });
      
      console.log(`  ${patient.user.firstName} ${patient.user.lastName}: ${patient.patientId} → ${newId}`);
    }
    
    // Update counter
    await prisma.$executeRawUnsafe(`UPDATE id_counters SET last_number = ${patients.length} WHERE entity_type = 'patient'`);
    console.log(`✓ Updated ${patients.length} patient(s)\n`);

    // Update Staff
    console.log('Updating Staff IDs...');
    const staff = await prisma.staff.findMany({
      include: { user: true },
      orderBy: { user: { createdAt: 'asc' } }
    });

    let adminCount = 0;
    let techCount = 0;

    for (const s of staff) {
      let newId;
      if (s.user.role === 'ADMIN') {
        adminCount++;
        newId = `AD-${String(adminCount).padStart(5, '0')}`;
      } else {
        techCount++;
        newId = `TC-${String(techCount).padStart(5, '0')}`;
      }
      
      await prisma.staff.update({
        where: { id: s.id },
        data: { staffId: newId }
      });
      
      console.log(`  ${s.user.firstName} ${s.user.lastName} (${s.user.role}): ${s.staffId} → ${newId}`);
    }
    
    // Update counters
    await prisma.$executeRawUnsafe(`UPDATE id_counters SET last_number = ${adminCount} WHERE entity_type = 'admin'`);
    await prisma.$executeRawUnsafe(`UPDATE id_counters SET last_number = ${techCount} WHERE entity_type = 'technician'`);
    console.log(`✓ Updated ${staff.length} staff member(s) (${adminCount} admins, ${techCount} technicians)\n`);

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateExistingIds();
