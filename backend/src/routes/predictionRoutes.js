import express from 'express';
import { createPrediction, getAdminPredictions } from '../controllers/predictionController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
const router = express.Router();
router.post('/', createPrediction);
router.get('/admin', protect, adminOnly, getAdminPredictions);
export default router;
