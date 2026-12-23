import mongoose from 'mongoose';

export const CERT_CATEGORIES = ['Web Development', 'Cybersecurity', 'Artificial Intelligence', 'Programming', 'Other Technical'];

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: CERT_CATEGORIES, default: 'Other Technical' },
    issueDate: { type: Date },
    credentialId: { type: String, trim: true, maxlength: 120, default: '' },
    verificationUrl: { type: String, trim: true, default: '' },
    file: { type: String, default: '' }, // /uploads/certificates/<uuid>.pdf|png|jpg
    fileType: { type: String, enum: ['pdf', 'jpg', 'png', ''], default: '' },
    published: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'certificates' }
);
certificateSchema.index({ published: 1, issueDate: -1 });
certificateSchema.index({ category: 1 });

export const Certificate = mongoose.model('Certificate', certificateSchema);
