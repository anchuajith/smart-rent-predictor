import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured.');
    }

    return jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
    );
};

const userResponse = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    emailAlertsEnabled: user.emailAlertsEnabled !== false,
    approvalStatus: user.approvalStatus || 'approved'
});

// Normal customer registration
export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain at least 2 characters.'
            });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain between 8 and 128 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'user'
        });

        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: 'Registration successful.',
            data: {
                user: userResponse(user),
                token
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        next(error);
    }
};

// Public agent registration.
// The role and approval status are always assigned by the backend.
export const registerAgent = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain at least 2 characters.'
            });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain between 8 and 128 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const hashedPassword = await bcrypt.hash(password, 12);

        const agent = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,

            // Never accept role or approvalStatus from the request.
            role: 'agent',
            approvalStatus: 'pending',
            isActive: false
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful. Your account is waiting for administrator approval.',
            data: {
                user: userResponse(agent)
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        next(error);
    }
};

// Shared login implementation with role verification
const authenticate = async (req, res, next, expectedRole = null) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const passwordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        if (expectedRole && user.role !== expectedRole) {
            return res.status(403).json({
                success: false,
                message: `This account cannot access the ${expectedRole} login.`
            });
        }

        // Agent approval must be checked before issuing a token.
        if (user.role === 'agent') {
            const approvalStatus = user.approvalStatus || 'approved';

            if (approvalStatus === 'pending') {
                return res.status(403).json({
                    success: false,
                    status: 'pending',
                    message: 'Your registration is awaiting administrator approval.'
                });
            }

            if (approvalStatus === 'rejected') {
                return res.status(403).json({
                    success: false,
                    status: 'rejected',
                    message: 'Your agent registration has been rejected. Please contact the administrator.'
                });
            }
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated.'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            data: {
                user: userResponse(user),
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

export const login = (req, res, next) =>
    authenticate(req, res, next);

export const adminLogin = (req, res, next) =>
    authenticate(req, res, next, 'admin');

export const agentLogin = (req, res, next) =>
    authenticate(req, res, next, 'agent');

export const userLogin = (req, res, next) =>
    authenticate(req, res, next, 'user');

// Current authenticated user
export const getMe = async (req, res, next) => {
    try {
        return res.status(200).json({
            success: true,
            data: {
                user: userResponse(req.user)
            }
        });
    } catch (error) {
        next(error);
    }
};


// Update the authenticated agent's profile.
export const updateAgentProfile = async (req, res, next) => {
    try {
        const { name, email } = req.body;

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required.'
            });
        }

        if (name.trim().length < 2 || name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain between 2 and 100 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedEmail.length > 150 ||
            !emailPattern.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.'
            });
        }

        const agent = await User.findById(req.user._id);

        if (!agent || agent.role !== 'agent') {
            return res.status(404).json({
                success: false,
                message: 'Agent account not found.'
            });
        }

        agent.name = name.trim();
        agent.email = normalizedEmail;

        await agent.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: {
                user: userResponse(agent)
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This email address is already registered.'
            });
        }

        next(error);
    }
};


// Change the authenticated agent's password.
export const changeAgentPassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            typeof confirmPassword !== 'string' ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: 'All password fields are required.'
            });
        }

        if (newPassword.length < 8 || newPassword.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'New password must contain between 8 and 128 characters.'
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password and confirmation do not match.'
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from the current password.'
            });
        }

        const agent = await User.findById(req.user._id).select('+password');

        if (!agent || agent.role !== 'agent') {
            return res.status(404).json({
                success: false,
                message: 'Agent account not found.'
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            agent.password
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        agent.password = await bcrypt.hash(newPassword, 12);
        await agent.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please sign in again.'
        });
    } catch (error) {
        next(error);
    }
};


// Update the authenticated customer's profile.
export const updateUserProfile = async (req, res, next) => {
    try {
        const { name, email } = req.body;

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required.'
            });
        }

        if (name.trim().length < 2 || name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain between 2 and 100 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailPattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

        if (normalizedEmail.length > 150 || !emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.'
            });
        }

        const customer = await User.findById(req.user._id);

        if (!customer || customer.role !== 'user') {
            return res.status(404).json({
                success: false,
                message: 'Customer account not found.'
            });
        }

        customer.name = name.trim();
        customer.email = normalizedEmail;
        await customer.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: { user: userResponse(customer) }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This email address is already registered.'
            });
        }
        next(error);
    }
};

// Change the authenticated customer's password.
export const changeUserPassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            typeof confirmPassword !== 'string' ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: 'All password fields are required.'
            });
        }

        if (newPassword.length < 8 || newPassword.length > 128) {
            return res.status(400).json({
                success: false,
                message: 'New password must contain between 8 and 128 characters.'
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password and confirmation do not match.'
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from the current password.'
            });
        }

        const customer = await User.findById(req.user._id).select('+password');

        if (!customer || customer.role !== 'user') {
            return res.status(404).json({
                success: false,
                message: 'Customer account not found.'
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            customer.password
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        customer.password = await bcrypt.hash(newPassword, 12);
        await customer.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please sign in again.'
        });
    } catch (error) {
        next(error);
    }
};
