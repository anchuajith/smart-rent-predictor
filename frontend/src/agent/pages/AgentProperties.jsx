import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

const emptyForm = {
    title: '', location: '', city: '', price: '', bedrooms: 2, bathrooms: 1,
    area: '', type: 'Apartment', image: '', amenities: '', description: ''
};

const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function authHeaders(json = false) {
    const headers = { Authorization: `Bearer ${localStorage.getItem('homeworth_agent_token') || ''}` };
    if (json) headers['Content-Type'] = 'application/json';
    return headers;
}

async function apiRequest(url, options = {}) {
    const response = await fetch(`${API_BASE_URL}${url}`, options);
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || 'Request failed.');
    return result;
}

export default function AgentProperties() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isForm = Boolean(id) || window.location.pathname.endsWith('/new');
    const [properties, setProperties] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');

    const loadProperties = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const result = await apiRequest('/properties/agent/mine', { headers: authHeaders() });
            setProperties(result.data?.properties || []);
        } catch (err) {
            setError(err.message);
            if (/token|authentication|agent access|account/i.test(err.message)) {
                localStorage.removeItem('homeworth_agent_token');
                localStorage.removeItem('homeworth_agent_user');
                navigate('/agent/login', { replace: true });
            }
        } finally { setLoading(false); }
    }, [navigate]);

    useEffect(() => {
        if (!isForm) loadProperties();
    }, [isForm, loadProperties]);

    useEffect(() => {
        if (!id) {
            setForm(emptyForm);
            return;
        }
        let cancelled = false;
        async function loadForEdit() {
            setLoading(true);
            setError('');
            try {
                const result = await apiRequest('/properties/agent/mine', { headers: authHeaders() });
                const property = (result.data?.properties || []).find(item => String(item.id || item._id) === String(id));
                if (!property) throw new Error('Property not found in your listings.');
                if (!cancelled) setForm({
                    title: property.title || '', location: property.location || '', city: property.city || '',
                    price: property.price ?? '', bedrooms: property.bedrooms ?? 0,
                    bathrooms: property.bathrooms ?? 0, area: property.area ?? '',
                    type: property.type || 'Apartment', image: property.image || '',
                    amenities: Array.isArray(property.amenities) ? property.amenities.join(', ') : '',
                    description: property.description || ''
                });
            } catch (err) { if (!cancelled) setError(err.message); }
            finally { if (!cancelled) setLoading(false); }
        }
        loadForEdit();
        return () => { cancelled = true; };
    }, [id]);

    const filtered = useMemo(() => properties.filter(property =>
        `${property.title} ${property.location} ${property.city} ${property.type}`.toLowerCase().includes(search.toLowerCase())
    ), [properties, search]);

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true); setError(''); setMessage('');
        const payload = {
            ...form,
            price: Number(form.price), bedrooms: Number(form.bedrooms),
            bathrooms: Number(form.bathrooms), area: Number(form.area),
            amenities: form.amenities.split(',').map(item => item.trim()).filter(Boolean)
        };
        try {
            const result = await apiRequest(id ? `/properties/agent/${id}` : '/properties/agent', {
                method: id ? 'PUT' : 'POST', headers: authHeaders(true), body: JSON.stringify(payload)
            });
            navigate('/agent/properties', {
                replace: true,
                state: { message: result.message || 'Property saved successfully.' }
            });
        } catch (err) { setError(err.message); }
        finally { setSaving(false); }
    }

    async function handleDelete(property) {
        if (!window.confirm(`Delete "${property.title}"? This cannot be undone.`)) return;
        setError(''); setMessage('');
        try {
            const result = await apiRequest(`/properties/agent/${property.id || property._id}`, {
                method: 'DELETE', headers: authHeaders()
            });
            setMessage(result.message || 'Property deleted.');
            await loadProperties();
        } catch (err) { setError(err.message); }
    }

    useEffect(() => {
        if (!isForm && window.history.state?.usr?.message) setMessage(window.history.state.usr.message);
    }, [isForm]);

    return (
        <div className="agent-dashboard-page">
            <header className="agent-dashboard-header">
                <Link to="/agent/dashboard" className="agent-dashboard-brand">
                    <div className="agent-auth-logo">H</div><div><h2>HomeWorth</h2><p>AGENT PORTAL</p></div>
                </Link>
                <div className="agent-header-actions">
                    <Link to="/agent/dashboard" className="agent-header-link">Dashboard</Link>
                    <Link to="/agent/profile" className="agent-header-link">My Profile</Link>
                    <button className="agent-logout-btn" onClick={() => {
                        localStorage.removeItem('homeworth_agent_token');
                        localStorage.removeItem('homeworth_agent_user');
                        navigate('/agent/login', { replace: true });
                    }}>Sign Out</button>
                </div>
            </header>

            <main className="agent-dashboard-content agent-property-content">
                {isForm ? (
                    <>
                        <div className="agent-property-page-heading">
                            <div><span className="agent-dashboard-eyebrow">PROPERTY MANAGEMENT</span>
                                <h1>{id ? 'Edit Property' : 'Add New Property'}</h1>
                                <p>{id ? 'Update your property details. Changes will be sent for admin review.' : 'Submit your property listing for admin approval.'}</p>
                            </div>
                            <Link to="/agent/properties" className="agent-secondary-btn">← My Properties</Link>
                        </div>
                        {error && <div className="agent-error agent-page-message">{error}</div>}
                        {loading && id ? <div className="agent-empty-state">Loading property details...</div> : (
                            <form className="agent-property-form" onSubmit={handleSubmit}>
                                <div className="agent-property-form-grid">
                                    <Field label="Property Title" name="title" value={form.title} onChange={setForm} required />
                                    <Field label="Location / Area" name="location" value={form.location} onChange={setForm} required />
                                    <Field label="City" name="city" value={form.city} onChange={setForm} required />
                                    <Field label="Monthly Rent (₹)" name="price" type="number" min="0" value={form.price} onChange={setForm} required />
                                    <Field label="Bedrooms" name="bedrooms" type="number" min="0" value={form.bedrooms} onChange={setForm} required />
                                    <Field label="Bathrooms" name="bathrooms" type="number" min="0" value={form.bathrooms} onChange={setForm} required />
                                    <Field label="Area (sq. ft.)" name="area" type="number" min="1" value={form.area} onChange={setForm} required />
                                    <div className="agent-form-group"><label htmlFor="agent-property-type">Property Type</label>
                                        <select id="agent-property-type" value={form.type} onChange={e => setForm(old => ({ ...old, type: e.target.value }))}>
                                            {['Apartment', 'Villa', 'Independent House', 'Studio'].map(type => <option key={type}>{type}</option>)}
                                        </select>
                                    </div>
                                    <Field label="Image URL" name="image" value={form.image} onChange={setForm} placeholder="https://..." />
                                    <div className="agent-form-group agent-form-wide"><label htmlFor="agent-property-amenities">Amenities</label>
                                        <input id="agent-property-amenities" value={form.amenities} onChange={e => setForm(old => ({ ...old, amenities: e.target.value }))} placeholder="Parking, WiFi, Security, Lift" />
                                        <small>Separate amenities with commas.</small>
                                    </div>
                                    <div className="agent-form-group agent-form-wide"><label htmlFor="agent-property-description">Description</label>
                                        <textarea id="agent-property-description" rows="5" maxLength="5000" value={form.description} onChange={e => setForm(old => ({ ...old, description: e.target.value }))} placeholder="Describe the property, facilities and nearby conveniences..." />
                                    </div>
                                </div>
                                <div className="agent-form-notice">Your listing will remain pending until an administrator reviews it. Editing an approved listing sends it for approval again.</div>
                                <div className="agent-form-actions"><Link to="/agent/properties" className="agent-secondary-btn">Cancel</Link>
                                    <button className="agent-primary-btn" type="submit" disabled={saving}>{saving ? 'Submitting...' : id ? 'Save & Resubmit' : 'Submit for Approval'}</button>
                                </div>
                            </form>
                        )}
                    </>
                ) : (
                    <>
                        <div className="agent-property-page-heading">
                            <div><span className="agent-dashboard-eyebrow">PROPERTY MANAGEMENT</span><h1>My Properties</h1><p>Add listings and track their approval status.</p></div>
                            <Link to="/agent/properties/new" className="agent-primary-btn agent-add-property-btn">+ Add Property</Link>
                        </div>
                        {message && <div className="agent-success-message">{message}</div>}
                        {error && <div className="agent-error agent-page-message">{error}</div>}
                        <div className="agent-property-summary">
                            <Summary label="Total Listings" value={properties.length} />
                            <Summary label="Pending Review" value={properties.filter(p => p.status === 'pending').length} />
                            <Summary label="Approved" value={properties.filter(p => p.status === 'approved').length} />
                            <Summary label="Rejected" value={properties.filter(p => p.status === 'rejected').length} />
                        </div>
                        <section className="agent-property-list-panel">
                            <div className="agent-property-list-toolbar"><h2>Your Listings</h2><input type="search" placeholder="Search your properties..." value={search} onChange={e => setSearch(e.target.value)} /></div>
                            {loading ? <div className="agent-empty-state">Loading your properties...</div> : filtered.length ? (
                                <div className="agent-property-list">
                                    {filtered.map(property => <article className="agent-property-item" key={property.id || property._id}>
                                        <img src={property.image || 'https://placehold.co/160x120?text=Home'} alt={property.title} />
                                        <div className="agent-property-item-main"><h3>{property.title}</h3><p>{property.location}, {property.city}</p><div className="agent-property-meta">{property.type} · {property.bedrooms} beds · {property.area} sq. ft.</div><strong>{money(property.price)} <small>/ month</small></strong>
                                            {property.status === 'rejected' && property.reviewNote && <p className="agent-review-note"><b>Admin note:</b> {property.reviewNote}</p>}
                                        </div>
                                        <div className="agent-property-item-actions"><Status status={property.status} />
                                            <Link to={`/agent/properties/${property.id || property._id}/edit`} className="agent-text-action">Edit</Link>
                                            <button type="button" className="agent-text-action danger" onClick={() => handleDelete(property)}>Delete</button>
                                        </div>
                                    </article>)}
                                </div>
                            ) : <div className="agent-empty-state"><div className="agent-empty-icon">⌂</div><h3>{search ? 'No matching properties' : 'No properties added yet'}</h3><p>{search ? 'Try another search term.' : 'Add your first property listing to get started.'}</p>{!search && <Link to="/agent/properties/new" className="agent-primary-btn">Add Your First Property</Link>}</div>}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

function Field({ label, name, value, onChange, type = 'text', required = false, min, placeholder }) {
    return <div className="agent-form-group"><label htmlFor={`agent-${name}`}>{label}</label><input id={`agent-${name}`} name={name} type={type} min={min} value={value ?? ''} onChange={e => onChange(old => ({ ...old, [name]: e.target.value }))} required={required} placeholder={placeholder} /></div>;
}
function Summary({ label, value }) { return <div className="agent-property-summary-card"><span>{label}</span><strong>{value}</strong></div>; }
function Status({ status }) { const label = status ? status[0].toUpperCase() + status.slice(1) : 'Pending'; return <span className={`agent-property-status ${status || 'pending'}`}>{label}</span>; }
