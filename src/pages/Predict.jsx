
import { useState } from 'react'

function Predict() {
  const [form, setForm] = useState({
    location: '',
    propertyType: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    parking: '',
    furnished: ''
  })

  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setSubmitted(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="bg-gray-50 min-h-screen py-16 px-6">

      <div className="max-w-4xl mx-auto">

        <div className="text-center mb-12">
          <span className="text-indigo-600 font-semibold text-sm">
            SMART RENT ESTIMATION
          </span>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mt-3">
            Predict Your Property Rent
          </h1>
          <p className="text-gray-500 mt-4">
            Enter your property details to estimate its rental value.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-7 md:p-10 rounded-2xl shadow-sm">

          <h2 className="text-xl font-bold mb-7">Property Information</h2>

          <div className="grid sm:grid-cols-2 gap-6">

            {[
              { label: 'Location', name: 'location', type: 'text', placeholder: 'Enter property location' },
              { label: 'Built-up Area (sq. ft.)', name: 'area', type: 'number', placeholder: 'Example: 1500' }
            ].map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium mb-2">{field.label}</label>
                <input
                  required
                  type={field.type}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium mb-2">Property Type</label>
              <select required name="propertyType" value={form.propertyType} onChange={handleChange} className="w-full border rounded-lg p-3">
                <option value="">Select Property Type</option>
                <option>Apartment</option>
                <option>Villa</option>
                <option>Independent House</option>
                <option>Studio</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Bedrooms</label>
              <select required name="bedrooms" value={form.bedrooms} onChange={handleChange} className="w-full border rounded-lg p-3">
                <option value="">Select Bedrooms</option>
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} BHK</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Bathrooms</label>
              <select required name="bathrooms" value={form.bathrooms} onChange={handleChange} className="w-full border rounded-lg p-3">
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Parking</label>
              <select name="parking" value={form.parking} onChange={handleChange} className="w-full border rounded-lg p-3">
                <option value="">Select</option>
                <option>Available</option>
                <option>Not Available</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Furnishing Status</label>
              <select name="furnished" value={form.furnished} onChange={handleChange} className="w-full border rounded-lg p-3">
                <option value="">Select</option>
                <option>Fully Furnished</option>
                <option>Semi Furnished</option>
                <option>Unfurnished</option>
              </select>
            </div>

          </div>

          <button type="submit" className="w-full mt-9 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            Estimate Property Rent →
          </button>

          {submitted && (
            <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-xl p-5">
              <h3 className="font-bold text-indigo-800">Property details submitted!</h3>
              <p className="text-sm text-indigo-700 mt-2">
                Your details are ready for the rent prediction service.
                Connect your machine-learning API to calculate the actual estimated rent.
              </p>
            </div>
          )}

        </form>

      </div>
    </main>
  )
}

export default Predict
