import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API_BASE_URL from '../../config/api'

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function CustomerNotifications() {
  const token = localStorage.getItem('homeworth_user_token')
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [savingPreference, setSavingPreference] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  }

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`, { headers })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load notifications.')
      }
      setNotifications(result.data?.notifications || [])
      setUnreadCount(result.data?.unreadCount || 0)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  useEffect(() => {
    let active = true
    fetch(`${API_BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(response => response.json())
      .then(result => {
        if (active && result.success) {
          setEmailAlertsEnabled(result.data?.user?.emailAlertsEnabled !== false)
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [token])

  async function toggleEmailAlerts(enabled) {
    setSavingPreference(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/preferences`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ emailAlertsEnabled: enabled })
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to update alert preferences.')
      }
      setEmailAlertsEnabled(enabled)
      setMessage(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingPreference(false)
    }
  }

  async function markRead(notification) {
    if (notification.readAt) return
    setBusyId(notification._id)
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notification._id}/read`, {
        method: 'PATCH',
        headers
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to update notification.')
      }
      setNotifications(current => current.map(item =>
        item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item
      ))
      setUnreadCount(count => Math.max(0, count - 1))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  async function markAllRead() {
    setBusyId('all')
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PATCH',
        headers
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to update notifications.')
      }
      setNotifications(current => current.map(item => ({
        ...item,
        readAt: item.readAt || new Date().toISOString()
      })))
      setUnreadCount(0)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <span className="text-indigo-600 text-sm font-semibold uppercase tracking-wider">Stay updated</span>
          <h2 className="text-3xl font-bold text-gray-900 mt-2">Property Alerts</h2>
          <p className="text-gray-500 mt-2">Updates when newly approved properties match your saved searches.</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            disabled={busyId === 'all'}
            onClick={markAllRead}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            {busyId === 'all' ? 'Updating...' : `Mark all read (${unreadCount})`}
          </button>
        )}
      </div>

      {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {message && <div role="status" className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{message}</div>}

      <section className="mb-7 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-bold text-gray-900">Email property alerts</h3>
            <p className="mt-1 text-sm text-gray-500">Receive an email when a newly approved property matches one of your saved searches.</p>
          </div>
          <label className="inline-flex items-center gap-3 cursor-pointer">
            <span className="text-sm font-medium text-gray-700">{emailAlertsEnabled ? 'Enabled' : 'Disabled'}</span>
            <input
              type="checkbox"
              checked={emailAlertsEnabled}
              disabled={savingPreference}
              onChange={event => toggleEmailAlerts(event.target.checked)}
              className="h-5 w-5 accent-indigo-600"
              aria-label="Enable email property alerts"
            />
          </label>
        </div>
        <p className="mt-3 text-xs text-gray-400">In-app notifications remain available even when email alerts are disabled.</p>
      </section>

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-gray-500">Loading property alerts...</div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-4xl mb-3">⌖</div>
          <h3 className="text-xl font-bold text-gray-900">No property alerts yet</h3>
          <p className="mt-2 text-gray-500">Save a search to receive alerts when matching properties are approved.</p>
          <Link to="/properties" className="inline-block mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">Browse Properties</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map(notification => {
            const property = notification.property
            return (
              <article
                key={notification._id}
                className={`rounded-2xl border bg-white p-5 shadow-sm ${notification.readAt ? 'border-gray-100' : 'border-indigo-200 bg-indigo-50/40'}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!notification.readAt && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
                      <h3 className="font-bold text-gray-900">{notification.title}</h3>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{notification.message}</p>
                    {property && (
                      <div className="mt-3 text-sm text-gray-500">
                        {property.title} · {[property.city, property.district].filter(Boolean).join(', ')} · ₹{Number(property.price || 0).toLocaleString('en-IN')}/month
                      </div>
                    )}
                    <p className="mt-3 text-xs text-gray-400">{formatDate(notification.createdAt)}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {notification.emailStatus === 'sent'
                        ? 'Email sent'
                        : notification.emailStatus === 'failed'
                          ? 'In-app alert created; email delivery failed'
                          : notification.emailStatus === 'not_configured'
                            ? 'In-app alert'
                            : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {property?._id && (
                      <Link to={`/properties/${property._id}`} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">View Property</Link>
                    )}
                    {!notification.readAt && (
                      <button
                        type="button"
                        disabled={busyId === notification._id}
                        onClick={() => markRead(notification)}
                        className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
