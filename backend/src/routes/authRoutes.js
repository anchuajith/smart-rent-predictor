import express from 'express';

import {
    register,
    registerAgent,
    login,
    adminLogin,
    agentLogin,
    userLogin,
    getMe
} from '../controllers/authController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Customer registration
router.post('/register', register);

// Public agent registration
router.post('/agent/register', registerAgent);

// Role-specific login
router.post('/login', login);
router.post('/admin/login', adminLogin);
router.post('/agent/login', agentLogin);
router.post('/user/login', userLogin);

// Authenticated user information
router.get('/me', protect, getMe);

export default router;