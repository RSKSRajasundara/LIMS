const Joi = require('joi');

const updateUserSchema = {
  body: Joi.object({
    // User base fields
    role: Joi.string().valid('ADMIN', 'TECHNICIAN', 'PATIENT').optional(),
    firstName: Joi.string().min(2).max(50).optional(),
    lastName: Joi.string().min(2).max(50).optional(),
    email: Joi.string().email().optional(),
    phoneNumber: Joi.string().pattern(/^\+?[\d\s-()]+$/).optional(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').optional(),
    
    // Staff specific fields
    designation: Joi.string().max(100).optional().allow(null, ''),
    contactInfo: Joi.string().max(500).optional().allow(null, ''),
    
    // Patient specific fields
    dob: Joi.date().max('now').optional(),
    gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').optional(),
    address: Joi.string().max(500).optional(),
    medicalHistory: Joi.string().max(1000).optional().allow(null, '')
  })
};

module.exports = {
  updateUserSchema
};