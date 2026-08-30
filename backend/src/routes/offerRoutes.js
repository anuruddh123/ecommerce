import express from 'express';
import { getOffers, createOffer, updateOffer, deleteOffer, updateFlashSale } from '../controllers/offerController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getOffers);
router.post('/', protect, adminOnly, createOffer);
router.put('/flash-sale', protect, adminOnly, updateFlashSale);
router.put('/:id', protect, adminOnly, updateOffer);
router.delete('/:id', protect, adminOnly, deleteOffer);

export default router;

