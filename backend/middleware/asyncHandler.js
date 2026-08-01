/**
 * Middleware to handle asynchronous functions and catch errors
 * This avoids repetitive try-catch blocks in route handlers
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
