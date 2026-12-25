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
    changeAgentPassword,
    updateUserProfile,
    changeUserPassword
} from '../controllers/authController.js';

import {
    protect,
    agentOnly,
    userOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Public customer and agent registration.
router.post('/register', register);
router.post('/agent/register', registerAgent);

// Role-specific login.
router.post('/login', login);
router.post('/admin/login', adminLogin);
router.post('/agent/login', agentLogin);
router.post('/user/login', userLogin);

// Authenticated account information.
router.get('/me', protect, getMe);

// Customer account management.
router.put('/user/profile', protect, userOnly, updateUserProfile);
router.put('/user/password', protect, userOnly, changeUserPassword);

// Agent account management.
router.put('/agent/profile', protect, agentOnly, updateAgentProfile);
router.put('/agent/password', protect, agentOnly, changeAgentPassword);

export default router;
