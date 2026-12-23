import { profile } from '../data/profile';
import { http } from './http';

const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT;

/**
 * Sends a contact message to the Express backend (`POST /api/contact`).
 * Works both through Vite's `/api` dev proxy (when VITE_API_URL is empty)
 * and with an explicit production `VITE_API_URL`.
 * Falls back to `mailto:` only if the backend server is offline (status === 0).
 */
export async function sendContactMessage(payload) {
  if (CONTACT_ENDPOINT) {
    const res = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return { mode: 'api', ...(await res.json().catch(() => ({}))) };
  }

  try {
    const data = await http('/api/contact', { method: 'POST', json: payload });
    return { mode: 'api', ...data };
  } catch (err) {
    if (err.status === 0 && profile.email) {
      const body = `${payload.message}\n\n— ${payload.name} (${payload.email})`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(body)}`;
      return { mode: 'mailto' };
    }
    throw err;
  }
}

let tracked = false; // React StrictMode runs effects twice in development

export function trackVisit(path = '/', section = 'home') {
  if (tracked) return Promise.resolve(null);
  tracked = true;
  return http('/api/analytics/visit', {
    method: 'POST',
    json: { path, section, referrer: typeof document !== 'undefined' ? document.referrer : '' },
  }).catch(() => null);
}

export const checkApiHealth = () => http('/api/health');
