import { z } from 'zod';
import { cleanText } from '../middleware/sanitize.js';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../models/Project.js';

// IMPORTANT design rule: a field that is NOT sent stays `undefined`.
// That way a partial update (PUT) can never accidentally wipe a field.
// (Mongoose fills in the defaults when a project is first created.)

// Multipart form fields always arrive as STRINGS, so we convert them first.
const bool = z.preprocess(
  (v) => (v === undefined ? undefined : v === 'true' || v === true ? true : v === 'false' || v === false ? false : v),
  z.boolean({ error: 'Must be true or false' }).optional()
);

// Accepts a JSON array string ('["a","b"]'), a real array, or comma/newline separated text.
const list = (max, itemMax) =>
  z.preprocess(
    (v) => {
      if (v === undefined || v === null) return undefined;
      if (Array.isArray(v)) return v;
      if (typeof v === 'string') {
        if (v.trim() === '') return [];
        try {
          const parsed = JSON.parse(v);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          /* not JSON: fall through */
        }
        return v.split(/[\n,]/);
      }
      return v;
    },
    z
      .array(
        z
          .string()
          .transform(cleanText)
          .pipe(z.string().max(itemMax, 'Item too long'))
      )
      .transform((a) => a.filter(Boolean))
      .pipe(z.array(z.string()).max(max, `Maximum ${max} items`))
      .optional()
  );

const url = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === '' || /^https?:\/\/[^\s]+$/i.test(v), 'Must start with http:// or https://');

const text = (min, max, label) =>
  z
    .string({ error: `${label} is required` })
    .transform(cleanText)
    .pipe(z.string().min(min, `${label} is too short`).max(max, `${label} is too long`));

const date = z.preprocess(
  (v) => (v === '' || v === null ? undefined : v),
  z.coerce.date({ error: 'Enter a valid date' }).optional()
);

const shared = {
  details: z.string().transform(cleanText).pipe(z.string().max(4000, 'Details are too long')).optional(),
  features: list(10, 200),
  stack: list(20, 40),
  category: z.enum(PROJECT_CATEGORIES, { error: 'Choose a valid category' }).optional(),
  github: url.optional(),
  live: url.optional(),
  status: z.enum(PROJECT_STATUSES, { error: 'Choose a valid status' }).optional(),
  completedAt: date,
  published: bool,
  featured: bool,
  removeThumbnail: bool,
  removeImages: list(20, 300),
};

export const createProjectSchema = z.object({
  title: text(2, 120, 'Title'),
  description: text(5, 300, 'Short description'),
  ...shared,
});

// PUT = partial update: everything optional, but anything sent must still be valid.
export const updateProjectSchema = z.object({
  title: text(2, 120, 'Title').optional(),
  description: text(5, 300, 'Short description').optional(),
  ...shared,
});

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  category: z.enum(PROJECT_CATEGORIES).optional(),
  featured: z.enum(['true', 'false']).optional(),
  published: z.enum(['true', 'false']).optional(), // admin list only
  search: z.string().trim().max(80).optional(),
});

export const toggleSchema = z.object({ value: bool });
