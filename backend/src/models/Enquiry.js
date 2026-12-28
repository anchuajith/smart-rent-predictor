import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema({
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['general', 'visit'], default: 'general' },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    preferredVisitDate: { type: Date, default: null },
    status: { type: String, enum: ['new', 'contacted', 'visit_accepted', 'visit_rejected', 'closed'], default: 'new', index: true },
    agentNote: { type: String, default: '', trim: true, maxlength: 1000 },
    statusUpdatedAt: { type: Date, default: null }
}, { timestamps: true });

enquirySchema.index({ agent: 1, createdAt: -1 });
enquirySchema.index({ customer: 1, createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
