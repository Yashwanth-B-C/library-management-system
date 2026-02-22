// ============================================================
// Validation Middleware
// ============================================================
// Centralized validation for common request payloads.
// Validates input data before processing in controllers.

/**
 * Validate registration input
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const validateRegistration = (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;
  const errors = [];

  if (!name || name.trim().length < 3) {
    errors.push('Name must be at least 3 characters long');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors
    });
  }

  next();
};

/**
 * Validate login input
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || email.trim().length === 0) {
    errors.push('Email is required');
  }

  if (!password || password.length === 0) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors
    });
  }

  next();
};

/**
 * Validate book creation/update input
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const validateBook = (req, res, next) => {
  const { title, author, category, total_copies, available_copies } = req.body;
  const errors = [];

  if (!title || title.trim().length < 1) {
    errors.push('Book title is required');
  }

  if (!author || author.trim().length < 1) {
    errors.push('Author name is required');
  }

  if (!category || category.trim().length < 1) {
    errors.push('Category is required');
  }

  if (total_copies === undefined || total_copies < 1) {
    errors.push('Total copies must be at least 1');
  }

  if (available_copies === undefined || available_copies < 0) {
    errors.push('Available copies cannot be negative');
  }

  if (available_copies > total_copies) {
    errors.push('Available copies cannot exceed total copies');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors
    });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateBook
};
