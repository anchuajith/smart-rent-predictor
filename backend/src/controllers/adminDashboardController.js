import User from '../models/User.js';
import Property from '../models/Property.js';
import Enquiry from '../models/Enquiry.js';
import SavedSearch from '../models/SavedSearch.js';
import Notification from '../models/Notification.js';
import Prediction from '../models/Prediction.js';

export const getDashboardSummary = async (_req, res, next) => {
  try {
    const [users, agents, properties, pendingProperties, enquiries, savedSearches, notifications, predictions, recentProperties, totalRent] = await Promise.all([
      User.countDocuments({ role: 'user' }), User.countDocuments({ role: 'agent' }), Property.countDocuments(),
      Property.countDocuments({ status: 'pending' }), Enquiry.countDocuments(), SavedSearch.countDocuments(),
      Notification.countDocuments(), Prediction.countDocuments(),
      Property.find().sort({ createdAt: -1 }).limit(6).select('title location city price status active createdAt').lean(),
      Property.aggregate([{ $match: { status: 'approved', active: true } }, { $group: { _id: null, average: { $avg: '$price' } } }])
    ]);
    res.json({ success: true, data: { stats: { users, agents, properties, pendingProperties, enquiries, savedSearches, notifications, predictions, averageRent: Math.round(totalRent[0]?.average || 0) }, recentProperties } });
  } catch (error) { next(error); }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const filter = { role: 'user' };
    const [users, total] = await Promise.all([
      User.find(filter).select('name email role isActive emailAlertsEnabled createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter)
    ]);
    res.json({ success: true, count: total, data: { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
  } catch (error) { next(error); }
};

export const updateAdminUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (String(req.user._id) === String(id)) return res.status(400).json({ success: false, message: 'You cannot deactivate your own administrator account.' });
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') return res.status(400).json({ success: false, message: 'isActive must be true or false.' });
    const user = await User.findOneAndUpdate({ _id: id, role: 'user' }, { $set: { isActive } }, { new: true }).select('name email role isActive createdAt');
    if (!user) return res.status(404).json({ success: false, message: 'Customer account not found.' });
    res.json({ success: true, message: `Customer ${isActive ? 'activated' : 'deactivated'} successfully.`, data: { user } });
  } catch (error) { next(error); }
};
