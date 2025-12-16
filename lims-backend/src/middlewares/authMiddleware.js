const jwt = require('jsonwebtoken');
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

const authenticateToken = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        role: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        staff: {
          select: {
            id: true,
            staffId: true,
            designation: true,
            schedule: true
          }
        },
        patient: {
          select: {
            id: true,
            patientId: true
          }
        }
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.status === 'INACTIVE') {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive'
      });
    }

    // Schedule validation disabled - technicians can access anytime
    /*
    if (user.role === 'TECHNICIAN' && user.staff) {
      const isWithinSchedule = await checkStaffSchedule(user.staff);
      const adminOverride = (req.body && req.body.adminOverride) || (req.query && req.query.adminOverride);
      
      if (!isWithinSchedule && !adminOverride) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: Outside scheduled work hours'
        });
      }
    }
    */

    // Attach user to request object
    req.user = user;
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

// Helper function to check staff schedule
const checkStaffSchedule = async (staff) => {
  try {
    const now = new Date();
    const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    const currentTime = now.toTimeString().slice(0, 8); // HH:mm:ss format

    // Get staff schedule for current day
    const schedule = await prisma.schedule.findFirst({
      where: {
        staffId: staff.id,
        dayOfWeek: currentDay
      }
    });

    if (!schedule) {
      return false; // No schedule found for today
    }

    // Check if current time is within scheduled hours
    const startTime = schedule.startTime.toTimeString().slice(0, 8);
    const endTime = schedule.endTime.toTimeString().slice(0, 8);

    return currentTime >= startTime && currentTime <= endTime;

  } catch (error) {
    console.error('Schedule check error:', error);
    return false;
  }
};

module.exports = {
  authenticateToken,
  checkStaffSchedule
};