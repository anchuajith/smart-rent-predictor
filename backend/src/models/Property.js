import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 160 },
        location: { type: String, required: true, trim: true, maxlength: 180 },
        state: { type: String, default: 'Kerala', trim: true, maxlength: 100 },
        district: { type: String, default: '', trim: true, maxlength: 100 },
        city: { type: String, required: true, trim: true, maxlength: 100 },
        price: { type: Number, required: true, min: 0 },
        bedrooms: { type: Number, required: true, min: 0 },
        bathrooms: { type: Number, required: true, min: 0 },
        area: { type: Number, required: true, min: 1 },
        type: {
            type: String,
            required: true,
            enum: ['Apartment', 'Villa', 'Independent House', 'Studio']
        },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        popularity: { type: Number, default: 0, min: 0, max: 100 },
        image: { type: String, default: '', trim: true, maxlength: 2000 },
        images: { type: [String], default: [] },
        amenities: { type: [String], default: [] },
        description: { type: String, default: '', trim: true, maxlength: 5000 },
        coordinates: {
            type: [Number],
            default: undefined,
            validate: {
                validator: value => value === undefined || (Array.isArray(value) && value.length === 2),
                message: 'Coordinates must contain latitude and longitude.'
            }
        },
        agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
        reviewNote: { type: String, default: '', trim: true, maxlength: 1000 },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        reviewedAt: { type: Date, default: null },
        active: { type: Boolean, default: true }
    },
    { timestamps: true }
);

propertySchema.index({ status: 1, active: 1, createdAt: -1 });
propertySchema.index({ status: 1, active: 1, state: 1, district: 1, city: 1 });
propertySchema.index({ status: 1, active: 1, price: 1 });
propertySchema.index({ status: 1, active: 1, bedrooms: 1 });

const Property = mongoose.model('Property', propertySchema);
export default Property;
