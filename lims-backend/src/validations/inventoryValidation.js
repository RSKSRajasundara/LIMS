const Joi = require('joi');

const createInventorySchema = {
  body: Joi.object({
    itemCode: Joi.string().min(2).max(50).required(),
    name: Joi.string().min(2).max(200).required(),
    description: Joi.string().max(500).optional(),
    category: Joi.string().valid('CHEMICAL', 'REAGENT', 'TEST_KIT', 'CONSUMABLE', 'EQUIPMENT', 'OTHER').required(),
    manufacturer: Joi.string().max(200).optional(),
    catalogNumber: Joi.string().max(100).optional(),
    lotNumber: Joi.string().max(100).optional(),
    batchNumber: Joi.string().max(100).optional(),
    quantity: Joi.number().min(0).required(),
    unit: Joi.string().min(1).max(50).required(),
    minimumStock: Joi.number().min(0).required(),
    reorderLevel: Joi.number().min(0).optional(),
    unitPrice: Joi.number().min(0).precision(2).optional(),
    supplierId: Joi.string().uuid().optional().allow(null, ''),
    purchaseDate: Joi.date().iso().optional(),
    expiryDate: Joi.date().iso().optional(),
    storageLocation: Joi.string().max(200).optional(),
    storageConditions: Joi.string().max(500).optional(),
    notes: Joi.string().max(1000).optional()
  })
};

const updateInventorySchema = {
  body: Joi.object({
    itemCode: Joi.string().min(2).max(50).optional(),
    name: Joi.string().min(2).max(200).optional(),
    description: Joi.string().max(500).optional().allow(null),
    category: Joi.string().valid('CHEMICAL', 'REAGENT', 'TEST_KIT', 'CONSUMABLE', 'EQUIPMENT', 'OTHER').optional(),
    manufacturer: Joi.string().max(200).optional().allow(null),
    catalogNumber: Joi.string().max(100).optional().allow(null),
    lotNumber: Joi.string().max(100).optional().allow(null),
    batchNumber: Joi.string().max(100).optional().allow(null),
    quantity: Joi.number().min(0).optional(),
    unit: Joi.string().min(1).max(50).optional(),
    minimumStock: Joi.number().min(0).optional(),
    reorderLevel: Joi.number().min(0).optional(),
    unitPrice: Joi.number().min(0).precision(2).optional().allow(null),
    supplierId: Joi.string().uuid().optional().allow(null),
    purchaseDate: Joi.date().iso().optional().allow(null),
    expiryDate: Joi.date().iso().optional().allow(null),
    storageLocation: Joi.string().max(200).optional().allow(null),
    storageConditions: Joi.string().max(500).optional().allow(null),
    isActive: Joi.boolean().optional(),
    notes: Joi.string().max(1000).optional().allow(null)
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

const adjustInventorySchema = {
  body: Joi.object({
    quantity: Joi.number().min(0).required(),
    transactionType: Joi.string().valid('PURCHASE', 'USAGE', 'ADJUSTMENT', 'WASTE', 'EXPIRED').required(),
    notes: Joi.string().max(500).optional()
  }),
  params: Joi.object({
    id: Joi.string().uuid().required()
  })
};

const linkInventoryToTestSchema = {
  body: Joi.object({
    inventoryLinks: Joi.array().items(
      Joi.object({
        inventoryId: Joi.string().uuid().required(),
        quantityPerTest: Joi.number().min(0).required(),
        isRequired: Joi.boolean().optional(),
        notes: Joi.string().max(200).optional()
      })
    ).min(1).required()
  }),
  params: Joi.object({
    testTypeId: Joi.string().uuid().required()
  })
};

module.exports = {
  createInventorySchema,
  updateInventorySchema,
  adjustInventorySchema,
  linkInventoryToTestSchema
};
