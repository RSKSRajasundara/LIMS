const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function deletePendingPayments() {
  try {
    console.log('Connecting to database...');
    
    // Find all pending payments
    const pendingPayments = await prisma.payment.findMany({
      where: {
        status: 'PENDING'
      },
      include: {
        patient: {
          include: {
            user: true
          }
        },
        patientTest: {
          include: {
            testType: true
          }
        }
      }
    });

    console.log(`\nFound ${pendingPayments.length} pending payment(s):`);
    pendingPayments.forEach((payment, index) => {
      console.log(`\n${index + 1}. Payment ID: ${payment.id}`);
      console.log(`   Patient: ${payment.patient?.user?.firstName} ${payment.patient?.user?.lastName}`);
      console.log(`   Test: ${payment.patientTest?.testType?.name || 'N/A'}`);
      console.log(`   Amount: LKR ${payment.amount}`);
      console.log(`   Date: ${payment.createdAt}`);
    });

    if (pendingPayments.length === 0) {
      console.log('\nNo pending payments found.');
      return;
    }

    // Delete pending payments
    const result = await prisma.payment.deleteMany({
      where: {
        status: 'PENDING'
      }
    });

    console.log(`\n✓ Successfully deleted ${result.count} pending payment(s).`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

deletePendingPayments();
