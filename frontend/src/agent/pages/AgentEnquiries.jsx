import { useEffect, useState } from 'react';
import API_BASE_URL from '../../config/api';

const statusLabels = {
    new: 'New',
    contacted: 'Contacted',
    visit_accepted: 'Visit accepted',
    visit_rejected: 'Visit declined',
    closed: 'Closed'
};

export default function AgentEnquiries() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [savingId, setSavingId] = useState('');
    const [notes, setNotes] = useState({});

    async function loadEnquiries() {
        const token = localStorage.getItem('homeworth_agent_token');
        const response = await fetch(`${API_BASE_URL}/enquiries/agent/mine`, {
            headers: { Authorization: `Bearer ${token || ''}` }
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load enquiries.');
        setItems(result.data?.enquiries || []);
    }

    useEffect(() => {
        let active = true;
        async function load() {
            try {
                const token = localStorage.getItem('homeworth_agent_token');
                const response = await fetch(`${API_BASE_URL}/enquiries/agent/mine`, {
                    headers: { Authorization: `Bearer ${token || ''}` }
                });
                const result = await response.json();
                if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load enquiries.');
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

    async function updateStatus(id, status) {
        setError('');
        setSavingId(id);
        try {
            const response = await fetch(`${API_BASE_URL}/enquiries/agent/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('homeworth_agent_token') || ''}`
                },
                body: JSON.stringify({ status, agentNote: notes[id] || '' })
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'Unable to update enquiry.');
            await loadEnquiries();
        } catch (err) {
            setError(err.message);
        } finally {
            setSavingId('');
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs font-bold tracking-widest text-indigo-600">AGENT WORKSPACE</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">Customer Enquiries</h2>
                <p className="mt-1 text-sm text-slate-500">Review customer messages and respond to property visit requests.</p>
            </div>
            {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
            {loading ? <p className="rounded-xl bg-white p-6 text-sm text-slate-500">Loading enquiries...</p> : items.length ? (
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
                                <p><span className="text-slate-500">Customer:</span> <strong>{item.customer?.name || 'Customer'}</strong></p>
                                <p><span className="text-slate-500">Email:</span> <strong>{item.customer?.email || '—'}</strong></p>
                                <p><span className="text-slate-500">Phone:</span> <strong>{item.phone}</strong></p>
                                <p><span className="text-slate-500">Request:</span> <strong>{item.type === 'visit' ? 'Property visit' : 'General enquiry'}</strong></p>
                                {item.preferredVisitDate && <p><span className="text-slate-500">Preferred visit:</span> <strong>{new Date(item.preferredVisitDate).toLocaleDateString('en-IN')}</strong></p>}
                                <p><span className="text-slate-500">Received:</span> <strong>{new Date(item.createdAt).toLocaleString('en-IN')}</strong></p>
                            </div>
                            <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{item.message}</p>
                            <label className="mt-4 block text-sm font-semibold text-slate-700">Note for customer
                                <textarea rows={2} maxLength={1000} value={notes[item._id] ?? item.agentNote ?? ''} onChange={e => setNotes(current => ({ ...current, [item._id]: e.target.value }))} placeholder="Add an update or visit details..." className="mt-2 w-full rounded-lg border border-slate-300 p-3 font-normal" />
                            </label>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <button disabled={savingId === item._id} onClick={() => updateStatus(item._id, 'contacted')} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">Mark contacted</button>
                                {item.type === 'visit' && <>
                                    <button disabled={savingId === item._id} onClick={() => updateStatus(item._id, 'visit_accepted')} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Accept visit</button>
                                    <button disabled={savingId === item._id} onClick={() => updateStatus(item._id, 'visit_rejected')} className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50">Decline visit</button>
                                </>}
                                <button disabled={savingId === item._id} onClick={() => updateStatus(item._id, 'closed')} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Close enquiry</button>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <div className="text-4xl">✉</div>
                    <h3 className="mt-3 text-lg font-bold text-slate-900">No customer enquiries</h3>
                    <p className="mt-1 text-sm text-slate-500">Enquiries for your approved property listings will appear here.</p>
                </div>
            )}
        </div>
    );
}
