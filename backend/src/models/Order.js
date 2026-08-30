import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  image: { type: String, default: '' },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  orderNumber: { type: String, required: true, unique: true },
  userId: { type: String, default: 'guest' },
  customerName: { type: String, default: '' },
  customerEmail: { type: String, default: '' },
  products: [orderItemSchema],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  couponDiscount: { type: Number, default: 0 },
  couponCode: { type: String, default: null },
  shipping: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  total: { type: Number, required: true },
  address: {
    fullName: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    postalCode: String,
  },
  paymentMethod: { type: String, default: 'cod' },
  paymentStatus: { type: String, default: 'pending' },
  orderStatus: { type: String, default: 'confirmed' },
  trackingNumber: { type: String, default: '' },
  timeline: [{
    status: String,
    date: String,
    completed: Boolean,
  }],
}, {
  timestamps: true,
  _id: false,
});

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

