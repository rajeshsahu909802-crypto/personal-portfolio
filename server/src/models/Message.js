import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
    status: { type: String, enum: ['new', 'in-progress', 'replied', 'closed'], default: 'new' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'messages' }
);
messageSchema.index({ isRead: 1, createdAt: -1 });
messageSchema.index({ status: 1 });

export const Message = mongoose.model('Message', messageSchema);
