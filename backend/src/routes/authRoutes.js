
import express from 'express';

import {
    register,
    registerAgent,
    login,
    adminLogin,
    agentLogin,
    userLogin,
    getMe,
    updateAgentProfile,
    changeAgentPassword
} from '../controllers/authController.js';

import {
    protect,
    agentOnly
} from '../middleware/authMiddleware.js';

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

// Agent account management
router.put('/agent/profile', protect, agentOnly, updateAgentProfile);
router.put('/agent/password', protect, agentOnly, changeAgentPassword);

export default router;
