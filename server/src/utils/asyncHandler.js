// Express 4 does not catch errors thrown inside async functions.
// Wrapping a controller in asyncHandler() sends those errors to our central error handler.
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
