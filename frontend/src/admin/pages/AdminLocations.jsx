import { useEffect, useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import API_BASE_URL from '../../config/api'
export default function AdminLocations() {
  const [locations, setLocations] = useState([]); const [error, setError] = useState('')
  useEffect(() => { fetch(`${API_BASE_URL}/properties?limit=1000`).then(r => r.json()).then(data => { if (!data.success) throw new Error(data.message || 'Unable to load locations.'); const map = {}; (data.data?.properties || []).forEach(p => { const label = [p.city, p.district, p.state].filter(Boolean).join(', '); map[label] = (map[label] || 0) + 1 }); setLocations(Object.entries(map).sort((a,b) => a[0].localeCompare(b[0]))) }).catch(e => setError(e.message)) }, [])
  return <><AdminPageHeader title="Locations" description="Locations covered by approved public property listings." />{error && <div className="admin-error">{error}</div>}<div className="admin-card-grid">{locations.map(([name,count]) => <div className="admin-panel admin-location-card" key={name}><div className="admin-location-icon">⌖</div><div><h3>{name}</h3><p>{count} properties listed</p></div></div>)}{!error && !locations.length && <div className="admin-panel">No approved locations available.</div>}</div></>
}
