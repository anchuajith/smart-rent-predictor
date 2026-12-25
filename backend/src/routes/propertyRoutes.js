import express from 'express';
import {
    getPublicProperties,
    getPublicProperty,
    getAgentProperties,
    createAgentProperty,
    updateAgentProperty,
    deleteAgentProperty,
    getAdminPropertySubmissions,
    reviewAgentProperty
} from '../controllers/propertyController.js';
import { protect, adminOnly, agentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Agent-owned listings. Ownership is always enforced on the server.
router.get('/agent/mine', protect, agentOnly, getAgentProperties);
router.post('/agent', protect, agentOnly, createAgentProperty);
router.put('/agent/:id', protect, agentOnly, updateAgentProperty);
router.delete('/agent/:id', protect, agentOnly, deleteAgentProperty);

// Admin moderation of agent submissions.
router.get('/admin/submissions', protect, adminOnly, getAdminPropertySubmissions);
router.patch('/admin/:id/review', protect, adminOnly, reviewAgentProperty);

// Public read-only access to approved agent listings. Keep this after fixed routes.
router.get('/', getPublicProperties);
router.get('/:id', getPublicProperty);

export default router;
