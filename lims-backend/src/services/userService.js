const { PrismaClient } = require('../generated/prisma');
const bcrypt = require('bcrypt');
const idGenerator = require('./idGeneratorService');

const prisma = new PrismaClient();

// Placeholder function for password hashing
const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

// Create Staff user (Admin or Technician)
const createStaff = async (userData) => {
  const { 
    username, 
    password, 
    role, 
    firstName, 
    lastName, 
    email, 
    phoneNumber,
    designation,
    contactInfo 
  } = userData;

  try {
    // Check if username or email already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      throw new Error('Username or email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user and staff in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          username,
          passwordHash: hashedPassword,
          role,
          firstName,
          lastName,
          email,
          phoneNumber,
          status: 'ACTIVE'
        }
      });

      // Generate custom staff ID based on role
      let staffId;
      if (role === 'ADMIN') {
        staffId = await idGenerator.generateAdminId(); // AD-00001
      } else {
        staffId = await idGenerator.generateTechnicianId(); // TC-00001
      }

      // Create staff using the user's id
      const staff = await tx.staff.create({
        data: {
          id: user.id,  // Use the user's id as the staff's id
          staffId,
          designation: designation || 'Not Specified', // designation is required
          contactInfo: contactInfo || null
        }
      });

      console.log(`✅ Staff created with ID: ${staffId} for user: ${user.id}`);

      return { user, staff };
    });

    // Return user without password hash
    const { passwordHash, ...userWithoutPassword } = result.user;
    return {
      ...userWithoutPassword,
      staff: result.staff
    };

  } catch (error) {
    throw new Error(`Failed to create staff: ${error.message}`);
  }
};

// Get Staff by ID
const getStaffById = async (staffId) => {
  try {
    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            role: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            status: true,
            createdAt: true,
            updatedAt: true
          }
        },
        schedules: true  // Changed from 'schedule' to 'schedules'
      }
    });

    if (!staff) {
      throw new Error('Staff member not found');
    }

    return staff;

  } catch (error) {
    throw new Error(`Failed to get staff: ${error.message}`);
  }
};

// Update Staff
const updateStaff = async (staffId, updateData) => {
  const {
    role,
    firstName,
    lastName,
    email,
    phoneNumber,
    designation,
    contactInfo,
    status
  } = updateData;

  try {
    const existingStaff = await prisma.staff.findUnique({
      where: { id: staffId },
      include: { user: true }
    });

    if (!existingStaff) {
      throw new Error('Staff member not found');
    }

    // Check if email is being changed and already exists
    if (email && email !== existingStaff.user.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email,
          id: { not: existingStaff.id }  // Changed from existingStaff.userId to existingStaff.id
        }
      });

      if (existingEmail) {
        throw new Error('Email already exists');
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update user
      const updatedUser = await tx.user.update({
        where: { id: existingStaff.id },  // Changed from existingStaff.userId to existingStaff.id
        data: {
          ...(role && { role }),
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(email && { email }),
          ...(phoneNumber && { phoneNumber }),
          ...(status && { status })
        },
        select: {
          id: true,
          username: true,
          role: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      // Update staff
      const updatedStaff = await tx.staff.update({
        where: { id: staffId },
        data: {
          ...(designation !== undefined && { designation }),
          ...(contactInfo !== undefined && { contactInfo })
        }
      });

      return { user: updatedUser, staff: updatedStaff };
    });

    return {
      ...result.user,
      staff: result.staff
    };

  } catch (error) {
    throw new Error(`Failed to update staff: ${error.message}`);
  }
};

// Toggle User Status
const toggleUserStatus = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status: newStatus },
      select: {
        id: true,
        username: true,
        role: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        status: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return updatedUser;

  } catch (error) {
    throw new Error(`Failed to toggle user status: ${error.message}`);
  }
};

// Get User by ID
const getUserById = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        role: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        staff: {
          select: {
            designation: true,
            contactInfo: true
          }
        },
        patient: {
          select: {
            dob: true,
            gender: true,
            address: true,
            medicalHistory: true
          }
        }
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;

  } catch (error) {
    console.error('getUserById error:', error);
    throw new Error(`Failed to get user: ${error.message}`);
  }
};


// Get All Users
const getAllUsers = async (filters = {}) => {
  const { role, status, search, page = 1, limit = 10 } = filters;

  try {
    const where = {};
    if (role) where.role = role;
    if (status) where.status = status;

    // Add search functionality
    if (search && search.trim()) {
      const searchTerm = search.trim();
      where.OR = [
        { username: { contains: searchTerm, mode: 'insensitive' } },
        { firstName: { contains: searchTerm, mode: 'insensitive' } },
        { lastName: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { phoneNumber: { contains: searchTerm, mode: 'insensitive' } }
      ];
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          username: true,
          role: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          patient: {
            select: {
              patientId: true
            }
          },
          staff: {
            select: {
              staffId: true
            }
          }
        },
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    return {
      users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };

  } catch (error) {
    throw new Error(`Failed to get users: ${error.message}`);
  }
};

// Get All Staff
const getAllStaff = async (filters = {}) => {
  const { page = 1, limit = 10 } = filters;

  try {
    const skip = (page - 1) * limit;

    const [staff, total] = await Promise.all([
      prisma.staff.findMany({
        include: {
          user: {
            select: {
              id: true,
              username: true,
              role: true,
              firstName: true,
              lastName: true,
              email: true,
              phoneNumber: true,
              status: true,
              createdAt: true,
              updatedAt: true
            }
          }
        },
        skip,
        take: parseInt(limit),
        orderBy: { user: { createdAt: 'desc' } }
      }),
      prisma.staff.count()
    ]);

    return {
      staff,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };

  } catch (error) {
    throw new Error(`Failed to get staff: ${error.message}`);
  }
};

// Register Patient
const registerPatient = async (userData) => {
  const {
    username,
    password,
    firstName,
    lastName,
    email,
    phoneNumber,
    dob,
    gender,
    address,
    medicalHistory
  } = userData;

  try {
    // Check if username or email already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      throw new Error('Username or email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user and patient in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          username,
          passwordHash: hashedPassword,
          role: 'PATIENT',
          firstName,
          lastName,
          email,
          phoneNumber,
          status: 'ACTIVE'
        }
      });

      // Generate unique patient ID
      let patientId;
      let attempts = 0;
      const maxAttempts = 20;
      
      while (attempts < maxAttempts) {
        // Get all patients
        const allPatients = await tx.patient.findMany({
          select: {
            patientId: true
          }
        });

        // Find the highest patient number
        let nextNumber = 1;
        if (allPatients.length > 0) {
          const patientNumbers = allPatients
            .map(p => {
              if (p.patientId && p.patientId.startsWith('PT')) {
                const num = parseInt(p.patientId.substring(2));
                return isNaN(num) ? 0 : num;
              }
              return 0;
            })
            .filter(n => n > 0);
          
          if (patientNumbers.length > 0) {
            nextNumber = Math.max(...patientNumbers) + 1;
          }
        }

        patientId = `PT${String(nextNumber).padStart(4, '0')}`;
        
        // Check if this ID already exists (race condition safety)
        const existing = await tx.patient.findUnique({
          where: { patientId }
        });
        
        if (!existing) break; // Unique ID found
        
        attempts++;
        // Wait a tiny bit before retrying
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      
      if (attempts === maxAttempts) {
        throw new Error('Failed to generate unique patient ID after multiple attempts');
      }

      // Auto-generate address if not provided
      const finalAddress = address || `Not Provided`;

      // Create patient using the user's id
      const patient = await tx.patient.create({
        data: {
          id: user.id,  // Use the user's id as the patient's id
          patientId,
          dob: new Date(dob),
          gender,
          address: finalAddress,
          medicalHistory: medicalHistory || null
        }
      });

      console.log(`✅ Patient created with ID: ${patientId} for user: ${user.id}`);

      return { user, patient };
    });

    // Return user without password hash
    const { passwordHash, ...userWithoutPassword } = result.user;
    return {
      ...userWithoutPassword,
      patient: result.patient
    };

  } catch (error) {
    throw new Error(`Failed to register patient: ${error.message}`);
  }
};

// Get Logged In User
const getLoggedInUser = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        staff: {
          include: {
            schedules: true  // Changed from 'schedule' to 'schedules'
          }
        },
        patient: true
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Remove password hash from response
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;

  } catch (error) {
    throw new Error(`Failed to get user profile: ${error.message}`);
  }
};

// Update My Profile
const updateMyProfile = async (userId, updateData) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        staff: true,
        patient: true
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      // Patient specific fields
      address,
      medicalHistory,
      // Staff specific fields
      designation,
      contactInfo
    } = updateData;

    // Check if email is being changed and already exists
    if (email && email !== user.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email,
          id: { not: userId }
        }
      });

      if (existingEmail) {
        throw new Error('Email already exists');
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update user
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(email && { email }),
          ...(phoneNumber && { phoneNumber })
        },
        select: {
          id: true,
          username: true,
          role: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      let updatedProfile = null;

      // Update role-specific profile
      if (user.patient) {
        updatedProfile = await tx.patient.update({
          where: { id: user.patient.id },
          data: {
            ...(address && { address }),
            ...(medicalHistory !== undefined && { medicalHistory })
          }
        });
      } else if (user.staff) {
        updatedProfile = await tx.staff.update({
          where: { id: user.staff.id },
          data: {
            ...(designation !== undefined && { designation }),
            ...(contactInfo !== undefined && { contactInfo })
          }
        });
      }

      return { user: updatedUser, profile: updatedProfile };
    });

    return {
      ...result.user,
      [user.patient ? 'patient' : 'staff']: result.profile
    };

  } catch (error) {
    throw new Error(`Failed to update profile: ${error.message}`);
  }
};

// Update Any User (Admin only)
const updateUser = async (userId, updateData) => {
  const {
    role,
    firstName,
    lastName,
    email,
    phoneNumber,
    status,
    // Staff specific fields
    designation,
    contactInfo,
    // Patient specific fields
    dob,
    gender,
    address,
    medicalHistory
  } = updateData;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { 
        staff: true,
        patient: true
      }
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Check if email is being changed and already exists
    if (email && email !== existingUser.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email,
          id: { not: userId }
        }
      });

      if (existingEmail) {
        throw new Error('Email already exists');
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update user base information
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          ...(role && { role }),
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(email && { email }),
          ...(phoneNumber && { phoneNumber }),
          ...(status && { status })
        },
        select: {
          id: true,
          username: true,
          role: true,
          firstName: true,
          lastName: true,
          email: true,
          phoneNumber: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      let updatedProfile = null;

      // Update role-specific information
      if (existingUser.staff) {
        updatedProfile = await tx.staff.update({
          where: { id: userId },
          data: {
            ...(designation !== undefined && { designation }),
            ...(contactInfo !== undefined && { contactInfo })
          }
        });
      } else if (existingUser.patient) {
        updatedProfile = await tx.patient.update({
          where: { id: userId },
          data: {
            ...(dob && { dob: new Date(dob) }),
            ...(gender && { gender }),
            ...(address && { address }),
            ...(medicalHistory !== undefined && { medicalHistory })
          }
        });
      }

      return { user: updatedUser, profile: updatedProfile };
    });

    return {
      ...result.user,
      [existingUser.staff ? 'staff' : existingUser.patient ? 'patient' : null]: result.profile
    };

  } catch (error) {
    throw new Error(`Failed to update user: ${error.message}`);
  }
};


// Delete User
const deleteUser = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        staff: true,
        patient: true
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Delete user and related records in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Delete related records first due to foreign key constraints
      if (user.staff) {
        // Delete staff schedules if any
        await tx.schedule.deleteMany({
          where: { staffId: user.staff.id }
        });
        
        // Delete staff record
        await tx.staff.delete({
          where: { id: user.staff.id }
        });
      }

      if (user.patient) {
        // Get all patient tests to handle related records
        const patientTests = await tx.patientTest.findMany({
          where: { patientId: user.patient.id },
          select: { id: true }
        });

        const testIds = patientTests.map(test => test.id);

        // Delete inventory usages for patient tests
        if (testIds.length > 0) {
          await tx.inventoryUsage.deleteMany({
            where: { patientTestId: { in: testIds } }
          });

          // Delete payments for patient tests
          await tx.payment.deleteMany({
            where: { patientTestId: { in: testIds } }
          });

          // Delete refunds (if any are directly related to patient)
          await tx.refund.deleteMany({
            where: { 
              payment: {
                patientTestId: { in: testIds }
              }
            }
          });
        }

        // Delete patient tests
        await tx.patientTest.deleteMany({
          where: { patientId: user.patient.id }
        });

        // Delete samples
        await tx.sample.deleteMany({
          where: { patientId: user.patient.id }
        });
        
        // Delete patient record
        await tx.patient.delete({
          where: { id: user.patient.id }
        });
      }

      // Delete user notifications
      await tx.notification.deleteMany({
        where: { userId: userId }
      });

      // Delete audit logs for this user (optional - you may want to keep these)
      // await tx.auditLog.deleteMany({
      //   where: { userId: userId }
      // });

      // Finally delete the user
      const deletedUser = await tx.user.delete({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          role: true,
          firstName: true,
          lastName: true,
          email: true
        }
      });

      return deletedUser;
    });

    return result;

  } catch (error) {
    throw new Error(`Failed to delete user: ${error.message}`);
  }
};

// Get All Patients
const getAllPatients = async () => {
  try {
    const patients = await prisma.patient.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true,
            status: true,
            createdAt: true,
            updatedAt: true
          }
        }
      },
      orderBy: { 
        user: { 
          createdAt: 'desc' 
        } 
      }
    });

    return patients;

  } catch (error) {
    throw new Error(`Failed to get patients: ${error.message}`);
  }
};

module.exports = {
  createStaff,
  getStaffById,
  updateStaff, 
  updateUser,  
  toggleUserStatus,
  getUserById,
  getAllUsers,
  getAllStaff,
  getAllPatients, // Add this line
  registerPatient,
  getLoggedInUser,
  updateMyProfile,
  deleteUser
};