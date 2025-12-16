const Joi = require('joi');

const createTestTypeSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().max(500).optional(),
    fee: Joi.number().positive().precision(2).required(),
    unit: Joi.string().min(1).max(50).required(),
    referenceRange: Joi.string().min(1).max(200).required(),
    resultFormat: Joi.string().optional()
  })
};

const updateTestTypeSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    description: Joi.string().max(500).optional(),
    fee: Joi.number().positive().precision(2).optional(),
    unit: Joi.string().min(1).max(50).optional(),
    referenceRange: Joi.string().min(1).max(200).optional(),
    resultFormat: Joi.string().optional()
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

const createPatientTestSchema = {
  body: Joi.object({
    patientId: Joi.string().uuid().required(),
    testTypeId: Joi.string().uuid().required(),
    technicianId: Joi.string().uuid().optional(),
    referredBy: Joi.string().min(2).max(200).optional()
  })
};

const updateTestStatusSchema = {
  body: Joi.object({
    status: Joi.string().valid('PENDING', 'PROCESSING', 'COMPLETED', 'VALIDATED').required()
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

const enterResultSchema = {
  body: Joi.object({
    result: Joi.object().required()
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

const updatePatientTestSchema = {
  body: Joi.object({
    patientId: Joi.string().uuid().optional(),
    testTypeId: Joi.string().uuid().optional(),
    technicianId: Joi.string().uuid().optional(),
    referredBy: Joi.string().min(2).max(200).optional(),
    status: Joi.string().valid('PENDING', 'PROCESSING', 'COMPLETED', 'VALIDATED').optional(),
    result: Joi.object().optional().allow(null),
    reportUrl: Joi.string().uri().optional().allow(null),
    completedAt: Joi.date().iso().optional().allow(null)
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

module.exports = {
  createTestTypeSchema,
  updateTestTypeSchema,
  createPatientTestSchema,
  updatePatientTestSchema,
  updateTestStatusSchema,
  enterResultSchema
};