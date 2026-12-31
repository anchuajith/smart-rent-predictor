import mongoose from 'mongoose';
import Property from '../models/Property.js';
import { propertyAmenities, propertyLocations } from '../config/propertyOptions.js';
import { notifyCustomersAboutApprovedProperty } from '../services/propertyAlertService.js';

const allowedTypes = ['Apartment', 'Villa', 'Independent House', 'Studio'];

function parseArray(value) {
    if (Array.isArray(value)) return value;
    if (typeof value !== 'string' || !value.trim()) return [];
    try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; }
    catch { return value.split(',').map(item => item.trim()).filter(Boolean); }
}

function serializeProperty(property) {
    const item = property.toObject ? property.toObject() : property;
    const images = Array.isArray(item.images) && item.images.length ? item.images : (item.image ? [item.image] : []);
    return {
        ...item,
        id: String(item._id || item.id),
        images,
        image: item.image || images[0] || '',
        agent: item.agent ? (item.agent.name
            ? { id: String(item.agent._id || item.agent.id), name: item.agent.name, email: item.agent.email }
            : String(item.agent._id || item.agent)) : null,
        reviewedBy: item.reviewedBy ? (item.reviewedBy.name
            ? { id: String(item.reviewedBy._id || item.reviewedBy.id), name: item.reviewedBy.name }
            : String(item.reviewedBy._id || item.reviewedBy)) : null
    };
}

function validateProperty(body, allowedAmenities = propertyAmenities) {
    const errors = [];
    for (const field of ['title', 'location', 'state', 'district', 'city']) {
        if (typeof body[field] !== 'string' || !body[field].trim()) errors.push(`${field[0].toUpperCase()}${field.slice(1)} is required.`);
    }
    for (const field of ['price', 'bedrooms', 'bathrooms', 'area']) {
        const value = Number(body[field]);
        if (body[field] === '' || body[field] === undefined || !Number.isFinite(value) || value < (field === 'area' ? 1 : 0)) {
            errors.push(`${field[0].toUpperCase()}${field.slice(1)} must be a valid non-negative number.`);
        }
    }
    if (!allowedTypes.includes(body.type)) errors.push('Select a valid property type.');
    if (body.description && (typeof body.description !== 'string' || body.description.length > 5000)) errors.push('Description is too long.');
    const districts = propertyLocations.states[body.state]?.districts;
    if (districts && !Object.prototype.hasOwnProperty.call(districts, body.district)) errors.push('Select a valid district for the selected state.');
    if (districts?.[body.district] && !districts[body.district].includes(body.city)) errors.push('Select a valid city for the selected district.');
    const amenities = parseArray(body.amenities);
    if (amenities.some(item => typeof item !== 'string' || !allowedAmenities.includes(item))) errors.push('One or more selected amenities are invalid.');
    return errors;
}

function buildPropertyData(body, files = [], existingImages = [], allowedAmenities = propertyAmenities) {
    const amenities = [...new Set(parseArray(body.amenities).filter(item => typeof item === 'string' && allowedAmenities.includes(item)))];
    const uploaded = files.map(file => `/uploads/properties/${file.filename}`);
    const images = [...existingImages, ...uploaded].slice(0, 8);
    return {
        title: body.title.trim(), location: body.location.trim(), state: body.state.trim(),
        district: body.district.trim(), city: body.city.trim(), price: Number(body.price),
        bedrooms: Number(body.bedrooms), bathrooms: Number(body.bathrooms), area: Number(body.area),
        type: body.type, images, image: images[0] || '', amenities,
        description: typeof body.description === 'string' ? body.description.trim() : ''
    };
}

export const getPropertyOptions = async (_req, res) => res.status(200).json({
    success: true,
    data: { amenities: propertyAmenities, locations: propertyLocations, propertyTypes: allowedTypes }
});

function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getPublicProperties = async (req, res, next) => {
    try {
        const filter = { status: 'approved', active: true };
        const exactFields = ['state', 'district', 'city', 'type'];

        for (const field of exactFields) {
            const value = typeof req.query[field] === 'string' ? req.query[field].trim() : '';
            if (value) filter[field] = new RegExp(`^${escapeRegex(value)}$`, 'i');
        }

        const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
        if (location) {
            const expression = new RegExp(escapeRegex(location), 'i');
            filter.$or = [
                { location: expression },
                { city: expression },
                { district: expression },
                { state: expression }
            ];
        }

        const minPrice = req.query.minPrice === undefined || req.query.minPrice === '' ? null : Number(req.query.minPrice);
        const maxPrice = req.query.maxPrice === undefined || req.query.maxPrice === '' ? null : Number(req.query.maxPrice);
        const bedrooms = req.query.bedrooms === undefined || req.query.bedrooms === '' ? null : Number(req.query.bedrooms);

        if (minPrice !== null || maxPrice !== null) {
            if ((minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
                (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0))) {
                return res.status(400).json({ success: false, message: 'Rent range must contain valid non-negative amounts.' });
            }
            filter.price = {};
            if (minPrice !== null) filter.price.$gte = minPrice;
            if (maxPrice !== null) filter.price.$lte = maxPrice;
            if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
                return res.status(400).json({ success: false, message: 'Minimum rent cannot exceed maximum rent.' });
            }
        }

        if (bedrooms !== null) {
            if (!Number.isInteger(bedrooms) || bedrooms < 0) {
                return res.status(400).json({ success: false, message: 'Minimum bedrooms must be a valid non-negative number.' });
            }
            filter.bedrooms = { $gte: bedrooms };
        }

        const amenity = typeof req.query.amenity === 'string' ? req.query.amenity.trim() : '';
        if (amenity) filter.amenities = amenity;

        const sortOptions = {
            newest: { createdAt: -1 },
            low: { price: 1, createdAt: -1 },
            high: { price: -1, createdAt: -1 },
            rating: { rating: -1, createdAt: -1 },
            popular: { popularity: -1, createdAt: -1 }
        };
        const sort = sortOptions[req.query.sort] ? req.query.sort : 'newest';
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const requestedLimit = Number.parseInt(req.query.limit, 10) || 9;
        const limit = Math.min(1000, Math.max(1, requestedLimit));
        const skip = (page - 1) * limit;

        const [properties, total] = await Promise.all([
            Property.find(filter).sort(sortOptions[sort]).skip(skip).limit(limit).lean(),
            Property.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: properties.length,
            data: {
                properties: properties.map(serializeProperty),
                pagination: { total, page, limit, pages: Math.ceil(total / limit) },
                filters: { sort }
            }
        });
    } catch (error) { next(error); }
};

export const getPublicProperty = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(404).json({ success: false, message: 'Property not found.' });
        const property = await Property.findOne({ _id: req.params.id, status: 'approved', active: true }).lean();
        if (!property) return res.status(404).json({ success: false, message: 'Property not found.' });
        return res.status(200).json({ success: true, data: { property: serializeProperty(property) } });
    } catch (error) { next(error); }
};

export const getAgentProperties = async (req, res, next) => {
    try {
        const properties = await Property.find({ agent: req.user._id }).sort({ createdAt: -1 }).lean();
        return res.status(200).json({ success: true, count: properties.length, data: { properties: properties.map(serializeProperty) } });
    } catch (error) { next(error); }
};

export const createAgentProperty = async (req, res, next) => {
    try {
        const errors = validateProperty(req.body);
        if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });
        if (!req.files?.length) return res.status(400).json({ success: false, message: 'Upload at least one property image.' });
        const property = await Property.create({ ...buildPropertyData(req.body, req.files), agent: req.user._id, status: 'pending', active: true });
        return res.status(201).json({ success: true, message: 'Property submitted successfully. It is pending admin approval.', data: { property: serializeProperty(property) } });
    } catch (error) { next(error); }
};

export const updateAgentProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid property ID.' });
        const property = await Property.findOne({ _id: id, agent: req.user._id });
        if (!property) return res.status(404).json({ success: false, message: 'Property not found in your listings.' });

        // Existing listings may contain amenities from an older options list.
        // Keep those values valid while editing so agents can retain or remove them.
        const existingAmenities = Array.isArray(property.amenities) ? property.amenities : [];
        const allowedAmenities = [...new Set([...propertyAmenities, ...existingAmenities])];
        const errors = validateProperty(req.body, allowedAmenities);
        if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

        const retainedImages = parseArray(req.body.retainedImages);
        const oldImages = property.images?.length ? property.images : (property.image ? [property.image] : []);
        const allowedRetained = retainedImages.filter(image => oldImages.includes(image));
        const files = req.files || [];
        if (!allowedRetained.length && !files.length) return res.status(400).json({ success: false, message: 'Keep or upload at least one property image.' });
        Object.assign(property, buildPropertyData(req.body, files, allowedRetained, allowedAmenities));
        property.status = 'pending'; property.reviewNote = ''; property.reviewedBy = null; property.reviewedAt = null; property.active = true;
        await property.save();
        return res.status(200).json({ success: true, message: 'Property updated and sent for admin review.', data: { property: serializeProperty(property) } });
    } catch (error) { next(error); }
};

export const deleteAgentProperty = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid property ID.' });
        const property = await Property.findOneAndDelete({ _id: req.params.id, agent: req.user._id });
        if (!property) return res.status(404).json({ success: false, message: 'Property not found in your listings.' });
        return res.status(200).json({ success: true, message: 'Property deleted successfully.' });
    } catch (error) { next(error); }
};

export const getAdminPropertySubmissions = async (req, res, next) => {
    try {
        const filter = {};
        if (['pending', 'approved', 'rejected'].includes(req.query.status)) filter.status = req.query.status;
        const properties = await Property.find(filter).populate('agent', 'name email').populate('reviewedBy', 'name').sort({ createdAt: -1 }).lean();
        return res.status(200).json({ success: true, count: properties.length, data: { properties: properties.map(serializeProperty) } });
    } catch (error) { next(error); }
};

export const reviewAgentProperty = async (req, res, next) => {
    try {
        const { status, reviewNote = '' } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid property ID.' });
        if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ success: false, message: 'Status must be approved or rejected.' });
        if (typeof reviewNote !== 'string' || reviewNote.length > 1000) return res.status(400).json({ success: false, message: 'Review note must be 1000 characters or fewer.' });
        const previous = await Property.findById(req.params.id).select('status');
        if (!previous) return res.status(404).json({ success: false, message: 'Property not found.' });

        const property = await Property.findByIdAndUpdate(req.params.id, { $set: { status, reviewNote: reviewNote.trim(), reviewedBy: req.user._id, reviewedAt: new Date(), active: status === 'approved' } }, { new: true, runValidators: true }).populate('agent', 'name email').populate('reviewedBy', 'name');
        if (!property) return res.status(404).json({ success: false, message: 'Property not found.' });

        let alertSummary = null;
        if (status === 'approved' && previous.status !== 'approved') {
            try {
                alertSummary = await notifyCustomersAboutApprovedProperty(property);
            } catch (alertError) {
                // Approval must remain successful even if notification processing has a problem.
                console.error('Property approved, but customer alerts could not be processed:', alertError);
                alertSummary = { error: 'Property approved, but alert processing failed. Check backend logs.' };
            }
        }

        return res.status(200).json({
            success: true,
            message: `Property ${status} successfully.`,
            data: {
                property: serializeProperty(property),
                alerts: alertSummary
            }
        });
    } catch (error) { next(error); }
};
