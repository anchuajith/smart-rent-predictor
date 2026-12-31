import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Property',
            required: true
        },
        savedSearches: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'SavedSearch'
        }],
        title: { type: String, required: true, maxlength: 180 },
        message: { type: String, required: true, maxlength: 500 },
        readAt: { type: Date, default: null },
        emailStatus: {
            type: String,
            enum: ['not_configured', 'sent', 'failed'],
            default: 'not_configured'
        },
        emailError: { type: String, default: '', maxlength: 500 }
    },
    { timestamps: true }
);

// One in-app alert per customer/property, even if several saved searches match.
notificationSchema.index({ customer: 1, property: 1 }, { unique: true });
notificationSchema.index({ customer: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
