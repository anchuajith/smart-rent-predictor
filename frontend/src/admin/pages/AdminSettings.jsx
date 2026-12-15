
import { useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'

export default function AdminSettings() {
  const [siteName, setSiteName] = useState(
    () => localStorage.getItem('homeworth_site_name') || 'HomeWorth'
  )
  const [message, setMessage] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    localStorage.setItem('homeworth_site_name', siteName)
    setMessage('Settings saved successfully.')
  }

  return (
    <>
      <AdminPageHeader
        title="Settings"
        description="Manage basic HomeWorth website preferences."
      />

      <div className="admin-panel admin-settings-panel">
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label>Website Name</label>
            <input
              value={siteName}
              onChange={e => setSiteName(e.target.value)}
              required
            />
          </div>

          <div className="admin-form-group">
            <label>Currency</label>
            <input value="Indian Rupee (₹)" disabled />
          </div>

          <button type="submit" className="admin-primary-btn">
            Save Settings
          </button>

          {message && <p className="admin-success-text">{message}</p>}
        </form>

        <p className="admin-demo-note">
          These settings are saved in this browser only.
        </p>
      </div>
    </>
  )
}
