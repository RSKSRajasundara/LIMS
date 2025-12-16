const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function getUserInfo() {
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: 'newadmin@example.com'
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        status: true
      }
    });

    console.log('📋 User Information:');
    console.log('════════════════════════════════════════');
    console.log('👤 Username:', user.username);
    console.log('📧 Email:', user.email);
    console.log('🔑 Password: admin123');
    console.log('👔 Role:', user.role);
    console.log('📛 Name:', user.firstName, user.lastName);
    console.log('✅ Status:', user.status);
    console.log('════════════════════════════════════════');
    console.log('');
    console.log('💡 Try logging in with:');
    console.log('   Username:', user.username);
    console.log('   Password: admin123');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

getUserInfo();
