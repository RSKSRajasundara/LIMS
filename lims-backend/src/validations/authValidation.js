const Joi = require('joi');

const registerSchema = {
  body: Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    password: Joi.string()
      .min(8)
      .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])'))
      .required()
      .messages({
        'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
      }),
    role: Joi.string().valid('ADMIN', 'PATIENT', 'TECHNICIAN').required(),
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    phoneNumber: Joi.string().pattern(/^[+]?[\d\s\-\(\)]+$/).required(),
    
    // Conditional fields for PATIENT
    dob: Joi.when('role', {
      is: 'PATIENT',
      then: Joi.date().max('now').required(),
      otherwise: Joi.forbidden()
    }),
    gender: Joi.when('role', {
      is: 'PATIENT',
      then: Joi.string().valid('MALE', 'FEMALE', 'OTHER').required(),
      otherwise: Joi.forbidden()
    }),
    address: Joi.when('role', {
      is: 'PATIENT',
      then: Joi.string().required(),
      otherwise: Joi.forbidden()
    }),
    medicalHistory: Joi.when('role', {
      is: 'PATIENT',
      then: Joi.string().optional(),
      otherwise: Joi.forbidden()
    }),

    // Conditional fields for TECHNICIAN/ADMIN
    designation: Joi.when('role', {
      is: Joi.string().valid('TECHNICIAN', 'ADMIN'),
      then: Joi.string().optional(),
      otherwise: Joi.forbidden()
    }),
    contactInfo: Joi.when('role', {
      is: Joi.string().valid('TECHNICIAN', 'ADMIN'),
      then: Joi.string().optional(),
      otherwise: Joi.forbidden()
    })
  })
};

const loginSchema = {
  body: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  })
};

const changePasswordSchema = {
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string()
      .min(8)
      .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])'))
      .required()
  })
};

module.exports = {
  registerSchema,
  loginSchema,
  changePasswordSchema
};