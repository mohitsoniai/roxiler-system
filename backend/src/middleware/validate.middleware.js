const ApiError = require('../utils/ApiError');

/**
 * Validates req[source] ('body' | 'query' | 'params') with a Zod schema.
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const fieldErrors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(
      new ApiError(
        400,
        fieldErrors[0]?.message || 'Validation failed',
        fieldErrors
      )
    );
  }
  req[source] = result.data;
  return next();
};

module.exports = validate;
