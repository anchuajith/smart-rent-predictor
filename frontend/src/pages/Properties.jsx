
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { properties as sampleProperties } from '../data/properties'
import PropertyCard from '../components/PropertyCard'
import PropertyMap from '../components/PropertyMap'
import API_BASE_URL from '../config/api'

const PAGE_SIZE = 9
const inputClass = 'w-full border border-gray-200 rounded-lg p-3 bg-white outline-none focus:ring-2 focus:ring-indigo-500'

function Properties() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [location, setLocation] = useState(searchParams.get('location') || '')
  const [state, setState] = useState(searchParams.get('state') || '')
  const [district, setDistrict] = useState(searchParams.get('district') || '')
  const [city, setCity] = useState(searchParams.get('city') || '')
  const [type, setType] = useState(searchParams.get('type') || '')
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [amenity, setAmenity] = useState(searchParams.get('amenity') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')
  const [view, setView] = useState('list')
  const [allProperties, setAllProperties] = useState([])
  const [propertiesLoading, setPropertiesLoading] = useState(true)
  const [sourceMode, setSourceMode] = useState('loading')
  const [currentPage, setCurrentPage] = useState(Math.max(1, Number(searchParams.get('page')) || 1))
  const [pagination, setPagination] = useState({ total: 0, pages: 0 })
  const [locationOptions, setLocationOptions] = useState({ states: {} })
  const [amenityOptions, setAmenityOptions] = useState([])
  const [filterError, setFilterError] = useState('')
  const [savingSearch, setSavingSearch] = useState(false)
  const [saveSearchMessage, setSaveSearchMessage] = useState('')
  const [saveSearchError, setSaveSearchError] = useState('')

  const districts = state ? Object.keys(locationOptions.states?.[state]?.districts || {}) : []
  const cities = state && district ? (locationOptions.states?.[state]?.districts?.[district] || []) : []

  useEffect(() => {
    let cancelled = false

    fetch(`${API_BASE_URL}/properties/options`)
      .then(response => response.json())
      .then(result => {
        if (!cancelled && result.success) {
          setLocationOptions(result.data?.locations || { states: {} })
          setAmenityOptions(result.data?.amenities || [])
        }
      })
      .catch(error => console.error('Unable to load property filter options:', error))

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const params = new URLSearchParams()

    const filters = {
      location,
      state,
      district,
      city,
      type,
      bedrooms,
      minPrice,
      maxPrice,
      amenity,
      sort
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        params.set(key, value)
      }
    })

    params.set('page', String(currentPage))
    params.set('limit', String(view === 'map' ? 1000 : PAGE_SIZE))

    const query = params.toString()

    if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
      setFilterError('Minimum rent cannot exceed maximum rent.')
      setPropertiesLoading(false)

      return () => {
        cancelled = true
      }
    }

    setPropertiesLoading(true)
    setFilterError('')

    async function loadProperties() {
      try {
        const response = await fetch(`${API_BASE_URL}/properties?${query}`)
        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load properties.')
        }

        if (!cancelled) {
          const found = Array.isArray(result.data?.properties)
            ? result.data.properties
            : []

          setAllProperties(found)
          setPagination(result.data?.pagination || {
            total: found.length,
            pages: 1
          })

          setSourceMode('live')
          setSearchParams(params, { replace: true })
        }
      } catch (error) {
        console.error('Unable to load approved agent properties:', error)

        if (!cancelled) {
          // Keep demo data available only when the live API cannot be reached.
          const matches = sampleProperties.filter(property => {
            const text = `${property.location || ''} ${property.city || ''} ${property.district || ''} ${property.state || ''}`.toLowerCase()

            return (!location || text.includes(location.toLowerCase())) &&
              (!state || property.state === state) &&
              (!district || property.district === district) &&
              (!city || property.city === city) &&
              (!type || property.type === type) &&
              (!bedrooms || Number(property.bedrooms) >= Number(bedrooms)) &&
              (!minPrice || Number(property.price) >= Number(minPrice)) &&
              (!maxPrice || Number(property.price) <= Number(maxPrice)) &&
              (!amenity || (property.amenities || []).includes(amenity))
          }).sort((a, b) => {
            if (sort === 'low') {
              return Number(a.price || 0) - Number(b.price || 0)
            }

            if (sort === 'high') {
              return Number(b.price || 0) - Number(a.price || 0)
            }

            if (sort === 'rating') {
              return Number(b.rating || 0) - Number(a.rating || 0)
            }

            if (sort === 'popular') {
              return Number(b.popularity || 0) - Number(a.popularity || 0)
            }

            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          })

          setAllProperties(matches.slice(
            (currentPage - 1) * PAGE_SIZE,
            currentPage * PAGE_SIZE
          ))

          setPagination({
            total: matches.length,
            pages: Math.ceil(matches.length / PAGE_SIZE)
          })

          setSourceMode('demo')
          setFilterError('Live property search is unavailable. Showing matching sample properties instead.')
        }
      } finally {
        if (!cancelled) {
          setPropertiesLoading(false)
        }
      }
    }

    loadProperties()

    return () => {
      cancelled = true
    }
  }, [
    location,
    state,
    district,
    city,
    type,
    bedrooms,
    minPrice,
    maxPrice,
    amenity,
    sort,
    currentPage,
    view,
    setSearchParams
  ])

  const recommended = useMemo(() => {
    return allProperties
      .map(property => {
        let score =
          Number(property.rating || 0) * 2 +
          Number(property.popularity || 0) / 10

        if (
          location &&
          `${property.location || ''} ${property.city || ''} ${property.district || ''} ${property.state || ''}`
            .toLowerCase()
            .includes(location.toLowerCase())
        ) {
          score += 40
        }

        if (type && property.type === type) {
          score += 20
        }

        if (bedrooms && Number(property.bedrooms || 0) >= Number(bedrooms)) {
          score += 15
        }

        if (maxPrice && Number(property.price || 0) <= Number(maxPrice)) {
          score += 20
        }

        return {
          ...property,
          recommendationScore: score
        }
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 3)
  }, [allProperties, location, type, bedrooms, maxPrice])

  const totalPages = Math.max(1, pagination.pages || 1)

  const resetPage = setter => value => {
    setter(value)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setLocation('')
    setState('')
    setDistrict('')
    setCity('')
    setType('')
    setBedrooms('')
    setMinPrice('')
    setMaxPrice('')
    setAmenity('')
    setSort('newest')
    setCurrentPage(1)
  }

  const saveCurrentSearch = async () => {
    setSaveSearchMessage('')
    setSaveSearchError('')

    const token = localStorage.getItem('homeworth_user_token')

    if (!token) {
      setSaveSearchError('Please log in as a customer to save this search.')
      return
    }

    if (
      minPrice !== '' &&
      maxPrice !== '' &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setSaveSearchError('Correct the rent range before saving this search.')
      return
    }

    const filters = {
      location,
      state,
      district,
      city,
      type,
      bedrooms,
      minPrice,
      maxPrice,
      amenity,
      sort
    }

    const titleParts = [
      city,
      district,
      location,
      type,
      bedrooms ? `${bedrooms}+ bedrooms` : '',
      minPrice || maxPrice
        ? `₹${minPrice || '0'}–₹${maxPrice || 'Any'}`
        : ''
    ].filter(Boolean)

    const title = (
      titleParts.length
        ? titleParts.join(' · ')
        : 'All properties'
    ).slice(0, 100)

    setSavingSearch(true)

    try {
      const response = await fetch(`${API_BASE_URL}/saved-searches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, filters })
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to save this search.')
      }

      setSaveSearchMessage('Search saved. You can find it in My Saved Searches.')
    } catch (error) {
      setSaveSearchError(error.message)
    } finally {
      setSavingSearch(false)
    }
  }

  const Recommendations = () => {
    if (recommended.length === 0) return null

    return (
      <aside className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="mb-5">
          <span className="text-indigo-600 text-xs font-semibold uppercase tracking-wider">
            Smart Recommendations
          </span>

          <h2 className="text-xl font-bold text-gray-900 mt-2">
            Recommended for You
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Properties selected according to your preferences, ratings and popularity.
          </p>
        </div>

        <div className="space-y-5">
          {recommended.map(property => (
            <div
              key={property._id || property.id}
              className="relative"
            >
              <span className="inline-block mb-2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                Recommended
              </span>

              <PropertyCard property={property} />
            </div>
          ))}
        </div>
      </aside>
    )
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
        {sourceMode === 'demo' && (
          <div
            role="status"
            className="mb-8 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800"
          >
            {filterError || 'Live property listings are temporarily unavailable. You are viewing sample properties for demonstration.'}
          </div>
        )}

        <div className="border-t border-gray-200 pt-10">
          <div className="grid lg:grid-cols-4 gap-8 items-start">

            {/* FILTER SIDEBAR */}
            <aside className="bg-white p-6 rounded-2xl shadow-sm h-fit">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Filters</h2>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="property-location-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    Keyword / Locality
                  </label>

                  <input
                    id="property-location-filter"
                    value={location}
                    onChange={event => resetPage(setLocation)(event.target.value)}
                    placeholder="Search location"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="property-state-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    State
                  </label>

                  <select
                    id="property-state-filter"
                    value={state}
                    onChange={event => {
                      setState(event.target.value)
                      setDistrict('')
                      setCity('')
                      setCurrentPage(1)
                    }}
                    className={inputClass}
                  >
                    <option value="">All States</option>

                    {Object.keys(locationOptions.states || {})
                      .sort()
                      .map(item => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="property-district-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    District
                  </label>

                  <select
                    id="property-district-filter"
                    value={district}
                    disabled={!state}
                    onChange={event => {
                      setDistrict(event.target.value)
                      setCity('')
                      setCurrentPage(1)
                    }}
                    className={inputClass}
                  >
                    <option value="">All Districts</option>

                    {districts.sort().map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="property-city-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    City
                  </label>

                  <select
                    id="property-city-filter"
                    value={city}
                    disabled={!district}
                    onChange={event => resetPage(setCity)(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">All Cities</option>

                    {cities.sort().map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="property-type-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    Property Type
                  </label>

                  <select
                    id="property-type-filter"
                    value={type}
                    onChange={event => resetPage(setType)(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">All Types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="property-bedroom-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    Minimum Bedrooms
                  </label>

                  <select
                    id="property-bedroom-filter"
                    value={bedrooms}
                    onChange={event => resetPage(setBedrooms)(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">Any</option>

                    {[1, 2, 3, 4, 5].map(number => (
                      <option key={number} value={number}>
                        {number}+
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Monthly Rent Range (₹)
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      value={minPrice}
                      onChange={event => resetPage(setMinPrice)(event.target.value)}
                      placeholder="Min rent"
                      aria-label="Minimum monthly rent"
                      className={inputClass}
                    />

                    <input
                      type="number"
                      min="0"
                      value={maxPrice}
                      onChange={event => resetPage(setMaxPrice)(event.target.value)}
                      placeholder="Max rent"
                      aria-label="Maximum monthly rent"
                      className={inputClass}
                    />
                  </div>

                  {minPrice && maxPrice && Number(minPrice) > Number(maxPrice) && (
                    <p className="text-xs text-red-600 mt-2">
                      Minimum rent cannot exceed maximum rent.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="property-amenity-filter"
                    className="block text-sm font-medium mb-2"
                  >
                    Amenities
                  </label>

                  <select
                    id="property-amenity-filter"
                    value={amenity}
                    onChange={event => resetPage(setAmenity)(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">Any Amenity</option>

                    {amenityOptions.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SAVE SEARCH */}
                <div className="border-t border-gray-100 pt-5">
                  <button
                    type="button"
                    onClick={saveCurrentSearch}
                    disabled={savingSearch}
                    className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {savingSearch ? 'Saving Search...' : '☆ Save This Search'}
                  </button>

                  {saveSearchMessage && (
                    <p
                      role="status"
                      className="mt-3 text-sm text-green-700"
                    >
                      {saveSearchMessage}
                    </p>
                  )}

                  {saveSearchError && (
                    <p
                      role="alert"
                      className="mt-3 text-sm text-red-600"
                    >
                      {saveSearchError}{' '}

                      {!localStorage.getItem('homeworth_user_token') && (
                        <a
                          href="/customer/login"
                          className="font-semibold underline"
                        >
                          Customer login
                        </a>
                      )}
                    </p>
                  )}

                  <a
                    href="/customer/saved-searches"
                    className="mt-3 block text-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    View My Saved Searches
                  </a>
                </div>
              </div>
            </aside>

            {/* PROPERTY LISTINGS */}
            <div className="lg:col-span-2 min-w-0">
              <div className="flex flex-col md:flex-row justify-between gap-4 mb-7">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Available Properties
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    {propertiesLoading
                      ? 'Loading properties...'
                      : `${pagination.total} properties found`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex bg-white border rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setView('list')
                        setCurrentPage(1)
                      }}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                        view === 'list'
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      ☷ List
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setView('map')
                        setCurrentPage(1)
                      }}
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
                    aria-label="Sort properties"
                    value={sort}
                    onChange={event => resetPage(setSort)(event.target.value)}
                    className="border rounded-lg px-4 py-2 bg-white"
                  >
                    <option value="newest">Newest First</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="popular">Most Popular</option>
                  </select>
                </div>
              </div>

              {propertiesLoading ? (
                <div className="bg-white rounded-2xl p-12 text-center text-gray-500">
                  Loading approved properties...
                </div>
              ) : allProperties.length > 0 ? (
                <>
                  {view === 'list' ? (
                    <div className="grid sm:grid-cols-2 gap-6">
                      {allProperties.map(property => (
                        <PropertyCard
                          key={property._id || property.id}
                          property={property}
                        />
                      ))}
                    </div>
                  ) : (
                    <PropertyMap properties={allProperties} />
                  )}

                  {view === 'list' && totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
                        disabled={currentPage === 1}
                        className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Previous
                      </button>

                      {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                      ).map(page => (
                        <button
                          type="button"
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          aria-current={currentPage === page ? 'page' : undefined}
                          className={`min-w-10 rounded-lg px-3 py-2 text-sm font-semibold ${
                            currentPage === page
                              ? 'bg-indigo-600 text-white'
                              : 'border border-gray-200 bg-white text-gray-700 hover:bg-indigo-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
                        disabled={currentPage === totalPages}
                        className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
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
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 bg-indigo-600 text-white px-6 py-2 rounded-lg"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT-SIDE RECOMMENDATIONS: DESKTOP */}
            <div className="hidden lg:block min-w-0">
              {!propertiesLoading && <Recommendations />}
            </div>
          </div>
        </div>

        {/* RECOMMENDATIONS: MOBILE AND TABLET */}
        <div className="lg:hidden mt-10">
          {!propertiesLoading && <Recommendations />}
        </div>
      </section>
    </main>
  )
}

export default Properties
