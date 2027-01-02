import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  location: { type: String, required: true, trim: true },
  propertyType: { type: String, required: true },
  bedrooms: { type: Number, required: true, min: 0 },
  bathrooms: { type: Number, required: true, min: 0 },
  area: { type: Number, required: true, min: 1 },
  parking: { type: String, default: '' },
  furnished: { type: String, default: '' },
  estimatedRent: { type: Number, required: true, min: 0 },
  comparableCount: { type: Number, default: 0 },
  method: { type: String, default: 'comparable-listings' }
}, { timestamps: true });

export default mongoose.model('Prediction', predictionSchema);
