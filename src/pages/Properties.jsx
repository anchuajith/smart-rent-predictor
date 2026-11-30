
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { properties } from '../data/properties'
import PropertyCard from '../components/PropertyCard'

function Properties() {
  const [searchParams] = useSearchParams()

  const [location, setLocation] = useState(searchParams.get('location') || '')
  const [type, setType] = useState(searchParams.get('type') || '')
  const [bedrooms, setBedrooms] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('')

  const filtered = properties
    .filter(p =>
      p.location.toLowerCase().includes(location.toLowerCase())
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

  const clearFilters = () => {
    setLocation('')
    setType('')
    setBedrooms('')
    setMaxPrice('')
    setSort('')
  }

  return (
    <main className="bg-gray-50 min-h-screen">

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

        <div className="grid lg:grid-cols-4 gap-8">

          {/* Filters */}
          <aside className="bg-white p-6 rounded-2xl shadow-sm h-fit">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Filters</h2>
              <button onClick={clearFilters} className="text-sm text-indigo-600">
                Clear All
              </button>
            </div>

            <div className="space-y-5">

              <div>
                <label className="block text-sm font-medium mb-2">Location</label>
                <input
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Search location"
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Property Type</label>
                <select value={type} onChange={e => setType(e.target.value)} className="w-full border rounded-lg p-3">
                  <option value="">All Types</option>
                  <option>Apartment</option>
                  <option>Villa</option>
                  <option>Independent House</option>
                  <option>Studio</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Minimum Bedrooms</label>
                <select value={bedrooms} onChange={e => setBedrooms(e.target.value)} className="w-full border rounded-lg p-3">
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Maximum Monthly Rent</label>
                <select value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="w-full border rounded-lg p-3">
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

            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-7">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Available Properties
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {filtered.length} properties found
                </p>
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

            {filtered.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {filtered.map(property => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center">
                <div className="text-5xl mb-4">🏠</div>
                <h3 className="text-xl font-bold">No Properties Found</h3>
                <p className="text-gray-500 mt-2">
                  Try changing your search filters.
                </p>
                <button onClick={clearFilters} className="mt-5 bg-indigo-600 text-white px-6 py-2 rounded-lg">
                  Reset Filters
                </button>
              </div>
            )}

          </div>
        </div>
      </section>
    </main>
  )
}

export default Properties
