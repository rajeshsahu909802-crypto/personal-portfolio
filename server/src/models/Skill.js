import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, trim: true, maxlength: 60 }, // e.g. "Frontend Development"
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'skills' }
);
skillSchema.index({ category: 1, name: 1 }, { unique: true }); // no duplicate skill inside a category
skillSchema.index({ published: 1, order: 1 });

export const Skill = mongoose.model('Skill', skillSchema);
