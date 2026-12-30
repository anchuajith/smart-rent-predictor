import express from 'express';
import {
    getSavedSearches,
    createSavedSearch,
    updateSavedSearch,
    deleteSavedSearch
} from '../controllers/savedSearchController.js';
import { protect, userOnly } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protect, userOnly);
router.get('/', getSavedSearches);
router.post('/', createSavedSearch);
router.patch('/:id', updateSavedSearch);
router.delete('/:id', deleteSavedSearch);

export default router;
