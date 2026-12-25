import express from 'express';
import {
    getPropertyOptions,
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
import uploadPropertyImages from '../middleware/propertyUpload.js';

const router = express.Router();

// Public form options (amenities and state/district/city lists).
router.get('/options', getPropertyOptions);

// Agent-owned listings. Ownership is always enforced on the server.
router.get('/agent/mine', protect, agentOnly, getAgentProperties);
router.post('/agent', protect, agentOnly, uploadPropertyImages, createAgentProperty);
router.put('/agent/:id', protect, agentOnly, uploadPropertyImages, updateAgentProperty);
router.delete('/agent/:id', protect, agentOnly, deleteAgentProperty);

// Admin moderation of agent submissions.
router.get('/admin/submissions', protect, adminOnly, getAdminPropertySubmissions);
router.patch('/admin/:id/review', protect, adminOnly, reviewAgentProperty);

// Public read-only access to approved agent listings. Keep this after fixed routes.
router.get('/', getPublicProperties);
router.get('/:id', getPublicProperty);

export default router;
