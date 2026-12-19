
import express from 'express';

import {
    register,
    login,
    adminLogin,
    agentLogin,
    userLogin,
    getMe
} from '../controllers/authController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);

// Role-specific login endpoints
router.post('/login', login);
router.post('/admin/login', adminLogin);
router.post('/agent/login', agentLogin);
router.post('/user/login', userLogin);

router.get('/me', protect, getMe);

export default router;
