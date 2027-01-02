
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import savedSearchRoutes from './routes/savedSearchRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import predictionRoutes from './routes/predictionRoutes.js';
import pageRoutes from './routes/pageRoutes.js';

import { getDashboardSummary, getAdminUsers, updateAdminUserStatus } from './controllers/adminDashboardController.js';
import { protect, adminOnly } from './middleware/authMiddleware.js';

import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
const currentDir = path.dirname(fileURLToPath(import.meta.url));

app.use('/uploads', express.static(path.resolve(currentDir, '../uploads')));

const allowedOrigins = (
    process.env.FRONTEND_URL || 'http://localhost:5173'
)
    .split(',')
    .map(origin => origin.trim());

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({
    extended: true,
    limit: '10mb'
}));

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Smart Rent Predictor API is running.'
    });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/saved-searches', savedSearchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/pages', pageRoutes);

app.get('/api/admin/dashboard', protect, adminOnly, getDashboardSummary);
app.get('/api/admin/users', protect, adminOnly, getAdminUsers);
app.patch('/api/admin/users/:id/status', protect, adminOnly, updateAdminUserStatus);

app.use(notFound);
app.use(errorHandler);

export default app;
