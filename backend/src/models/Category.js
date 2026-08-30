import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  icon: { type: String, default: '🛍️' },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  productCount: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 1 },
}, {
  timestamps: true,
  _id: false,
});

export const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

