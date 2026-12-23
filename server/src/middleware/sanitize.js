// NoSQL-injection guard.
// MongoDB treats keys that start with "$" as operators ({"$ne": null} means "not equal to null").
// An attacker could send {"email": {"$ne": null}} to bypass a login check.
// We delete any such keys from body / query / params before they reach our code.
const isDangerousKey = (key) => key.startsWith('$') || key.includes('.');

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (isDangerousKey(key)) delete value[key];
      else value[key] = clean(value[key]);
    }
  }
  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body) req.body = clean(req.body);
  if (req.query) clean(req.query);
  if (req.params) clean(req.params);
  next();
}

// XSS helper: remove HTML tags and control characters from plain-text fields.
// (React also escapes text when rendering, so this is defence in depth.)
export const cleanText = (s) =>
  String(s)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
