import { useState } from 'react'
import API_BASE_URL from '../config/api'

const initialForm = { location: '', propertyType: '', bedrooms: '2', bathrooms: '2', area: '', parking: '', furnished: '' }
const inputClass = 'w-full border border-gray-200 rounded-lg p-3 bg-white outline-none focus:ring-2 focus:ring-indigo-500'

export default function Predict() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    setResult(null)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const response = await fetch(`${API_BASE_URL}/predictions`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms), area: Number(form.area) })
      })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to estimate rent.')
      setResult(data.data)
    } catch (err) { setError(err.message || 'Unable to connect to the rent estimation service.') }
    finally { setLoading(false) }
  }

  return (
    <main className="bg-gray-50 min-h-screen py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-indigo-600 font-semibold text-sm">SMART RENT ESTIMATION</span>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mt-3">Predict Your Property Rent</h1>
          <p className="text-gray-500 mt-4">Estimate monthly rent using comparable approved HomeWorth listings.</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white p-7 md:p-10 rounded-2xl shadow-sm">
          <h2 className="text-xl font-bold mb-7">Property Information</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div><label className="block text-sm font-medium mb-2">Location</label><input required name="location" value={form.location} onChange={handleChange} placeholder="City, district or listing locality" className={inputClass} /></div>
            <div><label className="block text-sm font-medium mb-2">Built-up Area (sq. ft.)</label><input required min="100" max="50000" type="number" name="area" value={form.area} onChange={handleChange} placeholder="Example: 1500" className={inputClass} /></div>
            <div><label className="block text-sm font-medium mb-2">Property Type</label><select required name="propertyType" value={form.propertyType} onChange={handleChange} className={inputClass}><option value="">Select Property Type</option>{['Apartment', 'Villa', 'Independent House', 'Studio'].map(x => <option key={x}>{x}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-2">Bedrooms</label><select name="bedrooms" value={form.bedrooms} onChange={handleChange} className={inputClass}>{[0,1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} BHK</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-2">Bathrooms</label><select name="bathrooms" value={form.bathrooms} onChange={handleChange} className={inputClass}>{[0,1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-2">Parking</label><select name="parking" value={form.parking} onChange={handleChange} className={inputClass}><option value="">Not specified</option><option>Available</option><option>Not Available</option></select></div>
            <div><label className="block text-sm font-medium mb-2">Furnishing Status</label><select name="furnished" value={form.furnished} onChange={handleChange} className={inputClass}><option value="">Not specified</option><option>Fully Furnished</option><option>Semi Furnished</option><option>Unfurnished</option></select></div>
          </div>
          <button disabled={loading} type="submit" className="w-full mt-9 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-60">{loading ? 'Calculating...' : 'Estimate Property Rent →'}</button>
          {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
          {result && <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50 p-6"><h3 className="font-bold text-indigo-900">Estimated Monthly Rent</h3><p className="text-3xl font-bold text-indigo-700 mt-2">₹{Number(result.prediction.estimatedRent).toLocaleString('en-IN')}</p><p className="mt-2 text-sm text-indigo-800">Indicative range: ₹{Number(result.range.min).toLocaleString('en-IN')} – ₹{Number(result.range.max).toLocaleString('en-IN')}</p><p className="mt-3 text-sm text-indigo-800">Based on {result.prediction.comparableCount} approved comparable listing(s). This is a market-comparison estimate, not a trained machine-learning model or a guaranteed rental value.</p></div>}
        </form>
      </div>
    </main>
  )
}
