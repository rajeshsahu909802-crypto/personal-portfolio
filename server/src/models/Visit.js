import mongoose from 'mongoose';
import { env } from '../config/env.js';

// Privacy-first: we do NOT store IP addresses or raw user-agents.
// visitorHash = a salted one-way hash, only good for counting "unique" visitors.
const visitSchema = new mongoose.Schema(
  {
    visitorHash: { type: String, required: true },
    path: { type: String, default: '/', maxlength: 200 },
    section: { type: String, default: '', maxlength: 40 },
    device: { type: String, enum: ['desktop', 'mobile', 'tablet', 'other'], default: 'other' },
    referrer: { type: String, default: '', maxlength: 120 }, // hostname only, e.g. "linkedin.com"
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'visits' }
);
visitSchema.index({ createdAt: 1 }, { expireAfterSeconds: env.visitRetentionDays * 86400 }); // auto-delete (retention policy)
visitSchema.index({ visitorHash: 1 });
visitSchema.index({ section: 1 });

export const Visit = mongoose.model('Visit', visitSchema);
