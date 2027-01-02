import mongoose from 'mongoose';
import Page from '../models/Page.js';

const clean = value => typeof value === 'string' ? value.trim() : '';
const allowedStatuses = ['draft', 'published'];

function pagePayload(body) {
    const title = clean(body.title);
    const slug = clean(body.slug).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const sections = Array.isArray(body.sections) ? body.sections.slice(0, 30).map((section, index) => ({
        heading: clean(section.heading), body: clean(section.body), image: clean(section.image), order: Number(section.order ?? index)
    })) : [];
    return {
        title, slug,
        status: allowedStatuses.includes(body.status) ? body.status : 'draft',
        seoTitle: clean(body.seoTitle), seoDescription: clean(body.seoDescription), seoKeywords: clean(body.seoKeywords),
        heroTitle: clean(body.heroTitle), heroSubtitle: clean(body.heroSubtitle), heroImage: clean(body.heroImage), sections
    };
}

export const getAdminPages = async (_req, res, next) => {
    try {
        const defaults = [
            ['Home', 'home'], ['About Us', 'about'], ['Properties', 'properties'],
            ['How It Works', 'how-it-works'], ['Contact', 'contact'], ['FAQs', 'faqs'],
            ['Rent Prediction', 'predict'], ['Property Comparison', 'compare'], ['Property Details', 'property-details'],
            ['Privacy Policy', 'privacy-policy'], ['Terms & Conditions', 'terms-and-conditions']
        ];
        if (!(await Page.exists({}))) {
            await Page.insertMany(defaults.map(([title, slug]) => ({ title, slug, status: 'draft' })));
        }
        const pages = await Page.find().sort({ updatedAt: -1 }).lean();
        res.status(200).json({ success: true, data: { pages } });
    } catch (error) { next(error); }
};

export const createAdminPage = async (req, res, next) => {
    try {
        const data = pagePayload(req.body);
        if (!data.title || !data.slug) return res.status(400).json({ success: false, message: 'Page title and URL slug are required.' });
        const page = await Page.create(data);
        res.status(201).json({ success: true, message: 'Page created.', data: { page } });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ success: false, message: 'A page with this URL slug already exists.' });
        next(error);
    }
};

export const updateAdminPage = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid page ID.' });
        const data = pagePayload(req.body);
        if (!data.title || !data.slug) return res.status(400).json({ success: false, message: 'Page title and URL slug are required.' });
        const page = await Page.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
        if (!page) return res.status(404).json({ success: false, message: 'Page not found.' });
        res.status(200).json({ success: true, message: 'Page updated.', data: { page } });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ success: false, message: 'A page with this URL slug already exists.' });
        next(error);
    }
};

export const deleteAdminPage = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid page ID.' });
        const page = await Page.findByIdAndDelete(req.params.id);
        if (!page) return res.status(404).json({ success: false, message: 'Page not found.' });
        res.status(200).json({ success: true, message: 'Page deleted.' });
    } catch (error) { next(error); }
};

export const getPublishedPage = async (req, res, next) => {
    try {
        const slug = clean(req.params.slug).toLowerCase();
        const page = await Page.findOne({ slug, status: 'published' }).lean();
        if (!page) return res.status(404).json({ success: false, message: 'Published page not found.' });
        res.status(200).json({ success: true, data: { page } });
    } catch (error) { next(error); }
};

export const uploadAdminPageImage = async (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'Choose an image to upload.' });
    return res.status(201).json({ success: true, data: { image: `/uploads/pages/${req.file.filename}` } });
};
