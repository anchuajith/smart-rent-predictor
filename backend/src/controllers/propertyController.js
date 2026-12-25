import mongoose from 'mongoose';
import Property from '../models/Property.js';

const allowedTypes = ['Apartment', 'Villa', 'Independent House', 'Studio'];

function serializeProperty(property) {
    const item = property.toObject ? property.toObject() : property;
    return {
        ...item,
        id: String(item._id || item.id),
        agent: item.agent
            ? (item.agent.name
                ? { id: String(item.agent._id || item.agent.id), name: item.agent.name, email: item.agent.email }
                : String(item.agent._id || item.agent))
            : null,
        reviewedBy: item.reviewedBy
            ? (item.reviewedBy.name
                ? { id: String(item.reviewedBy._id || item.reviewedBy.id), name: item.reviewedBy.name }
                : String(item.reviewedBy._id || item.reviewedBy))
            : null
    };
}

function validateProperty(body) {
    const errors = [];
    const requiredText = ['title', 'location', 'city'];

    for (const field of requiredText) {
        if (typeof body[field] !== 'string' || !body[field].trim()) {
            errors.push(`${field[0].toUpperCase()}${field.slice(1)} is required.`);
        }
    }

    for (const field of ['price', 'bedrooms', 'bathrooms', 'area']) {
        const value = Number(body[field]);
        if (body[field] === '' || body[field] === undefined || !Number.isFinite(value) || value < (field === 'area' ? 1 : 0)) {
            errors.push(`${field[0].toUpperCase()}${field.slice(1)} must be a valid non-negative number.`);
        }
    }

    if (!allowedTypes.includes(body.type)) errors.push('Select a valid property type.');
    if (body.image && (typeof body.image !== 'string' || body.image.length > 2000)) errors.push('Image URL is too long.');
    if (body.description && (typeof body.description !== 'string' || body.description.length > 5000)) errors.push('Description is too long.');
    if (body.coordinates !== undefined && (!Array.isArray(body.coordinates) || body.coordinates.length !== 2 || body.coordinates.some(value => !Number.isFinite(Number(value))))) {
        errors.push('Coordinates must contain latitude and longitude.');
    }
    if (body.amenities !== undefined && !Array.isArray(body.amenities) && typeof body.amenities !== 'string') {
        errors.push('Amenities must be a list.');
    }
    return errors;
}

function buildPropertyData(body) {
    const amenities = Array.isArray(body.amenities)
        ? body.amenities
        : String(body.amenities || '').split(',');

    const data = {
        title: body.title.trim(),
        location: body.location.trim(),
        city: body.city.trim(),
        price: Number(body.price),
        bedrooms: Number(body.bedrooms),
        bathrooms: Number(body.bathrooms),
        area: Number(body.area),
        type: body.type,
        image: typeof body.image === 'string' ? body.image.trim() : '',
        amenities: amenities.map(item => String(item).trim()).filter(Boolean).slice(0, 50),
        description: typeof body.description === 'string' ? body.description.trim() : ''
    };

    if (Array.isArray(body.coordinates)) data.coordinates = body.coordinates.map(Number);
    return data;
}

// Public listings: only active, approved agent submissions are exposed.
export const getPublicProperties = async (req, res, next) => {
    try {
        const properties = await Property.find({ status: 'approved', active: true })
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({
            success: true,
            count: properties.length,
            data: { properties: properties.map(serializeProperty) }
        });
    } catch (error) { next(error); }
};

export const getPublicProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ success: false, message: 'Property not found.' });
        }
        const property = await Property.findOne({ _id: id, status: 'approved', active: true }).lean();
        if (!property) return res.status(404).json({ success: false, message: 'Property not found.' });
        return res.status(200).json({ success: true, data: { property: serializeProperty(property) } });
    } catch (error) { next(error); }
};

export const getAgentProperties = async (req, res, next) => {
    try {
        const properties = await Property.find({ agent: req.user._id })
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({
            success: true,
            count: properties.length,
            data: { properties: properties.map(serializeProperty) }
        });
    } catch (error) { next(error); }
};

export const createAgentProperty = async (req, res, next) => {
    try {
        const errors = validateProperty(req.body);
        if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

        const property = await Property.create({
            ...buildPropertyData(req.body),
            agent: req.user._id,
            status: 'pending',
            active: true
        });

        return res.status(201).json({
            success: true,
            message: 'Property submitted successfully. It is pending admin approval.',
            data: { property: serializeProperty(property) }
        });
    } catch (error) { next(error); }
};

export const updateAgentProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid property ID.' });
        const errors = validateProperty(req.body);
        if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

        const property = await Property.findOne({ _id: id, agent: req.user._id });
        if (!property) return res.status(404).json({ success: false, message: 'Property not found in your listings.' });

        Object.assign(property, buildPropertyData(req.body));
        property.status = 'pending';
        property.reviewNote = '';
        property.reviewedBy = null;
        property.reviewedAt = null;
        property.active = true;
        await property.save();

        return res.status(200).json({
            success: true,
            message: 'Property updated and sent for admin review.',
            data: { property: serializeProperty(property) }
        });
    } catch (error) { next(error); }
};

export const deleteAgentProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid property ID.' });
        const property = await Property.findOneAndDelete({ _id: id, agent: req.user._id });
        if (!property) return res.status(404).json({ success: false, message: 'Property not found in your listings.' });
        return res.status(200).json({ success: true, message: 'Property deleted successfully.' });
    } catch (error) { next(error); }
};

export const getAdminPropertySubmissions = async (req, res, next) => {
    try {
        const filter = {};
        if (['pending', 'approved', 'rejected'].includes(req.query.status)) filter.status = req.query.status;
        const properties = await Property.find(filter)
            .populate('agent', 'name email')
            .populate('reviewedBy', 'name')
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({
            success: true,
            count: properties.length,
            data: { properties: properties.map(serializeProperty) }
        });
    } catch (error) { next(error); }
};

export const reviewAgentProperty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, reviewNote = '' } = req.body;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid property ID.' });
        if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ success: false, message: 'Status must be approved or rejected.' });
        if (typeof reviewNote !== 'string' || reviewNote.length > 1000) return res.status(400).json({ success: false, message: 'Review note must be 1000 characters or fewer.' });

        const property = await Property.findByIdAndUpdate(
            id,
            { $set: { status, reviewNote: reviewNote.trim(), reviewedBy: req.user._id, reviewedAt: new Date(), active: status === 'approved' } },
            { new: true, runValidators: true }
        ).populate('agent', 'name email').populate('reviewedBy', 'name');

        if (!property) return res.status(404).json({ success: false, message: 'Property not found.' });
        return res.status(200).json({
            success: true,
            message: `Property ${status} successfully.`,
            data: { property: serializeProperty(property) }
        });
    } catch (error) { next(error); }
};
