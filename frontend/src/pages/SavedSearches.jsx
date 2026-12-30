import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'

const FILTER_LABELS = [
  ['state', 'State'], ['district', 'District'], ['city', 'City'],
  ['location', 'Locality'], ['type', 'Property type'], ['bedrooms', 'Bedrooms'],
  ['minPrice', 'Minimum rent'], ['maxPrice', 'Maximum rent'], ['amenity', 'Amenity']
]

function formatFilter(key, value) {
  if (!value) return ''
  if (key === 'bedrooms') return `${value}+`
  if (key === 'minPrice' || key === 'maxPrice') return `₹${Number(value).toLocaleString('en-IN')}`
  return value
}

function SavedSearches() {
  const token = localStorage.getItem('homeworth_user_token')
  const [searches, setSearches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    let active = true

    async function loadSearches() {
      try {
        const response = await fetch(`${API_BASE_URL}/saved-searches`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const result = await response.json()
        if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load saved searches.')
        if (active) setSearches(result.data?.searches || [])
      } catch (loadError) {
        if (active) setError(loadError.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSearches()
    return () => { active = false }
  }, [token])

  if (!token) return <Navigate to="/customer/login" replace />

  const buildResultsUrl = filters => {
    const params = new URLSearchParams()
    Object.entries(filters || {}).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) params.set(key, String(value))
    })
    return `/properties?${params.toString()}`
  }

  async function deleteSearch(id) {
    if (!window.confirm('Delete this saved search?')) return
    setBusyId(id)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/saved-searches/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to delete saved search.')
      setSearches(current => current.filter(item => item._id !== id))
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setBusyId('')
    }
  }

  async function renameSearch(id) {
    const title = editTitle.trim()
    if (title.length < 2 || title.length > 100) {
      setError('Search name must be between 2 and 100 characters.')
      return
    }
    setBusyId(id)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/saved-searches/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title })
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to rename saved search.')
      setSearches(current => current.map(item => item._id === id ? result.data.search : item))
      setEditingId('')
      setEditTitle('')
    } catch (renameError) {
      setError(renameError.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <main className="bg-gray-50 min-h-screen py-12 px-5 md:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-indigo-600 text-sm font-semibold uppercase tracking-wider">Your preferences</span>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">My Saved Searches</h1>
            <p className="text-gray-500 mt-3">Quickly revisit property searches you have saved.</p>
          </div>
          <Link to="/properties" className="inline-flex justify-center rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700">
            Browse Properties
          </Link>
        </div>

        {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-gray-500">Loading saved searches...</div>
        ) : searches.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <div className="text-4xl mb-3">⌕</div>
            <h2 className="text-xl font-bold text-gray-900">No saved searches yet</h2>
            <p className="text-gray-500 mt-2">Choose your preferred filters on the Properties page and select Save This Search.</p>
            <Link to="/properties" className="inline-block mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">Find Properties</Link>
          </div>
        ) : (
          <div className="space-y-5">
            {searches.map(search => {
              const filters = search.filters || {}
              const tags = FILTER_LABELS
                .filter(([key]) => filters[key] !== '' && filters[key] !== undefined && filters[key] !== null)
                .map(([key, label]) => `${label}: ${formatFilter(key, filters[key])}`)

              return (
                <article key={search._id} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
                    <div className="min-w-0 flex-1">
                      {editingId === search._id ? (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input value={editTitle} onChange={event => setEditTitle(event.target.value)} maxLength={100} aria-label="Saved search name" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2" />
                          <button type="button" disabled={busyId === search._id} onClick={() => renameSearch(search._id)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">Save name</button>
                          <button type="button" onClick={() => { setEditingId(''); setEditTitle('') }} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
                        </div>
                      ) : (
                        <h2 className="text-xl font-bold text-gray-900">⌕ {search.title}</h2>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {tags.length ? tags.map(tag => (
                          <span key={tag} className="rounded-full bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700">{tag}</span>
                        )) : <span className="text-sm text-gray-500">All properties · No filters applied</span>}
                      </div>
                      <p className="mt-4 text-xs text-gray-400">Saved {new Date(search.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={buildResultsUrl(filters)} className="rounded-lg bg-indigo-600 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-indigo-700">View Results</Link>
                      <button type="button" onClick={() => { setEditingId(search._id); setEditTitle(search.title); setError('') }} className="rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">Rename</button>
                      <button type="button" disabled={busyId === search._id} onClick={() => deleteSearch(search._id)} className="rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60">Delete</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

export default SavedSearches
