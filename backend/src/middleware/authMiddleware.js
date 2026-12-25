import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please log in.'
            });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token is missing.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account is unavailable. Please log in again.'
            });
        }

        // Re-check agent approval on every protected request.
        if (user.role === 'agent' && user.approvalStatus !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Approved agent access is required.'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        if (
            error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError'
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired authentication token.'
            });
        }

        next(error);
    }
};

export const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Administrator access required.'
        });
    }
    next();
};

export const agentOnly = (req, res, next) => {
    if (
        !req.user ||
        req.user.role !== 'agent' ||
        req.user.approvalStatus !== 'approved' ||
        !req.user.isActive
    ) {
        return res.status(403).json({
            success: false,
            message: 'Approved and active agent access is required.'
        });
    }
    next();
};

export const userOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'user' || !req.user.isActive) {
        return res.status(403).json({
            success: false,
            message: 'Customer account access is required.'
        });
    }
    next();
};
