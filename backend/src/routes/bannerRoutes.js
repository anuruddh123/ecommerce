import express from 'express';
import {
  getBannersAndHomepage,
  createBanner,
  updateBanner,
  deleteBanner,
  updateHomepageSection,
} from '../controllers/bannerController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBannersAndHomepage);
router.post('/', protect, adminOnly, createBanner);
router.put('/sections/:sectionKey', protect, adminOnly, updateHomepageSection);
router.put('/:id', protect, adminOnly, updateBanner);
router.delete('/:id', protect, adminOnly, deleteBanner);

export default router;

