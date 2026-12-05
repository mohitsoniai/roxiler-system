const { z } = require('zod');
const { ratingValueSchema } = require('./common.validator');

const submitRatingSchema = z.object({
  storeId: z
    .number({
      required_error: 'Store ID is required',
      invalid_type_error: 'Store ID must be a number',
    })
    .int('Store ID must be an integer')
    .positive('Store ID must be positive'),
  rating: ratingValueSchema,
});

const updateRatingSchema = z.object({
  rating: ratingValueSchema,
});

module.exports = {
  submitRatingSchema,
  updateRatingSchema,
};
