import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
const emptyForm = {
    title: '', location: '', state: 'Kerala', district: '', city: '', price: '', bedrooms: 2,
    bathrooms: 1, area: '', type: 'Apartment', amenities: [], description: ''
};
const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const imageUrl = value => !value ? 'https://placehold.co/160x120?text=Home' : /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;

function authHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem('homeworth_agent_token') || ''}` };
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
    const [options, setOptions] = useState({ amenities: [], locations: { states: {} }, propertyTypes: [] });
    const [retainedImages, setRetainedImages] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');

    const newImagePreviews = useMemo(() => newImages.map(file => ({ file, url: URL.createObjectURL(file) })), [newImages]);
    useEffect(() => () => newImagePreviews.forEach(item => URL.revokeObjectURL(item.url)), [newImagePreviews]);

    const states = options.locations?.states || {};
    const districts = states[form.state]?.districts || {};
    const cities = districts[form.district] || [];

    const loadProperties = useCallback(async () => {
        setLoading(true); setError('');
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
        let cancelled = false;
        apiRequest('/properties/options').then(result => {
            if (!cancelled) setOptions(result.data || { amenities: [], locations: { states: {} }, propertyTypes: [] });
        }).catch(err => { if (!cancelled) setError(err.message); });
        return () => { cancelled = true; };
    }, []);

    useEffect(() => { if (!isForm) loadProperties(); }, [isForm, loadProperties]);

    useEffect(() => {
        if (!id) { setForm(emptyForm); setRetainedImages([]); setNewImages([]); }
    }, [id]);

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        async function loadForEdit() {
            setLoading(true); setError('');
            try {
                const result = await apiRequest('/properties/agent/mine', { headers: authHeaders() });
                const property = (result.data?.properties || []).find(item => String(item.id || item._id) === String(id));
                if (!property) throw new Error('Property not found in your listings.');
                if (!cancelled) {
                    const state = property.state || 'Kerala';
                    const stateDistricts = options.locations?.states?.[state]?.districts || {};
                    const inferredDistrict = property.district || Object.keys(stateDistricts).find(district => stateDistricts[district].includes(property.city)) || '';
                    setForm({
                        title: property.title || '', location: property.location || '', state,
                        district: inferredDistrict, city: property.city || '', price: property.price ?? '',
                        bedrooms: property.bedrooms ?? 0, bathrooms: property.bathrooms ?? 0,
                        area: property.area ?? '', type: property.type || 'Apartment',
                        amenities: Array.isArray(property.amenities) ? property.amenities : [],
                        description: property.description || ''
                    });
                    setRetainedImages(property.images?.length ? property.images : (property.image ? [property.image] : []));
                }
            } catch (err) { if (!cancelled) setError(err.message); }
            finally { if (!cancelled) setLoading(false); }
        }
        // Wait until options are available so legacy city names can be mapped to a district.
        if (Object.keys(options.locations?.states || {}).length) loadForEdit();
        return () => { cancelled = true; };
    }, [id, options.locations]);

    const filtered = useMemo(() => properties.filter(property =>
        `${property.title} ${property.location} ${property.city} ${property.type}`.toLowerCase().includes(search.toLowerCase())
    ), [properties, search]);

    function updateField(name, value) { setForm(old => ({ ...old, [name]: value })); }
    function handleImageSelection(event) {
        const selected = Array.from(event.target.files || []);
        const combined = [...newImages, ...selected];
        if (retainedImages.length + combined.length > 8) {
            setError('You can upload a maximum of 8 images.');
            event.target.value = '';
            return;
        }
        if (selected.some(file => !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type))) {
            setError('Only JPG, PNG, WEBP and AVIF images are allowed.');
            event.target.value = '';
            return;
        }
        if (selected.some(file => file.size > 5 * 1024 * 1024)) {
            setError('Each image must be 5 MB or smaller.');
            event.target.value = '';
            return;
        }
        setError(''); setNewImages(combined); event.target.value = '';
    }

    async function handleSubmit(event) {
        event.preventDefault(); setSaving(true); setError(''); setMessage('');
        if (!retainedImages.length && !newImages.length) { setError('Please upload at least one property image.'); setSaving(false); return; }
        const payload = new FormData();
        Object.entries({ ...form, amenities: JSON.stringify(form.amenities), retainedImages: JSON.stringify(retainedImages) }).forEach(([key, value]) => payload.append(key, value ?? ''));
        newImages.forEach(file => payload.append('images', file));
        try {
            const result = await apiRequest(id ? `/properties/agent/${id}` : '/properties/agent', {
                method: id ? 'PUT' : 'POST', headers: authHeaders(), body: payload
            });
            navigate('/agent/properties', { replace: true, state: { message: result.message || 'Property saved successfully.' } });
        } catch (err) { setError(err.message); }
        finally { setSaving(false); }
    }

    async function handleDelete(property) {
        if (!window.confirm(`Delete "${property.title}"? This cannot be undone.`)) return;
        setError(''); setMessage('');
        try {
            const result = await apiRequest(`/properties/agent/${property.id || property._id}`, { method: 'DELETE', headers: authHeaders() });
            setMessage(result.message || 'Property deleted.'); await loadProperties();
        } catch (err) { setError(err.message); }
    }

    useEffect(() => { if (!isForm && window.history.state?.usr?.message) setMessage(window.history.state.usr.message); }, [isForm]);

    return (
        <div className="agent-dashboard-page">
            <header className="agent-dashboard-header">
                <Link to="/agent/dashboard" className="agent-dashboard-brand"><div className="agent-auth-logo">H</div><div><h2>HomeWorth</h2><p>AGENT PORTAL</p></div></Link>
                <div className="agent-header-actions"><Link to="/agent/dashboard" className="agent-header-link">Dashboard</Link><Link to="/agent/profile" className="agent-header-link">My Profile</Link>
                    <button className="agent-logout-btn" onClick={() => { localStorage.removeItem('homeworth_agent_token'); localStorage.removeItem('homeworth_agent_user'); navigate('/agent/login', { replace: true }); }}>Sign Out</button>
                </div>
            </header>
            <main className="agent-dashboard-content agent-property-content">
                {isForm ? <>
                    <div className="agent-property-page-heading"><div><span className="agent-dashboard-eyebrow">PROPERTY MANAGEMENT</span><h1>{id ? 'Edit Property' : 'Add New Property'}</h1><p>{id ? 'Update your property details. Changes will be sent for admin review.' : 'Submit your property listing for admin approval.'}</p></div><Link to="/agent/properties" className="agent-secondary-btn">← My Properties</Link></div>
                    {error && <div className="agent-error agent-page-message">{error}</div>}
                    {loading && id ? <div className="agent-empty-state">Loading property details...</div> : <form className="agent-property-form" onSubmit={handleSubmit}>
                        <div className="agent-property-form-grid">
                            <Field label="Property Title" name="title" value={form.title} onChange={updateField} required />
                            <Field label="Location / Area" name="location" value={form.location} onChange={updateField} required />
                            <div className="agent-form-group"><label htmlFor="property-state">State</label><select id="property-state" value={form.state} onChange={e => setForm(old => ({ ...old, state: e.target.value, district: '', city: '' }))} required>{Object.keys(states).map(state => <option key={state} value={state}>{state}</option>)}</select></div>
                            <div className="agent-form-group"><label htmlFor="property-district">District</label><select id="property-district" value={form.district} onChange={e => setForm(old => ({ ...old, district: e.target.value, city: '' }))} required><option value="">Select district</option>{Object.keys(districts).map(district => <option key={district} value={district}>{district}</option>)}</select></div>
                            <div className="agent-form-group"><label htmlFor="property-city">City / Town</label><select id="property-city" value={form.city} onChange={e => updateField('city', e.target.value)} required disabled={!form.district}><option value="">{form.district ? 'Select city / town' : 'Select district first'}</option>{cities.map(city => <option key={city} value={city}>{city}</option>)}</select></div>
                            <Field label="Monthly Rent (₹)" name="price" type="number" min="0" value={form.price} onChange={updateField} required />
                            <Field label="Bedrooms" name="bedrooms" type="number" min="0" value={form.bedrooms} onChange={updateField} required />
                            <Field label="Bathrooms" name="bathrooms" type="number" min="0" value={form.bathrooms} onChange={updateField} required />
                            <Field label="Area (sq. ft.)" name="area" type="number" min="1" value={form.area} onChange={updateField} required />
                            <div className="agent-form-group"><label htmlFor="agent-property-type">Property Type</label><select id="agent-property-type" value={form.type} onChange={e => updateField('type', e.target.value)}>{(options.propertyTypes.length ? options.propertyTypes : ['Apartment', 'Villa', 'Independent House', 'Studio']).map(type => <option key={type}>{type}</option>)}</select></div>
                            <div className="agent-form-group agent-form-wide"><label>Property Images</label><p className="agent-upload-help">Upload up to 8 images. JPG, PNG, WEBP or AVIF; maximum 5 MB per image. First image is used as the cover.</p>
                                <label className="agent-image-upload" htmlFor="agent-property-images"><span>＋</span><strong>Choose images</strong><small>{retainedImages.length + newImages.length} of 8 selected</small></label>
                                <input id="agent-property-images" className="agent-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={handleImageSelection} />
                                {(retainedImages.length > 0 || newImages.length > 0) && <div className="agent-image-preview-grid">
                                    {retainedImages.map((image, index) => <div className="agent-image-preview" key={`saved-${image}`}><img src={imageUrl(image)} alt={`Property ${index + 1}`} /><button type="button" aria-label="Remove image" onClick={() => setRetainedImages(old => old.filter(item => item !== image))}>×</button><small>{index === 0 ? 'Saved cover' : 'Saved image'}</small></div>)}
                                    {newImagePreviews.map(({ file, url }, index) => <div className="agent-image-preview" key={`${file.name}-${index}`}><img src={url} alt={file.name} /><button type="button" aria-label="Remove image" onClick={() => setNewImages(old => old.filter((_, itemIndex) => itemIndex !== index))}>×</button><small>{retainedImages.length === 0 && index === 0 ? 'New cover' : 'New image'}</small></div>)}
                                </div>}
                            </div>
                            <div className="agent-form-group agent-form-wide"><label>Amenities</label><p className="agent-upload-help">Select all facilities available at this property. The options are maintained centrally by HomeWorth.</p><div className="agent-amenities-grid">{[...new Set([...(options.amenities || []), ...form.amenities])].map(amenity => <label className="agent-amenity-option" key={amenity}><input type="checkbox" checked={form.amenities.includes(amenity)} onChange={e => updateField('amenities', e.target.checked ? [...form.amenities, amenity] : form.amenities.filter(item => item !== amenity))} /><span>{amenity}</span></label>)}</div></div>
                            <div className="agent-form-group agent-form-wide"><label htmlFor="agent-property-description">Description</label><textarea id="agent-property-description" rows="5" maxLength="5000" value={form.description} onChange={e => updateField('description', e.target.value)} placeholder="Describe the property, facilities and nearby conveniences..." /></div>
                        </div>
                        <div className="agent-form-notice">Your listing will remain pending until an administrator reviews it. Editing an approved listing sends it for approval again.</div>
                        <div className="agent-form-actions"><Link to="/agent/properties" className="agent-secondary-btn">Cancel</Link><button className="agent-primary-btn" type="submit" disabled={saving}>{saving ? 'Uploading & submitting...' : id ? 'Save & Resubmit' : 'Submit for Approval'}</button></div>
                    </form>}
                </> : <>
                    <div className="agent-property-page-heading"><div><span className="agent-dashboard-eyebrow">PROPERTY MANAGEMENT</span><h1>My Properties</h1><p>Add listings and track their approval status.</p></div><Link to="/agent/properties/new" className="agent-primary-btn agent-add-property-btn">+ Add Property</Link></div>
                    {message && <div className="agent-success-message">{message}</div>}{error && <div className="agent-error agent-page-message">{error}</div>}
                    <div className="agent-property-summary"><Summary label="Total Listings" value={properties.length} /><Summary label="Pending Review" value={properties.filter(p => p.status === 'pending').length} /><Summary label="Approved" value={properties.filter(p => p.status === 'approved').length} /><Summary label="Rejected" value={properties.filter(p => p.status === 'rejected').length} /></div>
                    <section className="agent-property-list-panel"><div className="agent-property-list-toolbar"><h2>Your Listings</h2><input type="search" placeholder="Search your properties..." value={search} onChange={e => setSearch(e.target.value)} /></div>
                        {loading ? <div className="agent-empty-state">Loading your properties...</div> : filtered.length ? <div className="agent-property-list">{filtered.map(property => <article className="agent-property-item" key={property.id || property._id}>
                            <img src={imageUrl(property.image || property.images?.[0])} alt={property.title} /><div className="agent-property-item-main"><h3>{property.title}</h3><p>{property.location}, {property.city}, {property.district || ''}, {property.state || 'Kerala'}</p><div className="agent-property-meta">{property.type} · {property.bedrooms} beds · {property.area} sq. ft.</div><strong>{money(property.price)} <small>/ month</small></strong>{property.status === 'rejected' && property.reviewNote && <p className="agent-review-note"><b>Admin note:</b> {property.reviewNote}</p>}</div>
                            <div className="agent-property-item-actions"><Status status={property.status} /><Link to={`/agent/properties/${property.id || property._id}/edit`} className="agent-text-action">Edit</Link><button type="button" className="agent-text-action danger" onClick={() => handleDelete(property)}>Delete</button></div>
                        </article>)}</div> : <div className="agent-empty-state"><div className="agent-empty-icon">⌂</div><h3>{search ? 'No matching properties' : 'No properties added yet'}</h3><p>{search ? 'Try another search term.' : 'Add your first property listing to get started.'}</p>{!search && <Link to="/agent/properties/new" className="agent-primary-btn">Add Your First Property</Link>}</div>}
                    </section>
                </>}
            </main>
        </div>
    );
}

function Field({ label, name, value, onChange, type = 'text', required = false, min }) {
    return <div className="agent-form-group"><label htmlFor={`agent-${name}`}>{label}</label><input id={`agent-${name}`} name={name} type={type} min={min} value={value ?? ''} onChange={e => onChange(name, e.target.value)} required={required} /></div>;
}
function Summary({ label, value }) { return <div className="agent-property-summary-card"><span>{label}</span><strong>{value}</strong></div>; }
function Status({ status }) { const label = status ? status[0].toUpperCase() + status.slice(1) : 'Pending'; return <span className={`agent-property-status ${status || 'pending'}`}>{label}</span>; }
