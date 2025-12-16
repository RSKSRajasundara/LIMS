const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function addPaymentsForExistingTests() {
  try {
    console.log('Connecting to database...');
    
    // Find all patient tests that don't have payments
    const testsWithoutPayments = await prisma.patientTest.findMany({
      where: {
        payment: null
      },
      include: {
        testType: true,
        patient: {
          include: {
            user: true
          }
        }
      }
    });

    console.log(`\nFound ${testsWithoutPayments.length} test(s) without payments:`);

    if (testsWithoutPayments.length === 0) {
      console.log('No tests need payment records.');
      return;
    }

    // Create payment records for each test
    let created = 0;
    for (const test of testsWithoutPayments) {
      console.log(`\nCreating payment for:`);
      console.log(`  Test ID: ${test.id.substring(0, 8)}`);
      console.log(`  Patient: ${test.patient.user.firstName} ${test.patient.user.lastName}`);
      console.log(`  Test: ${test.testType.name}`);
      console.log(`  Amount: LKR ${test.testType.fee}`);

      const payment = await prisma.payment.create({
        data: {
          patientId: test.patientId,
          patientTestId: test.id,
          amount: test.testType.fee,
          status: 'COMPLETED',
          paymentMethod: 'CASH',
          notes: `Payment for ${test.testType.name} test`,
          createdAt: test.createdAt // Use the same date as test creation
        }
      });

      console.log(`  ✓ Payment created: ${payment.id.substring(0, 8)}`);
      created++;
    }

    console.log(`\n✅ Successfully created ${created} payment record(s).`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addPaymentsForExistingTests();
