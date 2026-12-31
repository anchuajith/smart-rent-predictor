import mongoose from 'mongoose';
import Notification from '../models/Notification.js';

export const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ customer: req.user._id })
            .populate('property', 'title location city district price image images')
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        const unreadCount = await Notification.countDocuments({
            customer: req.user._id,
            readAt: null
        });

        return res.status(200).json({
            success: true,
            data: { notifications, unreadCount }
        });
    } catch (error) {
        next(error);
    }
};

export const updateNotificationRead = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid notification ID.' });
        }

        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, customer: req.user._id },
            { $set: { readAt: new Date() } },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Notification marked as read.',
            data: { notification }
        });
    } catch (error) {
        next(error);
    }
};

export const markAllNotificationsRead = async (req, res, next) => {
    try {
        await Notification.updateMany(
            { customer: req.user._id, readAt: null },
            { $set: { readAt: new Date() } }
        );

        return res.status(200).json({
            success: true,
            message: 'All notifications marked as read.'
        });
    } catch (error) {
        next(error);
    }
};

export const updateAlertPreferences = async (req, res, next) => {
    try {
        if (typeof req.body.emailAlertsEnabled !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'emailAlertsEnabled must be true or false.'
            });
        }

        req.user.emailAlertsEnabled = req.body.emailAlertsEnabled;
        await req.user.save();

        return res.status(200).json({
            success: true,
            message: req.user.emailAlertsEnabled
                ? 'Email property alerts enabled.'
                : 'Email property alerts disabled.',
            data: {
                preferences: {
                    emailAlertsEnabled: req.user.emailAlertsEnabled
                }
            }
        });
    } catch (error) {
        next(error);
    }
};
