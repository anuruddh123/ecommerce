import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  logo: { type: String, default: null },
  active: { type: Boolean, default: true },
}, {
  timestamps: true,
  _id: false,
});

export const Brand = mongoose.models.Brand || mongoose.model('Brand', brandSchema);

