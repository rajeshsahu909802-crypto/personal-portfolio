import mongoose from 'mongoose';

// Key/value store for admin-editable settings (AI assistant, analytics retention, ...).
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    value: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: 'settings' }
);

export const Setting = mongoose.model('Setting', settingSchema);
