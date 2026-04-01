'use strict';

/**
 * Global Express error handler.
 * Must be registered AFTER all routes with app.use(errorHandler).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ErrorHandler]', err);

  // Validation errors from express-validator are handled in controllers,
  // but catch any that bubble up here too.
  if (err.type === 'validation') {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: err.message });
  }

  // MySQL duplicate-entry error
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ success: false, message: 'Duplicate entry' });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message    = err.message || 'Internal server error';

  res.status(statusCode).json({ success: false, message });
}

module.exports = errorHandler;
