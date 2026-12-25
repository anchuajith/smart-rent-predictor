
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { properties } from '../data/properties'
import PropertyCard from '../components/PropertyCard'
import PropertyMap from '../components/PropertyMap'
import API_BASE_URL from '../config/api'

function Properties() {
  const [searchParams] = useSearchParams()

  const [location, setLocation] = useState(
    searchParams.get('location') || ''
  )
  const [type, setType] = useState(searchParams.get('type') || '')
  const [bedrooms, setBedrooms] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('')
  const [view, setView] = useState('list')
  const [allProperties, setAllProperties] = useState(properties)
  const [propertiesLoading, setPropertiesLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function loadAgentListings() {
      try {
        const response = await fetch(`${API_BASE_URL}/properties`)
        const result = await response.json()
        if (!response.ok || !result.success) return
        const approved = result.data?.properties || []
        if (!cancelled) {
          const knownIds = new Set(properties.map(item => String(item.id)))
          setAllProperties([
            ...properties,
            ...approved.filter(item => !knownIds.has(String(item.id || item._id)))
          ])
        }
      } catch (error) {
        console.error('Unable to load approved agent properties:', error)
      } finally {
        if (!cancelled) setPropertiesLoading(false)
      }
    }
    loadAgentListings()
    return () => { cancelled = true }
  }, [])

  // Filter properties
  const filtered = useMemo(() => {
    return allProperties
      .filter(p =>
        `${p.location || ''} ${p.city || ''} ${p.district || ''} ${p.state || ''}`.toLowerCase().includes(location.toLowerCase())
      )
      .filter(p => !type || p.type === type)
      .filter(p => !bedrooms || p.bedrooms >= Number(bedrooms))
      .filter(p => !maxPrice || p.price <= Number(maxPrice))
      .sort((a, b) => {
        if (sort === 'low') return a.price - b.price
        if (sort === 'high') return b.price - a.price
        if (sort === 'rating') return b.rating - a.rating
        if (sort === 'popular') return b.popularity - a.popularity
        return 0
      })
  }, [allProperties, location, type, bedrooms, maxPrice, sort])

  // Recommendation system
  // Scores properties based on user-selected preferences.
  const recommended = useMemo(() => {
    return allProperties
      .map(property => {
        let score = 0

        if (location) {
          if (`${property.location || ''} ${property.city || ''} ${property.district || ''} ${property.state || ''}`.toLowerCase().includes(location.toLowerCase())) {
            score += 40
          }
        }

        if (type && property.type === type) {
          score += 20
        }

        if (bedrooms) {
          if (property.bedrooms >= Number(bedrooms)) {
            score += 15
          }
        }

        if (maxPrice) {
          if (property.price <= Number(maxPrice)) {
            score += 20
          }
        }

        // Rating and popularity provide a baseline ranking.
        score += property.rating * 2
        score += property.popularity / 10

        return { ...property, recommendationScore: score }
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 3)
  }, [allProperties, location, type, bedrooms, maxPrice])

  const clearFilters = () => {
    setLocation('')
    setType('')
    setBedrooms('')
    setMaxPrice('')
    setSort('')
  }

  return (
    <main className="bg-gray-50 min-h-screen">

      {/* Page heading */}
      <section className="bg-indigo-950 text-white py-14 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-bold">
            Explore Rental Properties
          </h1>

          <p className="text-indigo-200 mt-4">
            Find a property that matches your lifestyle and budget.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">

        {/* Recommended properties */}
        <div className="mb-12">
          <div className="mb-6">
            <span className="text-indigo-600 text-sm font-semibold uppercase tracking-wider">
              Smart Recommendations
            </span>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
              Recommended for You
            </h2>

            <p className="text-gray-500 mt-2">
              Properties ranked according to your selected preferences,
              ratings and popularity.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map(property => (
              <div key={property.id} className="relative">
                <span className="absolute z-10 top-3 left-3 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow">
                  Recommended
                </span>

                <PropertyCard property={property} />
              </div>
            ))}
          </div>
          {propertiesLoading && <p className="text-sm text-gray-400 mt-3">Loading agent listings...</p>}
        </div>

        <div className="border-t border-gray-200 pt-10">

          <div className="grid lg:grid-cols-4 gap-8">

            {/* Filters */}
            <aside className="bg-white p-6 rounded-2xl shadow-sm h-fit">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Filters</h2>

                <button
                  onClick={clearFilters}
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-5">

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Location
                  </label>

                  <input
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="Search location"
                    className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Property Type
                  </label>

                  <select
                    value={type}
                    onChange={e => setType(e.target.value)}
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="">All Types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Minimum Bedrooms
                  </label>

                  <select
                    value={bedrooms}
                    onChange={e => setBedrooms(e.target.value)}
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Maximum Monthly Rent
                  </label>

                  <select
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                    className="w-full border rounded-lg p-3"
                  >
                    <option value="">Any Price</option>
                    <option value="10000">₹10,000</option>
                    <option value="15000">₹15,000</option>
                    <option value="20000">₹20,000</option>
                    <option value="30000">₹30,000</option>
                  </select>
                </div>

              </div>
            </aside>

            {/* Listings */}
            <div className="lg:col-span-3">

              <div className="flex flex-col md:flex-row justify-between gap-4 mb-7">

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Available Properties
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    {filtered.length} properties found
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">

                  {/* View switch */}
                  <div className="flex bg-white border rounded-lg p-1">
                    <button
                      onClick={() => setView('list')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                        view === 'list'
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      ☷ List
                    </button>

                    <button
                      onClick={() => setView('map')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                        view === 'map'
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      📍 Map
                    </button>
                  </div>

                  <select
                    value={sort}
                    onChange={e => setSort(e.target.value)}
                    className="border rounded-lg px-4 py-2 bg-white"
                  >
                    <option value="">Sort By</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="popular">Most Popular</option>
                  </select>

                </div>
              </div>

              {filtered.length > 0 ? (

                view === 'list' ? (
                  <div className="grid sm:grid-cols-2 gap-6">
                    {filtered.map(property => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                      />
                    ))}
                  </div>
                ) : (
                  <PropertyMap properties={filtered} />
                )

              ) : (
                <div className="bg-white rounded-2xl p-12 text-center">
                  <div className="text-5xl mb-4">🏠</div>

                  <h3 className="text-xl font-bold">
                    No Properties Found
                  </h3>

                  <p className="text-gray-500 mt-2">
                    Try changing your search filters.
                  </p>

                  <button
                    onClick={clearFilters}
                    className="mt-5 bg-indigo-600 text-white px-6 py-2 rounded-lg"
                  >
                    Reset Filters
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Properties
