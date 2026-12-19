
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';

// Create an agent account
export const createAgent = async (req, res, next) => {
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

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const agent = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'agent',
            isActive: true,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: 'Agent account created successfully.',
            data: {
                agent: {
                    id: agent._id,
                    name: agent.name,
                    email: agent.email,
                    role: agent.role,
                    isActive: agent.isActive,
                    createdAt: agent.createdAt
                }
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

// List all agents
export const getAgents = async (req, res, next) => {
    try {
        const agents = await User.find({
            role: 'agent'
        })
            .select('name email role isActive createdAt createdBy')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: agents.length,
            data: { agents }
        });
    } catch (error) {
        next(error);
    }
};

// Activate or deactivate an agent
export const updateAgentStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid agent ID.'
            });
        }

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isActive must be true or false.'
            });
        }

        const agent = await User.findOneAndUpdate(
            {
                _id: id,
                role: 'agent'
            },
            { $set: { isActive } },
            { new: true, runValidators: true }
        ).select('name email role isActive createdAt');

        if (!agent) {
            return res.status(404).json({
                success: false,
                message: 'Agent not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: `Agent ${isActive ? 'activated' : 'deactivated'} successfully.`,
            data: { agent }
        });
    } catch (error) {
        next(error);
    }
};
