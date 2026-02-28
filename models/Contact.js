import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  service: { type: String, required: true },
  budget: { type: String, required: true },
  message: { type: String, required: true, maxlength: 500 },
  deadline: { type: String },
  subject: { type: String },
  file: { type: String },
}, {
  timestamps: true,
});

export default mongoose.model('Contact', contactSchema);
