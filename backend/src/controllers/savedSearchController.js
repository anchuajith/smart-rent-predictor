import mongoose from 'mongoose';
import SavedSearch from '../models/SavedSearch.js';

const allowedFilterFields = [
    'location', 'state', 'district', 'city', 'type',
    'bedrooms', 'minPrice', 'maxPrice', 'amenity', 'sort'
];

function cleanFilters(input = {}) {
    const filters = {};
    for (const field of allowedFilterFields) {
        const value = input[field];
        if (typeof value === 'string') filters[field] = value.trim().slice(0, 180);
        else if (value !== undefined && value !== null && ['bedrooms', 'minPrice', 'maxPrice'].includes(field)) {
            filters[field] = String(value).slice(0, 20);
        }
    }
    if (!filters.sort || !['newest', 'low', 'high', 'rating', 'popular'].includes(filters.sort)) {
        filters.sort = 'newest';
    }
    return filters;
}

export const getSavedSearches = async (req, res, next) => {
    try {
        const searches = await SavedSearch.find({ customer: req.user._id })
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({ success: true, count: searches.length, data: { searches } });
    } catch (error) { next(error); }
};

export const createSavedSearch = async (req, res, next) => {
    try {
        const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
        if (title.length < 2 || title.length > 100) {
            return res.status(400).json({ success: false, message: 'Search name must be between 2 and 100 characters.' });
        }
        if (!req.body.filters || typeof req.body.filters !== 'object' || Array.isArray(req.body.filters)) {
            return res.status(400).json({ success: false, message: 'Valid search filters are required.' });
        }
        const count = await SavedSearch.countDocuments({ customer: req.user._id });
        if (count >= 50) {
            return res.status(400).json({ success: false, message: 'You can save up to 50 searches. Delete an older search to save another.' });
        }
        const search = await SavedSearch.create({
            customer: req.user._id,
            title,
            filters: cleanFilters(req.body.filters)
        });
        return res.status(201).json({ success: true, message: 'Search saved successfully.', data: { search } });
    } catch (error) { next(error); }
};

export const updateSavedSearch = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid saved search ID.' });
        }
        const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
        if (title.length < 2 || title.length > 100) {
            return res.status(400).json({ success: false, message: 'Search name must be between 2 and 100 characters.' });
        }
        const search = await SavedSearch.findOneAndUpdate(
            { _id: req.params.id, customer: req.user._id },
            { $set: { title } },
            { new: true, runValidators: true }
        );
        if (!search) return res.status(404).json({ success: false, message: 'Saved search not found.' });
        return res.status(200).json({ success: true, message: 'Saved search renamed.', data: { search } });
    } catch (error) { next(error); }
};

export const deleteSavedSearch = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid saved search ID.' });
        }
        const search = await SavedSearch.findOneAndDelete({ _id: req.params.id, customer: req.user._id });
        if (!search) return res.status(404).json({ success: false, message: 'Saved search not found.' });
        return res.status(200).json({ success: true, message: 'Saved search deleted.' });
    } catch (error) { next(error); }
};
