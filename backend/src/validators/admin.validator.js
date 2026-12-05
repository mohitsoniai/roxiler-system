const { z } = require('zod');
const {
  nameSchema,
  emailSchema,
  addressSchema,
  passwordSchema,
  sanitizeFilterString,
  paginationQuerySchema,
} = require('./common.validator');

const roleEnum = z.enum(['ADMIN', 'USER', 'STORE_OWNER'], {
  errorMap: () => ({ message: 'Role must be ADMIN, USER, or STORE_OWNER' }),
});

const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  address: addressSchema,
  role: roleEnum,
});

const createStoreSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  ownerId: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
    z
      .number({ invalid_type_error: 'Owner ID must be a number' })
      .int('Owner ID must be an integer')
      .positive('Owner ID must be positive')
      .nullable()
  ),
});

const listUsersQuerySchema = z.object({
  name: sanitizeFilterString(60),
  email: sanitizeFilterString(255),
  address: sanitizeFilterString(400),
  role: z.preprocess(
    (val) => (val === '' ? undefined : val),
    roleEnum.optional()
  ),
  search: sanitizeFilterString(100),
  sortBy: z
    .enum(['name', 'email', 'address', 'role', 'createdAt'])
    .default('createdAt'),
  ...paginationQuerySchema,
  order: z.enum(['asc', 'desc']).default('desc'),
});

const listAdminStoresQuerySchema = z.object({
  name: sanitizeFilterString(60),
  email: sanitizeFilterString(255),
  address: sanitizeFilterString(400),
  search: sanitizeFilterString(100),
  sortBy: z
    .enum(['name', 'email', 'address', 'rating', 'createdAt'])
    .default('createdAt'),
  ...paginationQuerySchema,
  order: z.enum(['asc', 'desc']).default('desc'),
});

module.exports = {
  createUserSchema,
  createStoreSchema,
  listUsersQuerySchema,
  listAdminStoresQuerySchema,
};
