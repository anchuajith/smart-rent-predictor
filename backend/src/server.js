
import 'dotenv/config';

import app from './app.js';
import connectDB from './config/database.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    const server = app.listen(PORT, () => {
        console.log('------------------------------------');
        console.log('Smart Rent Predictor Backend');
        console.log(`Server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`API: http://localhost:${PORT}/api`);
        console.log('------------------------------------');
    });

    const shutdown = async () => {
        console.log('\nShutting down server...');

        server.close(async () => {
            const mongoose = await import('mongoose');
            await mongoose.default.disconnect();
            process.exit(0);
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
};

startServer().catch(error => {
    console.error('Unable to start server:', error);
    process.exit(1);
});
