import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  _id: { type: String, default: 'global_settings' },
  storeName: { type: String, default: 'ShopVista' },
  tagline: { type: String, default: 'Next-Gen E-Commerce Experience' },
  contactEmail: { type: String, default: 'support@shopvista.com' },
  phone: { type: String, default: '+91 98765 43210' },
  address: { type: String, default: '100 Tech Park, Bengaluru, India' },
  currency: { type: String, default: 'INR' },
  currencySymbol: { type: String, default: '₹' },
  taxRate: { type: Number, default: 18 },
  shippingCharge: { type: Number, default: 99 },
  freeShippingThreshold: { type: Number, default: 999 },
  maintenanceMode: { type: Boolean, default: false },
  socialLinks: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },
    youtube: { type: String, default: '' },
  },
}, {
  timestamps: true,
  _id: false,
});

export const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);

