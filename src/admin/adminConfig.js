// Centralizes the separate Admin Panel route so it never needs to live at /admin.
const raw = (import.meta.env.VITE_ADMIN_PATH || '/portal-rs-admin').trim();
const normalized = ('/' + raw.replace(/^\/+|\/+$/g, '')).replace(/^\/$/, '/portal-rs-admin');

export const ADMIN_PATH = normalized;
