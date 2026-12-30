import mongoose from 'mongoose';

const savedSearchSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100
        },
        filters: {
            location: { type: String, default: '', trim: true, maxlength: 180 },
            state: { type: String, default: '', trim: true, maxlength: 100 },
            district: { type: String, default: '', trim: true, maxlength: 100 },
            city: { type: String, default: '', trim: true, maxlength: 100 },
            type: { type: String, default: '', trim: true, maxlength: 80 },
            bedrooms: { type: String, default: '' },
            minPrice: { type: String, default: '' },
            maxPrice: { type: String, default: '' },
            amenity: { type: String, default: '', trim: true, maxlength: 100 },
            sort: { type: String, default: 'newest', enum: ['newest', 'low', 'high', 'rating', 'popular'] }
        }
    },
    { timestamps: true }
);

savedSearchSchema.index({ customer: 1, createdAt: -1 });

const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);
export default SavedSearch;
