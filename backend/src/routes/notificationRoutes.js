import express from 'express';
import {
    getNotifications,
    updateNotificationRead,
    markAllNotificationsRead,
    updateAlertPreferences
} from '../controllers/notificationController.js';
import { protect, userOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, userOnly);
router.get('/', getNotifications);
router.patch('/read-all', markAllNotificationsRead);
router.patch('/preferences', updateAlertPreferences);
router.patch('/:id/read', updateNotificationRead);

export default router;
