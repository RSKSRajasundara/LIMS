const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        console.log('❌ Authorization failed: No user found in request');
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      console.log('🔐 Authorization check:', {
        userId: req.user.id,
        username: req.user.username,
        userRole: req.user.role,
        allowedRoles,
        isAllowed: allowedRoles.includes(req.user.role)
      });

      // Check if user's role is allowed
      if (!allowedRoles.includes(req.user.role)) {
        console.log('❌ Authorization denied: User role not in allowed roles');
        return res.status(403).json({
          success: false,
          message: `Access denied. Required roles: ${allowedRoles.join(', ')}`
        });
      }

      console.log('✅ Authorization granted');
      next();
    } catch (error) {
      console.error('Role middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Authorization error'
      });
    }
  };
};

// Specific role middlewares for common use cases
const adminOnly = authorize('ADMIN');
const technicianOrAdmin = authorize('TECHNICIAN', 'ADMIN');
const patientOrAdmin = authorize('PATIENT', 'ADMIN');
const allRoles = authorize('ADMIN', 'TECHNICIAN', 'PATIENT');

// Resource ownership check
const checkResourceOwnership = (resourceType) => {
  return async (req, res, next) => {
    try {
      const { PrismaClient } = require('../generated/prisma');
      const prisma = new PrismaClient();
      
      const resourceId = req.params.id;
      const userId = req.user.id;
      const userRole = req.user.role;

      // Admin can access everything
      if (userRole === 'ADMIN') {
        return next();
      }

      let hasAccess = false;

      switch (resourceType) {
        case 'patient':
          // Patients can only access their own records
          if (userRole === 'PATIENT') {
            const patient = await prisma.patient.findUnique({
              where: { id: resourceId },
              select: { id: true }
            });
            hasAccess = patient && patient.id === req.user.patient?.id;
          }
          break;

        case 'patientTest':
          // Patients can access their tests, technicians can access assigned tests
          const patientTest = await prisma.patientTest.findUnique({
            where: { id: resourceId },
            select: { 
              patientId: true, 
              technicianId: true 
            }
          });

          if (userRole === 'PATIENT') {
            hasAccess = patientTest && patientTest.patientId === req.user.patient?.id;
          } else if (userRole === 'TECHNICIAN') {
            hasAccess = patientTest && patientTest.technicianId === req.user.staff?.id;
          }
          break;

        case 'staff':
          // Staff can only access their own records
          if (userRole === 'TECHNICIAN') {
            hasAccess = resourceId === req.user.staff?.id;
          }
          break;

        default:
          hasAccess = false;
      }

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: Insufficient permissions for this resource'
        });
      }

      next();
    } catch (error) {
      console.error('Resource ownership check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Authorization error'
      });
    }
  };
};

module.exports = {
  authorize,
  adminOnly,
  technicianOrAdmin,
  patientOrAdmin,
  allRoles,
  checkResourceOwnership
};