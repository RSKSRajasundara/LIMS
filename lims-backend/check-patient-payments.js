const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function checkPayments() {
  try {
    console.log('Connecting to database...');
    
    // Find the patient for "prabashwari kavindi"
    const patient = await prisma.patient.findFirst({
      where: {
        user: {
          firstName: {
            contains: 'prabashwari',
            mode: 'insensitive'
          }
        }
      },
      include: {
        user: true
      }
    });

    if (!patient) {
      console.log('Patient not found');
      return;
    }

    console.log(`\nPatient: ${patient.user.firstName} ${patient.user.lastName}`);
    console.log(`Patient ID: ${patient.id}`);

    // Find all payments for this patient
    const payments = await prisma.payment.findMany({
      where: {
        patientId: patient.id
      },
      include: {
        patientTest: {
          include: {
            testType: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`\nTotal payments found: ${payments.length}`);
    
    payments.forEach((payment, index) => {
      console.log(`\n${index + 1}. Payment ID: ${payment.id}`);
      console.log(`   Test: ${payment.patientTest?.testType?.name || 'N/A'}`);
      console.log(`   Amount: LKR ${payment.amount}`);
      console.log(`   Status: ${payment.status}`);
      console.log(`   Method: ${payment.paymentMethod}`);
      console.log(`   Date: ${payment.createdAt}`);
    });

    // Check payment status distribution
    const statusCount = await prisma.payment.groupBy({
      by: ['status'],
      where: {
        patientId: patient.id
      },
      _count: true
    });

    console.log('\nPayment Status Distribution:');
    statusCount.forEach(stat => {
      console.log(`  ${stat.status}: ${stat._count}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPayments();
