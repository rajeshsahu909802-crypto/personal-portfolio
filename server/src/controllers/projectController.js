import crypto from 'node:crypto';
import { Project } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slug.js';
import { deleteMany, deleteUploadedFile } from '../utils/files.js';
import { discardFiles, publicUrl } from '../middleware/upload.js';

const MAX_IMAGES = 8;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// What the PUBLIC website is allowed to see.
const publicShape = (p) => ({
  id: p._id,
  slug: p.slug,
  title: p.title,
  description: p.description,
  details: p.details,
  features: p.features,
  stack: p.stack,
  category: p.category,
  thumbnail: p.thumbnail,
  images: p.images,
  github: p.github,
  live: p.live,
  status: p.status,
  completedAt: p.completedAt,
  featured: p.featured,
});

function buildFilter(q, { adminView }) {
  const filter = {};
  if (!adminView) filter.published = true;
  else if (q.published) filter.published = q.published === 'true';
  if (q.category) filter.category = q.category;
  if (q.featured) filter.featured = q.featured === 'true';
  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search), 'i'); // escaped, so users cannot inject regex
    filter.$or = [{ title: rx }, { description: rx }, { stack: rx }];
  }
  return filter;
}

async function list(req, res, adminView) {
  const { page, limit } = req.query;
  const filter = buildFilter(req.query, { adminView });
  const [items, total] = await Promise.all([
    Project.find(filter)
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: adminView ? items : items.map(publicShape),
    meta: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export const listPublic = asyncHandler((req, res) => list(req, res, false));
export const listAdmin = asyncHandler((req, res) => list(req, res, true));

export const getPublic = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isId = /^[a-f\d]{24}$/i.test(idOrSlug);
  const project = await Project.findOne({ ...(isId ? { _id: idOrSlug } : { slug: idOrSlug }), published: true }).lean();
  if (!project) throw new ApiError(404, 'Project not found');
  res.json({ success: true, data: publicShape(project) });
});

export const getAdmin = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).lean();
  if (!project) throw new ApiError(404, 'Project not found');
  res.json({ success: true, data: project });
});

async function uniqueSlug(title) {
  const base = slugify(title);
  if (!(await Project.exists({ slug: base }))) return base;
  return `${base}-${crypto.randomBytes(3).toString('hex')}`;
}

export const create = asyncHandler(async (req, res) => {
  const files = req.files || {};
  const thumb = files.thumbnail?.[0];
  const imgs = files.images || [];
  try {
    if (imgs.length > MAX_IMAGES) throw new ApiError(400, `You can upload at most ${MAX_IMAGES} images`);
    const { removeThumbnail, removeImages, ...data } = req.body; // those two only make sense when editing
    const project = await Project.create({
      ...data,
      slug: await uniqueSlug(data.title),
      thumbnail: thumb ? publicUrl('projects', thumb) : '',
      images: imgs.map((f) => publicUrl('projects', f)),
    });
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    await discardFiles([thumb, ...imgs].filter(Boolean)); // never leave orphan files behind
    throw err;
  }
});

export const update = asyncHandler(async (req, res) => {
  const files = req.files || {};
  const thumb = files.thumbnail?.[0];
  const newImgs = files.images || [];
  const uploaded = [thumb, ...newImgs].filter(Boolean);
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new ApiError(404, 'Project not found');

    const { removeThumbnail, removeImages, ...data } = req.body;
    const toDelete = [];

    // Remove only images that really belong to this project.
    const removing = (removeImages || []).filter((p) => project.images.includes(p));
    const keptImages = project.images.filter((p) => !removing.includes(p));
    if (keptImages.length + newImgs.length > MAX_IMAGES) throw new ApiError(400, `A project can have at most ${MAX_IMAGES} images`);
    toDelete.push(...removing);

    if (thumb) {
      if (project.thumbnail) toDelete.push(project.thumbnail);
      project.thumbnail = publicUrl('projects', thumb);
    } else if (removeThumbnail && project.thumbnail) {
      toDelete.push(project.thumbnail);
      project.thumbnail = '';
    }
    project.images = [...keptImages, ...newImgs.map((f) => publicUrl('projects', f))];

    project.set(data); // only the fields that were actually sent
    await project.save();
    await deleteMany(toDelete); // delete old files only AFTER the database save succeeded
    res.json({ success: true, data: project });
  } catch (err) {
    await discardFiles(uploaded);
    throw err;
  }
});

// PATCH /:id/publish and /:id/feature   body: { value: true|false }  (omit value to flip the current state)
const toggle = (field) =>
  asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);
    if (!project) throw new ApiError(404, 'Project not found');
    project[field] = req.body.value ?? !project[field];
    await project.save();
    res.json({ success: true, data: project });
  });
export const togglePublish = toggle('published');
export const toggleFeatured = toggle('featured');

export const remove = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found');
  await deleteMany([project.thumbnail, ...project.images].filter(Boolean));
  res.json({ success: true, message: 'Project deleted' });
});

export { deleteUploadedFile };
