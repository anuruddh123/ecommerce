import { db } from '../config/db.js';

export const getBrands = (req, res) => {
  try {
    res.status(200).json({ success: true, data: db.brands });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBrand = (req, res) => {
  try {
    const name = req.body.name || 'New Brand';
    const slug = req.body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newBrand = {
      ...req.body,
      _id: `br${Date.now()}`,
      slug,
      active: req.body.active !== undefined ? req.body.active : true,
      createdAt: new Date().toISOString(),
    };
    db.brands.push(newBrand);
    db.save();
    res.status(201).json({ success: true, message: 'Brand created', data: newBrand });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBrand = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.brands.findIndex(b => b._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Brand not found' });
    db.brands[index] = { ...db.brands[index], ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Brand updated', data: db.brands[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBrand = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.brands.findIndex(b => b._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Brand not found' });
    db.brands.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'Brand deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
