import express from 'express';
import { getSettings, updateSettings, clearDemoData, resetDemoData } from '../controllers/settingsController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', protect, adminOnly, updateSettings);
router.post('/clear-demo-data', protect, adminOnly, clearDemoData);
router.post('/reset-demo-data', protect, adminOnly, resetDemoData);

export default router;
