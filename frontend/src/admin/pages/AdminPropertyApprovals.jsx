import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminPageHeader from '../components/AdminPageHeader';
import API_BASE_URL from '../../config/api';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
const propertyImageUrl = value => !value ? 'https://placehold.co/180x130?text=Home' : /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;

const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'all', label: 'All submissions' }
];

export default function AdminPropertyApprovals() {
    const [properties, setProperties] = useState([]);
    const [status, setStatus] = useState('pending');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [reviewing, setReviewing] = useState(null);
    const [reviewNote, setReviewNote] = useState('');

    const loadSubmissions = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const token = localStorage.getItem('homeworth_admin_token');
            const query = status === 'all' ? '' : `?status=${status}`;
            const response = await fetch(`${API_BASE_URL}/properties/admin/submissions${query}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load property submissions.');
            setProperties(result.data?.properties || []);
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    }, [status]);

    useEffect(() => { loadSubmissions(); }, [loadSubmissions]);

    const filtered = useMemo(() => properties.filter(property =>
        `${property.title} ${property.location} ${property.city} ${property.agent?.name || ''} ${property.agent?.email || ''}`.toLowerCase().includes(search.toLowerCase())
    ), [properties, search]);

    async function submitReview(property, nextStatus) {
        setBusyId(String(property.id || property._id)); setError(''); setMessage('');
        try {
            const response = await fetch(`${API_BASE_URL}/properties/admin/${property.id || property._id}/review`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('homeworth_admin_token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: nextStatus, reviewNote: reviewNote.trim() })
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'Unable to update property status.');
            setMessage(result.message || 'Property review updated.');
            setReviewing(null); setReviewNote('');
            await loadSubmissions();
        } catch (err) { setError(err.message); }
        finally { setBusyId(''); }
    }

    return (
        <>
            <AdminPageHeader title="Property Submissions" description="Review property listings submitted by agents before publishing them on HomeWorth." />
            {message && <div className="admin-success-message">{message}</div>}
            {error && <div className="admin-error-message">{error}</div>}
            <section className="admin-panel">
                <div className="admin-property-toolbar">
                    <input className="admin-search-input" type="search" placeholder="Search property or agent..." value={search} onChange={e => setSearch(e.target.value)} />
                    <select className="admin-filter-select" value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter submission status">
                        {statusOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    <span className="admin-record-count">{filtered.length} submissions</span>
                </div>
                {loading ? <div className="admin-empty">Loading submissions...</div> : filtered.length ? (
                    <div className="admin-submission-list">
                        {filtered.map(property => {
                            const id = String(property.id || property._id);
                            return <article className="admin-submission-card" key={id}>
                                <img src={propertyImageUrl(property.image || property.images?.[0])} alt={property.title} />
                                <div className="admin-submission-details">
                                    <div className="admin-submission-title-row"><h3>{property.title}</h3><span className={`admin-status ${property.status}`}>{property.status}</span></div>
                                    <p className="admin-submission-location">{property.location}, {property.city}{property.district ? `, ${property.district}` : ''}{property.state ? `, ${property.state}` : ''}</p>
                                    <div className="admin-submission-facts">{property.type} · {property.bedrooms} beds · {property.bathrooms} baths · {property.area} sq. ft.</div>
                                    <strong className="admin-submission-price">₹{Number(property.price).toLocaleString('en-IN')} / month</strong>
                                    <p className="admin-submission-agent"><b>Submitted by:</b> {property.agent?.name || 'Agent'} ({property.agent?.email || '—'})</p>
                                    <p className="admin-submission-date">Submitted {property.createdAt ? new Date(property.createdAt).toLocaleString('en-IN') : ''}</p>
                                    {property.description && <p className="admin-submission-description">{property.description}</p>}
                                    {property.amenities?.length > 0 && <p className="admin-submission-amenities"><b>Amenities:</b> {property.amenities.join(', ')}</p>}
                                    {property.reviewNote && <p className="admin-submission-note"><b>Previous review note:</b> {property.reviewNote}</p>}
                                    {reviewing === id ? (
                                        <div className="admin-review-editor">
                                            <label htmlFor={`review-note-${id}`}>Review note (optional; visible to agent)</label>
                                            <textarea id={`review-note-${id}`} rows="2" maxLength="1000" value={reviewNote} onChange={e => setReviewNote(e.target.value)} placeholder="Add a reason or guidance for the agent..." />
                                            <div className="admin-action-buttons">
                                                <button className="admin-secondary-btn" type="button" onClick={() => { setReviewing(null); setReviewNote(''); }}>Cancel</button>
                                                <button className="admin-text-btn delete" type="button" disabled={busyId === id} onClick={() => submitReview(property, 'rejected')}>{busyId === id ? 'Saving...' : 'Confirm Rejection'}</button>
                                                <button className="admin-primary-btn" type="button" disabled={busyId === id} onClick={() => submitReview(property, 'approved')}>{busyId === id ? 'Saving...' : 'Approve Property'}</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="admin-action-buttons admin-review-actions">
                                            <button className="admin-primary-btn" type="button" disabled={busyId === id || property.status === 'approved'} onClick={() => { setReviewing(id); setReviewNote(''); }}>Review Submission</button>
                                        </div>
                                    )}
                                </div>
                            </article>;
                        })}
                    </div>
                ) : <div className="admin-empty">No property submissions found for this filter.</div>}
            </section>
        </>
    );
}
