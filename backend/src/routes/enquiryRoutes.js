import express from 'express';
import {
    createEnquiry,
    getCustomerEnquiries,
    getAgentEnquiries,
    updateEnquiryStatus
} from '../controllers/enquiryController.js';
import { protect, userOnly, agentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, userOnly, createEnquiry);
router.get('/mine', protect, userOnly, getCustomerEnquiries);
router.get('/agent/mine', protect, agentOnly, getAgentEnquiries);
router.patch('/agent/:id/status', protect, agentOnly, updateEnquiryStatus);

export default router;
