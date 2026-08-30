import { db } from '../config/db.js';

export const getCoupons = (req, res) => {
  try {
    res.status(200).json({ success: true, data: db.coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const validateCoupon = (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required' });

    const coupon = db.coupons.find(c => c.code.toLowerCase() === code.toLowerCase());
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    if (!coupon.active) return res.status(400).json({ success: false, message: 'Coupon is inactive' });
    if (new Date() > new Date(coupon.endDate)) return res.status(400).json({ success: false, message: 'Coupon has expired' });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    if (cartTotal && cartTotal < coupon.minOrderValue) {
      return res.status(400).json({ success: false, message: `Minimum order of ₹${coupon.minOrderValue} required` });
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = Math.min(((cartTotal || 0) * coupon.discountValue) / 100, coupon.maxDiscount || Infinity);
    } else {
      discount = Math.min(coupon.discountValue, coupon.maxDiscount || Infinity);
    }

    res.status(200).json({
      success: true,
      message: 'Coupon applied successfully',
      data: { coupon, discount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCoupon = (req, res) => {
  try {
    const newCoupon = {
      ...req.body,
      _id: `coup${Date.now()}`,
      usedCount: 0,
      active: req.body.active !== undefined ? req.body.active : true,
      createdAt: new Date().toISOString(),
    };
    db.coupons.unshift(newCoupon);
    db.save();
    res.status(201).json({ success: true, message: 'Coupon created', data: newCoupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCoupon = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.coupons.findIndex(c => c._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Coupon not found' });
    db.coupons[index] = { ...db.coupons[index], ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Coupon updated', data: db.coupons[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCoupon = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.coupons.findIndex(c => c._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Coupon not found' });
    db.coupons.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
