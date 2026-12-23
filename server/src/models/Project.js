import mongoose from 'mongoose';

export const PROJECT_CATEGORIES = ['MERN Stack', 'AI-Based', 'Cybersecurity', 'Web Development', 'Other'];
export const PROJECT_STATUSES = ['planned', 'in-progress', 'completed'];

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 2, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: [true, 'Short description is required'], trim: true, maxlength: 300 },
    details: { type: String, trim: true, maxlength: 4000, default: '' },
    features: { type: [{ type: String, trim: true, maxlength: 200 }], default: [] },
    stack: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    category: { type: String, enum: PROJECT_CATEGORIES, default: 'Web Development' },
    thumbnail: { type: String, default: '' }, // public path, e.g. /uploads/projects/<uuid>.png
    images: { type: [String], default: [] },
    github: { type: String, trim: true, default: '' },
    live: { type: String, trim: true, default: '' },
    status: { type: String, enum: PROJECT_STATUSES, default: 'completed' },
    completedAt: { type: Date },
    published: { type: Boolean, default: false }, // only published projects appear on the public site
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'projects' }
);

// Indexes make the common queries fast.
projectSchema.index({ published: 1, featured: -1, order: 1, createdAt: -1 });
projectSchema.index({ category: 1 });

export const Project = mongoose.model('Project', projectSchema);
