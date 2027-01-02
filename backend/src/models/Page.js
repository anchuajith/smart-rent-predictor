import mongoose from 'mongoose';

const pageSectionSchema = new mongoose.Schema({
    heading: { type: String, default: '', trim: true, maxlength: 180 },
    body: { type: String, default: '', trim: true, maxlength: 10000 },
    image: { type: String, default: '', trim: true, maxlength: 2000 },
    order: { type: Number, default: 0 }
}, { _id: true });

const pageSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    seoTitle: { type: String, default: '', trim: true, maxlength: 180 },
    seoDescription: { type: String, default: '', trim: true, maxlength: 320 },
    seoKeywords: { type: String, default: '', trim: true, maxlength: 500 },
    heroTitle: { type: String, default: '', trim: true, maxlength: 220 },
    heroSubtitle: { type: String, default: '', trim: true, maxlength: 1000 },
    heroImage: { type: String, default: '', trim: true, maxlength: 2000 },
    sections: { type: [pageSectionSchema], default: [] }
}, { timestamps: true });

pageSchema.index({ status: 1, slug: 1 });
export default mongoose.model('Page', pageSchema);
