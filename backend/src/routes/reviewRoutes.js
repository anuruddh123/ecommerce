import express from 'express';
import { getReviews, addReview, moderateReview, deleteReview } from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getReviews);
router.post('/', addReview);
router.put('/:id/moderate', protect, adminOnly, moderateReview);
router.delete('/:id', protect, adminOnly, deleteReview);

export default router;

