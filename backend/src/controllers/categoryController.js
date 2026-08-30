import { db } from '../config/db.js';

export const getCategories = (req, res) => {
  try {
    const categoriesWithCount = db.categories.map(cat => {
      const count = db.products.filter(p =>
        p.active && (
          p.categoryId === cat._id ||
          p.category?.toLowerCase() === cat.name?.toLowerCase() ||
          p.category?.toLowerCase() === cat.slug?.toLowerCase()
        )
      ).length;
      return {
        ...cat,
        productCount: count,
      };
    });
    res.status(200).json({ success: true, data: categoriesWithCount, subcategories: db.subcategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCategory = (req, res) => {
  try {
    const name = req.body.name || 'New Category';
    const slug = req.body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCategory = {
      ...req.body,
      _id: `cat${Date.now()}`,
      slug,
      productCount: 0,
      active: req.body.active !== undefined ? req.body.active : true,
      createdAt: new Date().toISOString(),
    };
    db.categories.push(newCategory);
    db.save();
    res.status(201).json({ success: true, message: 'Category created', data: newCategory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCategory = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.categories.findIndex(c => c._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Category not found' });
    db.categories[index] = { ...db.categories[index], ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Category updated', data: db.categories[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCategory = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.categories.findIndex(c => c._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Category not found' });
    db.categories.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
