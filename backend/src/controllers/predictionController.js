import Property from '../models/Property.js';
import Prediction from '../models/Prediction.js';

const TYPES = ['Apartment', 'Villa', 'Independent House', 'Studio'];
const clean = value => typeof value === 'string' ? value.trim() : '';

export const createPrediction = async (req, res, next) => {
  try {
    const location = clean(req.body.location);
    const propertyType = clean(req.body.propertyType);
    const bedrooms = Number(req.body.bedrooms);
    const bathrooms = Number(req.body.bathrooms);
    const area = Number(req.body.area);
    const parking = clean(req.body.parking);
    const furnished = clean(req.body.furnished);

    if (!location || !TYPES.includes(propertyType) || !Number.isInteger(bedrooms) || bedrooms < 0 || !Number.isInteger(bathrooms) || bathrooms < 0 || !Number.isFinite(area) || area < 100 || area > 50000) {
      return res.status(400).json({ success: false, message: 'Enter a valid location, property type, bedroom/bathroom count and area (100–50,000 sq. ft.).' });
    }

    const escaped = location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = await Property.find({ status: 'approved', active: true, type: propertyType, $or: [
      { city: new RegExp(escaped, 'i') }, { district: new RegExp(escaped, 'i') }, { location: new RegExp(escaped, 'i') }
    ] }).select('price area bedrooms bathrooms').limit(100).lean();

    if (!matches.length) {
      return res.status(422).json({ success: false, message: 'There are no approved comparable listings for this location and property type yet. Try a nearby city or district with available listings.' });
    }

    const scored = matches.map(item => {
      const areaRatio = Math.max(0.55, Math.min(1.8, area / Math.max(1, item.area)));
      const bedroomPenalty = Math.abs(bedrooms - item.bedrooms) * 0.12;
      const bathroomPenalty = Math.abs(bathrooms - item.bathrooms) * 0.05;
      const weight = 1 / (1 + bedroomPenalty + bathroomPenalty + Math.abs(Math.log(areaRatio)));
      return { rent: Number(item.price) * areaRatio, weight };
    });
    const weightTotal = scored.reduce((sum, item) => sum + item.weight, 0);
    let estimate = scored.reduce((sum, item) => sum + item.rent * item.weight, 0) / weightTotal;
    if (furnished === 'Fully Furnished') estimate *= 1.12;
    else if (furnished === 'Semi Furnished') estimate *= 1.06;
    if (parking === 'Available') estimate *= 1.02;
    estimate = Math.max(0, Math.round(estimate / 100) * 100);

    const prediction = await Prediction.create({
      customer: req.user?._id || null, location, propertyType, bedrooms, bathrooms, area, parking, furnished,
      estimatedRent: estimate, comparableCount: matches.length, method: 'weighted-approved-listing-comparables'
    });

    return res.status(200).json({ success: true, message: 'Rent estimate calculated using approved comparable listings.', data: {
      prediction: { id: prediction._id, estimatedRent: estimate, comparableCount: matches.length, method: prediction.method, createdAt: prediction.createdAt },
      range: { min: Math.round(estimate * 0.9 / 100) * 100, max: Math.round(estimate * 1.1 / 100) * 100 }
    }});
  } catch (error) { next(error); }
};

export const getAdminPredictions = async (_req, res, next) => {
  try {
    const [predictions, total] = await Promise.all([
      Prediction.find().populate('customer', 'name email').sort({ createdAt: -1 }).limit(200).lean(),
      Prediction.countDocuments()
    ]);
    res.json({ success: true, count: total, data: { predictions } });
  } catch (error) { next(error); }
};
