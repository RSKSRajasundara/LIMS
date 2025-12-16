const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('../generated/prisma');
const idGenerator = require('./idGeneratorService');

const prisma = new PrismaClient();

class AuthService {
  // Generate JWT Token
  generateToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
  }

  // Check if user exists
  async checkUserExists(username, email) {
    return await prisma.user.findFirst({
      where: {
        OR: [
          { 
            username: {
              equals: username,
              mode: 'insensitive'
            }
          },
          { 
            email: {
              equals: email,
              mode: 'insensitive'
            }
          }
        ]
      }
    });
  }

  // Hash password
  async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  // Register user
  async registerUser(userData) {
    const {
      username, password, role, firstName, lastName, email, phoneNumber,
      dob, gender, address, medicalHistory, designation, contactInfo
    } = userData;

    // Check if user exists
    const existingUser = await this.checkUserExists(username, email);
    if (existingUser) {
      throw new Error('User with this username or email already exists');
    }

    // Hash password
    const passwordHash = await this.hashPassword(password);

    // Create user with transaction
    const user = await prisma.$transaction(async (tx) => {
      // Create base user
      const newUser = await tx.user.create({
        data: {
          username,
          passwordHash,
          role,
          firstName,
          lastName,
          email,
          phoneNumber,
          status: 'ACTIVE'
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
          createdAt: true
        }
      });

      // Create Patient record if role is PATIENT
      if (role === 'PATIENT') {
        const patientId = await idGenerator.generatePatientId(); // PT-00001
        await tx.patient.create({
          data: {
            id: newUser.id,
            patientId,
            dob: new Date(dob),
            gender,
            address,
            medicalHistory: medicalHistory || null
          }
        });
      }

      // Create Staff record if role is TECHNICIAN or ADMIN
      if (role === 'TECHNICIAN' || role === 'ADMIN') {
        let staffId;
        if (role === 'ADMIN') {
          staffId = await idGenerator.generateAdminId(); // AD-00001
        } else {
          staffId = await idGenerator.generateTechnicianId(); // TC-00001
        }
        
        await tx.staff.create({
          data: {
            id: newUser.id,
            staffId,
            designation: designation || role,
            contactInfo: contactInfo || null
          }
        });
      }

      return newUser;
    });

    return {
      user,
      token: this.generateToken(user.id)
    };
  }

  // Authenticate user
  async authenticateUser(username, password) {
    // Find user with related data (case-insensitive username)
    const user = await prisma.user.findFirst({
      where: { 
        username: {
          equals: username,
          mode: 'insensitive'
        }
      },
      include: {
        patient: true,
        staff: {
          include: {
            schedules: true
          }
        }
      }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (user.status === 'INACTIVE') {
      throw new Error('Account is inactive. Please contact administrator.');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Check staff schedule if technician
    if (user.role === 'TECHNICIAN' && user.staff) {
      const now = new Date();
      const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
      
      const todaySchedule = user.staff.schedules.find(schedule => 
        schedule.dayOfWeek === currentDay
      );

      if (!todaySchedule) {
        console.log(`Technician ${username} logged in outside scheduled hours`);
      }
    }

    // Remove sensitive data
    const { passwordHash, ...userResponse } = user;

    return {
      user: userResponse,
      token: this.generateToken(user.id)
    };
  }

  // Get user profile
  async getUserProfile(userId) {
    return await prisma.user.findUnique({
      where: { id: userId },
      include: {
        patient: true,
        staff: {
          include: {
            schedules: true
          }
        }
      },
      omit: {
        passwordHash: true
      }
    });
  }

  // Change password
  async changePassword(userId, currentPassword, newPassword) {
    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true }
    });

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password and update
    const newPasswordHash = await this.hashPassword(newPassword);
    
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash }
    });

    return { message: 'Password changed successfully' };
  }
}

module.exports = new AuthService();