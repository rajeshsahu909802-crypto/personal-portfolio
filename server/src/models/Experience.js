import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 160 },
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    type: { type: String, enum: ['internship', 'virtual-internship', 'job', 'hackathon', 'learning', 'other'], default: 'other' },
    startDate: { type: Date },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 2000 },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'experience' }
);
experienceSchema.index({ published: 1, startDate: -1 });

export const Experience = mongoose.model('Experience', experienceSchema);
