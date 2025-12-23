import Joi from 'joi';

// Auth validations
export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('student', 'company', 'advisor').required(),
  // Student fields
  studentId: Joi.string().when('role', {
    is: 'student',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  department: Joi.string().max(100).optional(),
  phone: Joi.string().max(20).optional(),
  // Company fields
  companyName: Joi.string().when('role', {
    is: 'company',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  companyAddress: Joi.string().optional(),
  // Advisor fields
  title: Joi.string().max(100).optional()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Application validations
export const createApplicationSchema = Joi.object({
  companyId: Joi.number().integer().optional().allow(null),
  position: Joi.string().min(3).max(200).required(),
  companyName: Joi.string().min(2).max(200).required(),
  description: Joi.string().max(1000).optional().allow('', null),
  startDate: Joi.date().required().messages({
    'date.base': 'Başlangıç tarihi geçerli bir tarih olmalıdır (YYYY-MM-DD formatında)',
    'any.required': 'Başlangıç tarihi gereklidir'
  }),
  endDate: Joi.date().required().greater(Joi.ref('startDate')).messages({
    'date.base': 'Bitiş tarihi geçerli bir tarih olmalıdır (YYYY-MM-DD formatında)',
    'date.greater': 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır',
    'any.required': 'Bitiş tarihi gereklidir'
  })
});

export const updateApplicationStatusSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected').required(),
  rejectionReason: Joi.string().when('status', {
    is: 'rejected',
    then: Joi.optional(),
    otherwise: Joi.forbidden()
  }),
  notes: Joi.string().optional()
});

// User validations
export const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().max(20).optional().allow(''),
  department: Joi.string().max(100).optional().allow(''),
  studentId: Joi.string().max(50).optional().allow(''),
  advisorId: Joi.number().integer().optional().allow(null),
  companyName: Joi.string().max(200).optional().allow(''),
  companyAddress: Joi.string().optional().allow(''),
  title: Joi.string().max(100).optional().allow('')
});

export const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid('admin', 'student', 'advisor', 'company').optional(),
  isActive: Joi.boolean().optional(),
  isApproved: Joi.boolean().optional(),
  studentId: Joi.string().optional().allow(''),
  department: Joi.string().max(100).optional().allow(''),
  phone: Joi.string().max(20).optional().allow(''),
  companyName: Joi.string().max(200).optional().allow(''),
  companyAddress: Joi.string().optional().allow(''),
  title: Joi.string().max(100).optional().allow('')
});

// Validation middleware
export const validate = (schema) => {
  return (req, res, next) => {
    // Convert date strings to Date objects for Joi validation
    if (req.body.startDate && typeof req.body.startDate === 'string') {
      req.body.startDate = new Date(req.body.startDate);
    }
    if (req.body.endDate && typeof req.body.endDate === 'string') {
      req.body.endDate = new Date(req.body.endDate);
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      convert: true // Auto convert types
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      // Format error message for better UX
      const errorMessage = errors.map(e => e.message).join(', ');

      return res.status(400).json({
        success: false,
        message: `Doğrulama hatası: ${errorMessage}`,
        errors
      });
    }

    // Convert dates back to strings in YYYY-MM-DD format for database
    if (value.startDate) {
      value.startDate = value.startDate.toISOString().split('T')[0];
    }
    if (value.endDate) {
      value.endDate = value.endDate.toISOString().split('T')[0];
    }

    req.body = value;
    next();
  };
};

