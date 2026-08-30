import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  description: { type: String, default: '' },
  discountType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
  discountValue: { type: Number, required: true, min: 0 },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: null },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  usageLimit: { type: Number, default: 100 },
  usedCount: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, {
  timestamps: true,
  _id: false,
});

export const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);

