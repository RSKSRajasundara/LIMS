const { PrismaClient } = require('./src/generated/prisma');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function resetPassword() {
  try {
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await prisma.user.update({
      where: {
        email: 'newadmin@example.com'
      },
      data: {
        passwordHash: hashedPassword
      }
    });

    console.log('✅ Password reset successfully!');
    console.log('📧 Email: newadmin@example.com');
    console.log('🔑 New Password: admin123');
    console.log('');
    console.log('User details:');
    console.log('- Username:', updatedUser.username);
    console.log('- Email:', updatedUser.email);
    console.log('- Role:', updatedUser.role);

  } catch (error) {
    console.error('❌ Error resetting password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();
