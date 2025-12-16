const Joi = require('joi');

const createSupplierSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(200).required(),
    contactPerson: Joi.string().max(100).optional(),
    email: Joi.string().email().optional(),
    phone: Joi.string().max(20).optional(),
    address: Joi.string().max(500).optional(),
    website: Joi.string().uri().optional(),
    notes: Joi.string().max(1000).optional()
  })
};

const updateSupplierSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(200).optional(),
    contactPerson: Joi.string().max(100).optional().allow(null),
    email: Joi.string().email().optional().allow(null),
    phone: Joi.string().max(20).optional().allow(null),
    address: Joi.string().max(500).optional().allow(null),
    website: Joi.string().uri().optional().allow(null),
    isActive: Joi.boolean().optional(),
    notes: Joi.string().max(1000).optional().allow(null)
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

module.exports = {
  createSupplierSchema,
  updateSupplierSchema
};
