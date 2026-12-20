
import 'dotenv/config';

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import User from './models/User.js';

const createAdmin = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing from .env');
        }

        if (!process.env.ADMIN_NAME ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD) {
            throw new Error('ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required.');
        }

        if (process.env.ADMIN_PASSWORD.length < 8 ||
            process.env.ADMIN_PASSWORD.length > 128) {
            throw new Error('Admin password must contain between 8 and 128 characters.');
        }

        await mongoose.connect(process.env.MONGODB_URI);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.role === 'admin') {
                console.log('An administrator with this email already exists.');
            } else {
                console.error(
                    'This email already belongs to a normal user. ' +
                    'Choose another admin email.'
                );
                process.exitCode = 1;
            }

            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            12
        );

        await User.create({
            name: process.env.ADMIN_NAME.trim(),
            email,
            password: hashedPassword,
            role: 'admin',
            isActive: true
        });

        console.log('Administrator account created successfully.');
        console.log(`Admin email: ${email}`);
    } catch (error) {
        console.error('Admin creation failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
