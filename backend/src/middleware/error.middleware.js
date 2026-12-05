const env = require('../config/env');

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Handle Prisma known request errors cleanly
  if (err.code === 'P2002') {
    statusCode = 409;
    const target = err.meta?.target;
    message = Array.isArray(target)
      ? `Duplicate value for ${target.join(', ')}`
      : 'Resource already exists';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Requested resource was not found';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference provided';
  }

  if (statusCode === 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  if (env.nodeEnv !== 'test' && statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
