import { useCallback, useEffect, useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import API_BASE_URL from '../../config/api'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('homeworth_admin_token')}` })
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const response = await fetch(`${API_BASE_URL}/admin/users`, { headers: headers() }); const result = await response.json(); if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load users.'); setUsers(result.data?.users || []) }
    catch (err) { setError(err.message) } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])
  async function toggle(user) {
    const isActive = !user.isActive
    if (!window.confirm(`${isActive ? 'Activate' : 'Deactivate'} ${user.name}?`)) return
    setBusy(user._id); setError('')
    try { const response = await fetch(`${API_BASE_URL}/admin/users/${user._id}/status`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ isActive }) }); const result = await response.json(); if (!response.ok || !result.success) throw new Error(result.message || 'Unable to update user.'); await load() }
    catch (err) { setError(err.message) } finally { setBusy('') }
  }
  return <><AdminPageHeader title="Manage Users" description="Customer accounts registered on HomeWorth." action={<button className="admin-secondary-btn" onClick={load} disabled={loading}>Refresh</button>} />{error && <div className="admin-error">{error}</div>}<div className="admin-panel"><div className="admin-table-wrapper"><table className="admin-table"><thead><tr><th>User</th><th>Email</th><th>Joined Date</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map(user => <tr key={user._id}><td>{user.name}</td><td>{user.email}</td><td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td><td><span className={`admin-status ${user.isActive ? 'active' : 'inactive'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td><td><button className="admin-text-btn toggle" disabled={busy === user._id} onClick={() => toggle(user)}>{busy === user._id ? 'Updating…' : user.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}{!loading && users.length === 0 && <tr><td colSpan="5" className="admin-empty">No customer accounts found.</td></tr>}{loading && <tr><td colSpan="5">Loading users…</td></tr>}</tbody></table></div></div></>
}
