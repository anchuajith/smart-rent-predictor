import express from 'express';

import {
    createAgent,
    getAgents,
    updateAgentApproval,
    updateAgentStatus
} from '../controllers/adminController.js';

import {
    protect,
    adminOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Every route requires administrator authentication.
router.use(protect, adminOnly);

// Agent management
router.post('/agents', createAgent);
router.get('/agents', getAgents);

// Registration approval/rejection
router.patch('/agents/:id/approval', updateAgentApproval);

// Activate/deactivate an already-approved agent
router.patch('/agents/:id/status', updateAgentStatus);

export default router;