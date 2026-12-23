// One small wrapper around fetch() for talking to our Express API.
//  • credentials:'include' → the browser sends the httpOnly login cookie
//  • X-Requested-With     → the CSRF header the server requires on POST/PUT/PATCH/DELETE
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status; // 0 = server not reachable
    this.errors = errors; // per-field messages from the server's validation
  }
}

// Uploaded files are served by the API server, so give them the right prefix.
export const assetUrl = (p) => (p && p.startsWith('/uploads') ? BASE + p : p || '');

export async function http(path, { method = 'GET', json, form, signal } = {}) {
  const headers = { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' };
  let body;
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    body = form; // multipart: the browser sets the Content-Type (with boundary) itself
  }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body, credentials: 'include', signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new HttpError(0, 'Cannot reach the server. Is the backend running?');
  }
  const data = await res.json().catch(() => null);
  // A 5xx with no JSON body comes from the dev proxy / host, meaning the API itself is down.
  if (!res.ok && res.status >= 500 && !data) throw new HttpError(0, 'Cannot reach the server. Is the backend running?');
  if (!res.ok) throw new HttpError(res.status, data?.message || `Request failed (${res.status})`, data?.errors);
  return data;
}
