import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  sku: { type: String, default: '' },
  brand: { type: String, default: '' },
  brandId: { type: String, default: '' },
  category: { type: String, default: '' },
  categoryId: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: null },
  discountPercentage: { type: Number, default: 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  shortDescription: { type: String, default: '' },
  description: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  images: [{ type: String }],
  tags: [{ type: String }],
  colors: [{ type: String }],
  sizes: [{ type: String }],
  featured: { type: Boolean, default: false },
  trending: { type: Boolean, default: false },
  bestSeller: { type: Boolean, default: false },
  newArrival: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  rating: { type: Number, default: 5.0 },
  reviewCount: { type: Number, default: 0 },
  sales: { type: Number, default: 0 },
}, {
  timestamps: true,
  _id: false,
});

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

