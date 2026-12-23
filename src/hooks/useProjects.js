import { useEffect, useState } from 'react';
import { projects as staticProjects } from '../data/projects';
import { assetUrl } from '../services/http';

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Accent colours for the generated thumbnail (used when a project has no uploaded image).
const HUES = {
  'MERN Stack': ['#3b82f6', '#22d3ee'],
  'AI-Based': ['#8b5cf6', '#22d3ee'],
  Cybersecurity: ['#3b82f6', '#8b5cf6'],
  'Web Development': ['#22d3ee', '#3b82f6'],
  Other: ['#8b5cf6', '#3b82f6'],
};

// Turn a project from the API into the shape our card components already understand.
const fromApi = (p) => ({
  id: p.id,
  category: p.category,
  title: p.title,
  description: p.description,
  details: p.details,
  features: p.features ?? [],
  stack: p.stack ?? [],
  hue: HUES[p.category] ?? HUES.Other,
  image: assetUrl(p.thumbnail),
  gallery: (p.images ?? []).map(assetUrl),
  github: p.github,
  live: p.live,
});

/**
 * status: 'loading' → asking the API
 *         'api'     → showing PUBLISHED projects from MongoDB (the admin panel controls these)
 *         'static'  → API unreachable (e.g. backend not running / static hosting) → falls back to src/data/projects.js
 */
export default function useProjects() {
  const [state, setState] = useState({ status: 'loading', projects: [] });

  useEffect(() => {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 4000); // never leave visitors waiting
    fetch(`${BASE}/api/projects?limit=50`, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json) => setState({ status: 'api', projects: json.data.map(fromApi) }))
      .catch(() => setState({ status: 'static', projects: staticProjects }))
      .finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); ctrl.abort(); };
  }, []);

  return state;
}
