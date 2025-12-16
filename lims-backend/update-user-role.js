const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function updateUserRole() {
  try {
    // Update user with email newadmin@example.com to ADMIN role
    const updatedUser = await prisma.user.updateMany({
      where: {
        email: 'newadmin@example.com'
      },
      data: {
        role: 'ADMIN'
      }
    });

    console.log('✅ User role updated successfully:', updatedUser);

    // Verify the update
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
        lastName: true
      }
    });

    console.log('✅ Updated user details:', user);

  } catch (error) {
    console.error('❌ Error updating user role:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateUserRole();
