import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(currentDir, '../../uploads/properties');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDir),
    filename: (_req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
    }
});

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const propertyUpload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 8 },
    fileFilter: (_req, file, callback) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(new Error('Only JPG, PNG, WEBP and AVIF images are allowed.'));
        }
        callback(null, true);
    }
}).array('images', 8);

export default function uploadPropertyImages(req, res, next) {
    propertyUpload(req, res, error => {
        if (error) return res.status(400).json({ success: false, message: error.message || 'Image upload failed.' });
        next();
    });
}
