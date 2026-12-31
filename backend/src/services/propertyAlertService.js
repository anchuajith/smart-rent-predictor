import SavedSearch from '../models/SavedSearch.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

const normalize = value => String(value || '').trim().toLowerCase();

function matchesSavedSearch(property, filters = {}) {
    if (filters.state && normalize(property.state) !== normalize(filters.state)) return false;
    if (filters.district && normalize(property.district) !== normalize(filters.district)) return false;
    if (filters.city && normalize(property.city) !== normalize(filters.city)) return false;
    if (filters.type && normalize(property.type) !== normalize(filters.type)) return false;

    if (filters.location) {
        const searchableLocation = normalize([
            property.location, property.city, property.district, property.state
        ].join(' '));
        if (!searchableLocation.includes(normalize(filters.location))) return false;
    }

    if (filters.bedrooms !== '' && filters.bedrooms !== undefined && filters.bedrooms !== null) {
        if (Number(property.bedrooms) < Number(filters.bedrooms)) return false;
    }

    if (filters.minPrice !== '' && filters.minPrice !== undefined && filters.minPrice !== null) {
        if (Number(property.price) < Number(filters.minPrice)) return false;
    }

    if (filters.maxPrice !== '' && filters.maxPrice !== undefined && filters.maxPrice !== null) {
        if (Number(property.price) > Number(filters.maxPrice)) return false;
    }

    if (filters.amenity) {
        const amenities = (property.amenities || []).map(normalize);
        if (!amenities.includes(normalize(filters.amenity))) return false;
    }

    return true;
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

async function sendPropertyAlertEmail(customer, property) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from || !customer.email) {
        return { status: 'not_configured', error: '' };
    }

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173')
        .split(',')[0].trim().replace(/\/+$/, '');
    const propertyUrl = `${frontendUrl}/properties/${property._id}`;
    const subject = `A new HomeWorth property matches your saved search`;
    const title = escapeHtml(property.title);
    const location = escapeHtml([property.location, property.city, property.district].filter(Boolean).join(', '));
    const price = Number(property.price || 0).toLocaleString('en-IN');

    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from,
            to: [customer.email],
            subject,
            html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1f2937"><h2 style="color:#312e81">A new property matches your search</h2><p>Hello ${escapeHtml(customer.name)},</p><p>We found a newly approved property matching one of your saved searches.</p><h3>${title}</h3><p>${location}</p><p><strong>Monthly rent: ₹${price}</strong></p><p><a href="${propertyUrl}" style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">View Property</a></p><p style="font-size:12px;color:#6b7280">You can manage property alert preferences from your HomeWorth customer account.</p></div>`
        })
    });

    if (!response.ok) {
        const body = await response.text();
        return { status: 'failed', error: body.slice(0, 450) || `Email API returned ${response.status}` };
    }

    return { status: 'sent', error: '' };
}

/**
 * Called only when an administrator changes a property to approved.
 * Stores one in-app notification per customer/property and sends at most
 * one email for that notification. Email failure never rolls back approval.
 */
export async function notifyCustomersAboutApprovedProperty(property) {
    if (!property?._id || property.status !== 'approved' || property.active !== true) {
        return { matchedCustomers: 0, notificationsCreated: 0, emailsSent: 0 };
    }

    const savedSearches = await SavedSearch.find({}).lean();
    const matchedByCustomer = new Map();

    for (const savedSearch of savedSearches) {
        if (!matchesSavedSearch(property, savedSearch.filters || {})) continue;
        const customerId = String(savedSearch.customer);
        if (!matchedByCustomer.has(customerId)) matchedByCustomer.set(customerId, []);
        matchedByCustomer.get(customerId).push(savedSearch._id);
    }

    if (!matchedByCustomer.size) {
        return { matchedCustomers: 0, notificationsCreated: 0, emailsSent: 0 };
    }

    const customers = await User.find({
        _id: { $in: [...matchedByCustomer.keys()] },
        role: 'user',
        isActive: true
    }).select('name email emailAlertsEnabled').lean();

    let notificationsCreated = 0;
    let emailsSent = 0;

    for (const customer of customers) {
        const searchIds = matchedByCustomer.get(String(customer._id)) || [];
        if (!searchIds.length) continue;

        const title = 'A new property matches your saved search';
        const message = `${property.title} in ${[property.city, property.district].filter(Boolean).join(', ')} is now available.`;

        let notification;
        try {
            notification = await Notification.findOneAndUpdate(
                { customer: customer._id, property: property._id },
                {
                    $setOnInsert: {
                        customer: customer._id,
                        property: property._id,
                        savedSearches: searchIds,
                        title,
                        message,
                        readAt: null,
                        emailStatus: 'not_configured'
                    }
                },
                { upsert: true, new: true, includeResultMetadata: true }
            );
        } catch (error) {
            // A concurrent approval request may win the unique-index race.
            if (error.code === 11000) continue;
            throw error;
        }

        const inserted = Boolean(notification?.lastErrorObject?.upserted);
        if (!inserted) continue;

        notificationsCreated += 1;

        if (customer.emailAlertsEnabled === false) continue;

        try {
            const emailResult = await sendPropertyAlertEmail(customer, property);
            await Notification.updateOne(
                { _id: notification.value._id },
                { $set: { emailStatus: emailResult.status, emailError: emailResult.error } }
            );
            if (emailResult.status === 'sent') emailsSent += 1;
        } catch (error) {
            await Notification.updateOne(
                { _id: notification.value._id },
                { $set: { emailStatus: 'failed', emailError: String(error.message || error).slice(0, 450) } }
            );
        }
    }

    return {
        matchedCustomers: customers.length,
        notificationsCreated,
        emailsSent
    };
}
