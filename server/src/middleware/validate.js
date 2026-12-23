import { ApiError } from '../utils/ApiError.js';

// validate(schema) runs a Zod schema on req.body (or req.query) and replaces it with the cleaned result.
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const errors = {};
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || 'form';
      if (!errors[field]) errors[field] = issue.message;
    }
    return next(new ApiError(400, 'Please fix the highlighted fields', errors));
  }
  if (source === 'query') Object.assign(req.query, result.data); // req.query is read-only in some versions
  else req[source] = result.data;
  next();
};
