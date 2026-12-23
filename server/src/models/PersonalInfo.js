import mongoose from 'mongoose';

// "Singleton": there is only ONE document (key = 'main') holding the About/profile content.
const personalInfoSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    name: { type: String, trim: true, maxlength: 80 },
    title: { type: String, trim: true, maxlength: 120 },
    tagline: { type: String, trim: true, maxlength: 200 },
    about: { type: String, trim: true, maxlength: 3000 },
    introduction: { type: String, trim: true, maxlength: 1500 },
    careerObjective: { type: String, trim: true, maxlength: 1000 },
    photo: { type: String, default: '' },
    email: { type: String, trim: true, lowercase: true },
    location: { type: String, trim: true, maxlength: 120 },
    social: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
    },
    hobbies: { type: [String], default: [] },
    awards: { type: [String], default: [] },
  },
  { timestamps: true, collection: 'personalinfo' }
);

export const PersonalInfo = mongoose.model('PersonalInfo', personalInfoSchema);
