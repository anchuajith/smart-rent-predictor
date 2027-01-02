import express from 'express';
import { getAdminPages, createAdminPage, updateAdminPage, deleteAdminPage, getPublishedPage, uploadAdminPageImage } from '../controllers/pageController.js';
import uploadPageImage from '../middleware/pageUpload.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/public/:slug', getPublishedPage);
router.get('/admin', protect, adminOnly, getAdminPages);
router.post('/admin/upload', protect, adminOnly, uploadPageImage, uploadAdminPageImage);
router.post('/admin', protect, adminOnly, createAdminPage);
router.put('/admin/:id', protect, adminOnly, updateAdminPage);
router.delete('/admin/:id', protect, adminOnly, deleteAdminPage);
export default router;
