import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin', 'superadmin', 'manager'], default: 'user' },
  active: { type: Boolean, default: true },
  avatar: { type: String, default: null },
  totalOrders: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
}, {
  timestamps: true,
  _id: false,
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);

