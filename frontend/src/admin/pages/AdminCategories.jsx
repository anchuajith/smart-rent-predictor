import { useEffect, useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import API_BASE_URL from '../../config/api'
export default function AdminCategories() {
  const [counts, setCounts] = useState([]); const [error, setError] = useState('')
  useEffect(() => { fetch(`${API_BASE_URL}/properties?limit=1000`).then(r => r.json()).then(data => { if (!data.success) throw new Error(data.message || 'Unable to load categories.'); const map = {}; (data.data?.properties || []).forEach(p => { map[p.type] = (map[p.type] || 0) + 1 }); setCounts(Object.entries(map).sort((a,b) => a[0].localeCompare(b[0]))) }).catch(e => setError(e.message)) }, [])
  return <><AdminPageHeader title="Property Categories" description="Categories currently represented in approved public listings." />{error && <div className="admin-error">{error}</div>}<div className="admin-card-grid">{counts.map(([name,count]) => <div className="admin-panel admin-category-card" key={name}><div className="admin-category-icon">⌂</div><h3>{name}</h3><p>{count} approved properties</p></div>)}{!error && !counts.length && <div className="admin-panel">No approved property categories available.</div>}</div></>
}
