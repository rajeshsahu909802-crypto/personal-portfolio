import mongoose from 'mongoose';

export const FEEDBACK_CATEGORIES = ['Website design', 'User experience', 'Project feedback', 'Suggestions', 'Bug report', 'Other'];

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 80, default: '' }, // optional
    // select:false → visitor emails are never returned unless an ADMIN query asks for them explicitly.
    email: { type: String, trim: true, lowercase: true, maxlength: 160, select: false },
    category: { type: String, enum: FEEDBACK_CATEGORIES, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    status: { type: String, enum: ['new', 'read', 'reviewed'], default: 'new' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'feedback' }
);
feedbackSchema.index({ status: 1, createdAt: -1 });
feedbackSchema.index({ category: 1, rating: 1 });
feedbackSchema.index({ featured: 1 });

export const Feedback = mongoose.model('Feedback', feedbackSchema);
