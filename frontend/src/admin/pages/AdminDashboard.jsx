import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminPageHeader from '../components/AdminPageHeader'
import StatCard from '../components/StatCard'
import API_BASE_URL from '../../config/api'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/admin/dashboard`, { headers: { Authorization: `Bearer ${localStorage.getItem('homeworth_admin_token')}` } })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load dashboard.')
      setData(result.data)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])
  const stats = data?.stats || {}
  return <>
    <AdminPageHeader title="Dashboard Overview" description="Live HomeWorth platform statistics." action={<button className="admin-secondary-btn" onClick={load} disabled={loading}>Refresh</button>} />
    {error && <div className="admin-error">{error}</div>}
    <div className="admin-stats-grid">
      <StatCard title="Total Properties" value={loading ? '…' : stats.properties ?? 0} description={`${stats.pendingProperties ?? 0} pending review`} icon="⌂" />
      <StatCard title="Registered Users" value={loading ? '…' : stats.users ?? 0} description={`${stats.agents ?? 0} agents`} icon="♙" />
      <StatCard title="Rent Predictions" value={loading ? '…' : stats.predictions ?? 0} description="Recorded estimates" icon="⌁" />
      <StatCard title="Customer Enquiries" value={loading ? '…' : stats.enquiries ?? 0} description={`${stats.savedSearches ?? 0} saved searches`} icon="♡" />
    </div>
    <div className="admin-dashboard-grid">
      <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Recent Properties</h3><p>Latest database listings</p></div><Link to="/admin/properties">View All</Link></div><div className="admin-table-wrapper"><table className="admin-table"><thead><tr><th>Property</th><th>Location</th><th>Monthly Rent</th><th>Status</th></tr></thead><tbody>{(data?.recentProperties || []).map(p => <tr key={p._id}><td>{p.title}</td><td>{p.location}, {p.city}</td><td>₹{Number(p.price).toLocaleString('en-IN')}</td><td><span className={`admin-status ${p.status === 'approved' && p.active ? 'active' : 'inactive'}`}>{p.status}</span></td></tr>)}{!loading && !data?.recentProperties?.length && <tr><td colSpan="4" className="admin-empty">No properties found.</td></tr>}</tbody></table></div></section>
      <section className="admin-panel admin-quick-actions"><h3>Quick Actions</h3><p>Manage your platform</p><Link to="/admin/property-approvals" className="admin-primary-btn">Review Properties ({stats.pendingProperties ?? 0})</Link><Link to="/admin/users" className="admin-secondary-btn">Manage Users</Link><Link to="/admin/agents" className="admin-secondary-btn">Manage Agents</Link><div className="admin-info-note">Average approved rent<strong>₹{Number(stats.averageRent || 0).toLocaleString('en-IN')}</strong></div></section>
    </div>
  </>
}
