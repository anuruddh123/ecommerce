import { db } from '../config/db.js';

export const getProducts = (req, res) => {
  try {
    let result = [...db.products];
    const {
      search,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      onSale,
      featured,
      trending,
      newArrival,
      bestSeller,
      sort,
      page = 1,
      limit = 100,
    } = req.query;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    if (category) {
      result = result.filter(p => p.categoryId === category || p.category?.toLowerCase() === category.toLowerCase());
    }

    if (subcategory) {
      result = result.filter(p => p.subcategoryId === subcategory || p.subcategory?.toLowerCase() === subcategory.toLowerCase());
    }

    if (brand) {
      const brandList = Array.isArray(brand) ? brand : [brand];
      result = result.filter(p => brandList.some(b => b === p.brandId || b.toLowerCase() === p.brand?.toLowerCase()));
    }

    if (minPrice) {
      result = result.filter(p => (p.discountPrice || p.price) >= Number(minPrice));
    }

    if (maxPrice) {
      result = result.filter(p => (p.discountPrice || p.price) <= Number(maxPrice));
    }

    if (minRating) {
      result = result.filter(p => p.rating >= Number(minRating));
    }

    if (inStock === 'true') {
      result = result.filter(p => p.stock > 0);
    }

    if (onSale === 'true') {
      result = result.filter(p => p.discountPercentage > 0);
    }

    if (featured === 'true') {
      result = result.filter(p => p.featured);
    }

    if (trending === 'true') {
      result = result.filter(p => p.trending);
    }

    if (newArrival === 'true') {
      result = result.filter(p => p.newArrival);
    }

    if (bestSeller === 'true') {
      result = result.filter(p => p.bestSeller);
    }

    // Sorting
    switch (sort) {
      case 'price-low':
        result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case 'price-high':
        result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'reviews':
        result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        break;
      case 'discount':
        result.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default:
        break;
    }

    const total = result.length;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedProducts = result.slice(startIndex, startIndex + limitNum);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: paginatedProducts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductByIdOrSlug = (req, res) => {
  try {
    const { identifier } = req.params;
    const product = db.products.find(p => p._id === identifier || p.slug === identifier);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = (req, res) => {
  try {
    const name = req.body.name || 'New Product';
    const slug = req.body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    const newProduct = {
      ...req.body,
      _id: `p${Date.now()}`,
      slug,
      rating: req.body.rating || 5.0,
      reviewCount: req.body.reviewCount || 0,
      active: req.body.active !== undefined ? req.body.active : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    db.save();

    res.status(201).json({ success: true, message: 'Product created successfully', data: newProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.products.findIndex(p => p._id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    db.products[index] = {
      ...db.products[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    db.save();

    res.status(200).json({ success: true, message: 'Product updated successfully', data: db.products[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.products.findIndex(p => p._id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    db.products.splice(index, 1);
    db.save();

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
