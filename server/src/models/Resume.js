import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true, maxlength: 200 },
    file: { type: String, required: true }, // /uploads/resume/<uuid>.pdf
    size: { type: Number, required: true },
    published: { type: Boolean, default: false }, // the ONE published resume is what visitors download
  },
  { timestamps: true, collection: 'resumes' }
);
resumeSchema.index({ published: 1, createdAt: -1 });

export const Resume = mongoose.model('Resume', resumeSchema);
