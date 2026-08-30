import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  image: { type: String, required: true },
  buttonText: { type: String, default: 'Shop Now' },
  buttonUrl: { type: String, default: '/products' },
  active: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 1 },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
}, {
  timestamps: true,
  _id: false,
});

export const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);

