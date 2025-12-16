const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const validationOptions = {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    };

    const toValidate = {};
    if (schema.body) toValidate.body = req.body;
    if (schema.params) toValidate.params = req.params;
    if (schema.query) toValidate.query = req.query;

    const validation = Joi.object(schema).validate(toValidate, validationOptions);

    if (validation.error) {
      const errorMessage = validation.error.details
        .map(detail => detail.message)
        .join(', ');

      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors: errorMessage
      });
    }

    if (validation.value.body) req.body = validation.value.body;
    if (validation.value.params) req.params = validation.value.params;
    if (validation.value.query) req.query = validation.value.query;

    next();
  };
};

module.exports = {
  validateRequest
};