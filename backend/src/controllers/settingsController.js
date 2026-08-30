import { db } from '../config/db.js';

export const getSettings = (req, res) => {
  try {
    res.status(200).json({ success: true, data: db.settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = (req, res) => {
  try {
    db.settings = { ...db.settings, ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Settings updated successfully', data: db.settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const clearDemoData = (req, res) => {
  try {
    db.products = [];
    db.orders = [];
    db.coupons = [];
    db.reviews = [];
    db.offers = [];
    db.notifications = [];
    db.analytics.totalOrders = 0;
    db.analytics.totalRevenue = 0;
    db.save();
    res.status(200).json({
      success: true,
      message: 'All demo data cleared! Store is now clean and 100% custom.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetDemoData = (req, res) => {
  try {
    db.reset();
    res.status(200).json({
      success: true,
      message: 'Seed demo data restored successfully.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
