const { z } = require('zod');
const {
  sanitizeFilterString,
  paginationQuerySchema,
} = require('./common.validator');

const listStoresQuerySchema = z.object({
  search: sanitizeFilterString(100),
  name: sanitizeFilterString(60),
  address: sanitizeFilterString(400),
  sortBy: z.enum(['name', 'address', 'rating', 'createdAt']).default('name'),
  ...paginationQuerySchema,
});

const ownerRatingsQuerySchema = z.object({
  search: sanitizeFilterString(100),
  sortBy: z.enum(['userName', 'userEmail', 'rating', 'createdAt']).default('createdAt'),
  ...paginationQuerySchema,
  order: z.enum(['asc', 'desc']).default('desc'),
});

module.exports = {
  listStoresQuerySchema,
  ownerRatingsQuerySchema,
};
