import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true, maxlength: 200 },
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    place: { type: String, trim: true, maxlength: 120 },
    startYear: { type: String, trim: true, maxlength: 20 },
    endYear: { type: String, trim: true, maxlength: 20 },
    grade: { type: String, trim: true, maxlength: 60 },
    coursework: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'education' }
);
educationSchema.index({ published: 1, order: 1 });

export const Education = mongoose.model('Education', educationSchema);
