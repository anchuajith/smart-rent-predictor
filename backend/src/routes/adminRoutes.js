
import express from 'express';

import {
    createAgent,
    getAgents,
    updateAgentStatus
} from '../controllers/adminController.js';

import {
    protect,
    adminOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes in this file require administrator access.
router.use(protect, adminOnly);

router.post('/agents', createAgent);
router.get('/agents', getAgents);
router.patch('/agents/:id/status', updateAgentStatus);

export default router;
