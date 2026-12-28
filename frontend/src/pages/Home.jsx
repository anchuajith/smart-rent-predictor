import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { properties as sampleProperties } from '../data/properties'
import PropertyCard from '../components/PropertyCard'
import API_BASE_URL from '../config/api'

function Home() {
  const [location, setLocation] = useState('')
  const [type, setType] = useState('')
  const [featuredProperties, setFeaturedProperties] = useState([])
  const [propertySource, setPropertySource] = useState('loading')

  useEffect(() => {
    let cancelled = false

    async function loadApprovedProperties() {
      try {
        const response = await fetch(`${API_BASE_URL}/properties`)
        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load public properties.')
        }

        const approved = Array.isArray(result.data?.properties)
          ? result.data.properties
          : []

        if (!cancelled) {
          setFeaturedProperties(approved)
          setPropertySource(approved.length ? 'live' : 'empty')
        }
      } catch (error) {
        console.error('Unable to load approved agent properties:', error)
        if (!cancelled) {
          setFeaturedProperties(sampleProperties)
          setPropertySource('demo')
        }
      }
    }

    loadApprovedProperties()
    return () => { cancelled = true }
  }, [])

  const searchProperties = () => {
    const params = new URLSearchParams()
    if (location.trim()) params.set('location', location.trim())
    if (type) params.set('type', type)
    window.location.href = `/properties?${params.toString()}`
  }

  return (
    <main className="bg-gray-50">
      <section className="relative bg-gradient-to-r from-indigo-950 via-indigo-800 to-purple-800 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-white/10 px-4 py-2 rounded-full text-sm mb-6">
              🏡 Smart Real Estate Platform
            </span>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Find Your Perfect Home at the
              <span className="text-indigo-300"> Right Price.</span>
            </h1>
            <p className="text-indigo-100 text-lg leading-relaxed mb-8">
              Discover rental properties, explore neighborhoods
              and get intelligent rental price estimates with HomeWorth.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/properties" className="bg-white text-indigo-800 px-7 py-3 rounded-full font-semibold hover:bg-indigo-100 transition">
                Explore Properties →
              </Link>
              <Link to="/predict" className="border border-white/50 px-7 py-3 rounded-full font-semibold hover:bg-white/10 transition">
                Predict Rent
              </Link>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000"
              alt="Modern luxury property"
              className="rounded-3xl shadow-2xl w-full h-[350px] md:h-[450px] object-cover"
            />
            <div className="absolute -bottom-6 -left-4 md:-left-8 bg-white text-gray-900 p-5 rounded-xl shadow-xl">
              <p className="text-gray-500 text-sm">Smart Rent Estimation</p>
              <h3 className="text-2xl font-bold text-indigo-700">AI Powered</h3>
              <p className="text-xs text-gray-400">Intelligent property insights</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative -mt-8 px-6">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Find Your Next Home</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-2" htmlFor="home-location-search">Location</label>
              <input
                id="home-location-search"
                type="text"
                value={location}
                onChange={event => setLocation(event.target.value)}
                placeholder="Enter city or location"
                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-2" htmlFor="home-property-type">Property Type</label>
              <select
                id="home-property-type"
                value={type}
                onChange={event => setType(event.target.value)}
                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Properties</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Independent House">Independent House</option>
                <option value="Studio">Studio</option>
              </select>
            </div>
            <div className="flex items-end">
              <button onClick={searchProperties} className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                Search Properties
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-10">
          <div>
            <span className="text-indigo-600 font-semibold text-sm">DISCOVER HOMES</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">Featured Properties</h2>
            <p className="text-gray-500 mt-3">Explore approved rental properties listed by HomeWorth agents.</p>
          </div>
          <Link to="/properties" className="text-indigo-600 font-semibold hover:text-indigo-800">
            View All Properties →
          </Link>
        </div>

        {propertySource === 'demo' && (
          <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800">
            Live listings are temporarily unavailable. These sample properties are shown for demonstration.
          </p>
        )}

        {propertySource === 'loading' ? (
          <div className="rounded-2xl bg-white p-10 text-center text-gray-500">Loading approved properties...</div>
        ) : featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProperties.slice(0, 6).map(property => (
              <PropertyCard key={property._id || property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-10 text-center">
            <h3 className="text-xl font-bold text-gray-900">No approved properties yet</h3>
            <p className="mt-2 text-gray-500">Please check back later for new rental listings.</p>
            <Link to="/properties" className="inline-block mt-5 text-indigo-600 font-semibold hover:text-indigo-800">
              Browse Properties →
            </Link>
          </div>
        )}
      </section>

      <section className="bg-indigo-50 py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-indigo-600 font-semibold text-sm">SMART RENT PREDICTION</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3 mb-6">
              Not Sure What Your Property Is Worth?
            </h2>
            <p className="text-gray-600 leading-relaxed mb-7">
              Enter your property details and explore an estimated rental value based on location, size, bedrooms and other features.
            </p>
            <Link to="/predict" className="inline-block bg-indigo-600 text-white px-7 py-3 rounded-full font-semibold hover:bg-indigo-700 transition">
              Estimate Your Rent →
            </Link>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 mb-6">What influences rental prices?</h3>
            {[
              ['📍', 'Location', 'Neighborhood and connectivity'],
              ['🏠', 'Property Size', 'Built-up area and layout'],
              ['🛏', 'Bedrooms', 'Number of bedrooms and bathrooms'],
              ['✨', 'Amenities', 'Parking, security, garden and more']
            ].map((item, index) => (
              <div key={index} className="flex gap-4 mb-6 last:mb-0">
                <div className="text-2xl">{item[0]}</div>
                <div>
                  <h4 className="font-semibold text-gray-900">{item[1]}</h4>
                  <p className="text-sm text-gray-500">{item[2]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Why Choose HomeWorth?</h2>
          <p className="text-gray-500 mt-3">Everything you need for a smarter rental experience.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            ['🗺️', 'Explore Locations', 'Discover properties across different neighborhoods.'],
            ['📊', 'Smart Estimation', 'Understand estimated rental values.'],
            ['⚖️', 'Compare Properties', 'Compare multiple homes side by side.'],
            ['❤️', 'Save Favorites', 'Keep your preferred properties together.']
          ].map((item, index) => (
            <div key={index} className="bg-white border border-gray-100 rounded-2xl p-7 text-center hover:shadow-lg transition">
              <div className="text-4xl mb-4">{item[0]}</div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{item[1]}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item[2]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-5">Your Next Home Is Waiting.</h2>
          <p className="text-indigo-100 mb-8">Start exploring properties and make smarter rental decisions.</p>
          <Link to="/properties" className="inline-block bg-white text-indigo-700 px-8 py-3 rounded-full font-semibold hover:bg-indigo-50 transition">
            Explore Now →
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Home
