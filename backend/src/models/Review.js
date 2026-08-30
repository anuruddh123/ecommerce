import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  productId: { type: String, required: true },
  userId: { type: String, default: 'guest' },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, default: '' },
  comment: { type: String, required: true },
  helpful: { type: Number, default: 0 },
  verifiedPurchase: { type: Boolean, default: true },
  approved: { type: Boolean, default: false },
}, {
  timestamps: true,
  _id: false,
});

export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

