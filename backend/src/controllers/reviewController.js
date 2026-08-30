import { db } from '../config/db.js';

export const getReviews = (req, res) => {
  try {
    const { productId } = req.query;
    let reviews = [...db.reviews];
    if (productId) {
      reviews = reviews.filter(r => r.productId === productId && r.approved);
    }
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addReview = (req, res) => {
  try {
    const { productId, rating, title, comment, userName } = req.body;
    const newReview = {
      _id: `rev${Date.now()}`,
      productId,
      userId: req.user?._id || 'guest',
      userName: userName || req.user?.name || 'Customer',
      rating: Number(rating) || 5,
      title: title || '',
      comment: comment || '',
      helpful: 0,
      verifiedPurchase: true,
      approved: false, // requires admin moderation
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(newReview);
    db.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully! It will appear once approved by admin.',
      data: newReview,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const moderateReview = (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body;
    const index = db.reviews.findIndex(r => r._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Review not found' });

    db.reviews[index].approved = approved;
    db.save();

    res.status(200).json({
      success: true,
      message: `Review ${approved ? 'approved' : 'rejected'}`,
      data: db.reviews[index],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteReview = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.reviews.findIndex(r => r._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Review not found' });
    db.reviews.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
