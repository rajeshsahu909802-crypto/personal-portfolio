import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    kind: { type: String, enum: ['achievement', 'award'], default: 'achievement' },
    description: { type: String, trim: true, maxlength: 1000 },
    date: { type: Date },
    url: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'achievements' }
);
achievementSchema.index({ published: 1, date: -1 });

export const Achievement = mongoose.model('Achievement', achievementSchema);
