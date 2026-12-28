import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const statusLabels = {
    new: 'New',
    contacted: 'Agent contacted',
    visit_accepted: 'Visit accepted',
    visit_rejected: 'Visit declined',
    closed: 'Closed'
};

export default function CustomerEnquiries() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        async function load() {
            try {
                const token = localStorage.getItem('homeworth_user_token');
                const response = await fetch(`${API_BASE_URL}/enquiries/mine`, {
                    headers: { Authorization: `Bearer ${token || ''}` }
                });
                const result = await response.json();
                if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load your enquiries.');
                if (active) setItems(result.data?.enquiries || []);
            } catch (err) {
                if (active) setError(err.message);
            } finally {
                if (active) setLoading(false);
            }
        }
        load();
        return () => { active = false; };
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs font-bold tracking-widest text-indigo-600">CUSTOMER WORKSPACE</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">My Enquiries</h2>
                <p className="mt-1 text-sm text-slate-500">Track messages and property visit requests sent to agents.</p>
            </div>

            {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
            {loading ? <p className="rounded-xl bg-white p-6 text-sm text-slate-500">Loading your enquiries...</p> : items.length ? (
                <div className="space-y-4">
                    {items.map(item => (
                        <article key={item._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">{item.property?.title || 'Property listing'}</h3>
                                    <p className="mt-1 text-sm text-slate-500">{[item.property?.location, item.property?.city, item.property?.district].filter(Boolean).join(', ')}</p>
                                </div>
                                <span className="h-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">{statusLabels[item.status] || item.status}</span>
                            </div>
                            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                                <p><span className="text-slate-500">Request:</span> <strong>{item.type === 'visit' ? 'Property visit' : 'General enquiry'}</strong></p>
                                <p><span className="text-slate-500">Monthly rent:</span> <strong>{money(item.property?.price)}</strong></p>
                                <p><span className="text-slate-500">Agent:</span> <strong>{item.agent?.name || 'Assigned agent'}</strong></p>
                                <p><span className="text-slate-500">Submitted:</span> <strong>{new Date(item.createdAt).toLocaleString('en-IN')}</strong></p>
                                {item.preferredVisitDate && <p><span className="text-slate-500">Preferred visit:</span> <strong>{new Date(item.preferredVisitDate).toLocaleDateString('en-IN')}</strong></p>}
                                <p><span className="text-slate-500">Phone:</span> <strong>{item.phone}</strong></p>
                            </div>
                            <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{item.message}</p>
                            {item.agentNote && <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800"><strong>Agent update:</strong> {item.agentNote}</p>}
                            {item.property?._id && <Link to={`/properties/${item.property._id}`} className="mt-4 inline-block text-sm font-bold text-indigo-600 hover:text-indigo-800">View property →</Link>}
                        </article>
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <div className="text-4xl">✉</div>
                    <h3 className="mt-3 text-lg font-bold text-slate-900">No enquiries yet</h3>
                    <p className="mt-1 text-sm text-slate-500">When you contact an agent or request a visit, it will appear here.</p>
                    <Link to="/properties" className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Browse properties</Link>
                </div>
            )}
        </div>
    );
}
