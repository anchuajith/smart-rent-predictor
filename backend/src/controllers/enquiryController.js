import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Property from '../models/Property.js';

const populateFields = [
    { path: 'property', select: 'title location city district state price image images status active' },
    { path: 'customer', select: 'name email' },
    { path: 'agent', select: 'name email' }
];

export const createEnquiry = async (req, res, next) => {
    try {
        const { propertyId, type = 'general', message, phone, preferredVisitDate = null } = req.body;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({ success: false, message: 'Select a valid property.' });
        }
        if (!['general', 'visit'].includes(type)) {
            return res.status(400).json({ success: false, message: 'Select a valid enquiry type.' });
        }
        if (typeof message !== 'string' || message.trim().length < 5 || message.trim().length > 2000) {
            return res.status(400).json({ success: false, message: 'Message must contain between 5 and 2000 characters.' });
        }
        if (typeof phone !== 'string' || !/^[+0-9()\-\s]{7,25}$/.test(phone.trim())) {
            return res.status(400).json({ success: false, message: 'Enter a valid contact phone number.' });
        }

        let visitDate = null;
        if (type === 'visit') {
            if (!preferredVisitDate || Number.isNaN(Date.parse(preferredVisitDate))) {
                return res.status(400).json({ success: false, message: 'Choose a preferred visit date.' });
            }
            visitDate = new Date(preferredVisitDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (visitDate < today) {
                return res.status(400).json({ success: false, message: 'Visit date cannot be in the past.' });
            }
        }

        const property = await Property.findOne({
            _id: propertyId,
            status: 'approved',
            active: true
        }).select('_id agent title');

        if (!property) {
            return res.status(404).json({ success: false, message: 'This property is no longer available.' });
        }

        if (String(property.agent) === String(req.user._id)) {
            return res.status(400).json({ success: false, message: 'You cannot send an enquiry for your own property listing.' });
        }

        const enquiry = await Enquiry.create({
            property: property._id,
            customer: req.user._id,
            agent: property.agent,
            type,
            message: message.trim(),
            phone: phone.trim(),
            preferredVisitDate: visitDate
        });

        await enquiry.populate(populateFields);
        return res.status(201).json({
            success: true,
            message: type === 'visit' ? 'Your visit request has been sent to the agent.' : 'Your enquiry has been sent to the agent.',
            data: { enquiry }
        });
    } catch (error) {
        next(error);
    }
};

export const getCustomerEnquiries = async (req, res, next) => {
    try {
        const enquiries = await Enquiry.find({ customer: req.user._id })
            .populate(populateFields)
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({ success: true, count: enquiries.length, data: { enquiries } });
    } catch (error) {
        next(error);
    }
};

export const getAgentEnquiries = async (req, res, next) => {
    try {
        const enquiries = await Enquiry.find({ agent: req.user._id })
            .populate(populateFields)
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({ success: true, count: enquiries.length, data: { enquiries } });
    } catch (error) {
        next(error);
    }
};

export const updateEnquiryStatus = async (req, res, next) => {
    try {
        const { status, agentNote = '' } = req.body;
        const allowed = ['contacted', 'visit_accepted', 'visit_rejected', 'closed'];

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
        }
        if (!allowed.includes(status)) {
            return res.status(400).json({ success: false, message: 'Select a valid enquiry status.' });
        }
        if (typeof agentNote !== 'string' || agentNote.length > 1000) {
            return res.status(400).json({ success: false, message: 'Agent note must be 1000 characters or fewer.' });
        }

        const enquiry = await Enquiry.findOneAndUpdate(
            { _id: req.params.id, agent: req.user._id },
            { $set: { status, agentNote: agentNote.trim(), statusUpdatedAt: new Date() } },
            { new: true, runValidators: true }
        ).populate(populateFields);

        if (!enquiry) {
            return res.status(404).json({ success: false, message: 'Enquiry not found.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Enquiry status updated.',
            data: { enquiry }
        });
    } catch (error) {
        next(error);
    }
};
