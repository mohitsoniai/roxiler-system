const { z } = require('zod');

const nameSchema = z
  .string({ required_error: 'Name is required' })
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must not exceed 60 characters');

const emailSchema = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address')
  .max(255, 'Email must not exceed 255 characters');

const addressSchema = z
  .string({ required_error: 'Address is required' })
  .trim()
  .min(1, 'Address is required')
  .max(400, 'Address must not exceed 400 characters');

const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be between 8 and 16 characters')
  .max(16, 'Password must be between 8 and 16 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

const ratingValueSchema = z
  .number({
    required_error: 'Rating is required',
    invalid_type_error: 'Rating must be a number',
  })
  .int('Rating must be an integer')
  .min(1, 'Rating must be between 1 and 5')
  .max(5, 'Rating must be between 1 and 5');

const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'Invalid ID parameter' })
    .int('ID must be an integer')
    .positive('ID must be positive'),
});

const sanitizeFilterString = (maxLength = 100) =>
  z.preprocess(
    (val) => (typeof val === 'string' ? val.trim() : undefined),
    z.string().max(maxLength).optional()
  );

const paginationQuerySchema = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  order: z.enum(['asc', 'desc']).default('asc'),
};

module.exports = {
  nameSchema,
  emailSchema,
  addressSchema,
  passwordSchema,
  ratingValueSchema,
  idParamSchema,
  sanitizeFilterString,
  paginationQuerySchema,
};
