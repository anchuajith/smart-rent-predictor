import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'
import { isFavourite, toggleFavourite } from '../utils/favourites'

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')
const propertyImageUrl = value => !value ? 'https://placehold.co/600x400?text=HomeWorth' : /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`

function PropertyCard({ property }) {
  const navigate = useNavigate()
  const propertyId = property?._id || property?.id
  const [favourite, setFavourite] = useState(() => isFavourite(property))

  useEffect(() => {
    const update = () => setFavourite(isFavourite(property))
    window.addEventListener('homeworth:favourites-changed', update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener('homeworth:favourites-changed', update)
      window.removeEventListener('storage', update)
    }
  }, [property])

  const openDetails = () => {
    if (propertyId) navigate(`/properties/${propertyId}`)
  }

  const handleCardKeyDown = event => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openDetails()
    }
  }

  const handleFavourite = event => {
    event.stopPropagation()
    setFavourite(toggleFavourite(property).favourite)
  }

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`View details for ${property.title}`}
      onClick={openDetails}
      onKeyDown={handleCardKeyDown}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 border border-gray-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      <div className="relative">
        <img
          src={propertyImageUrl(property.image || property.images?.[0])}
          alt={property.title}
          className="w-full h-56 object-cover group-hover:scale-[1.02] transition duration-300"
        />
        <span className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">For Rent</span>
        <button
          type="button"
          onClick={handleFavourite}
          aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={favourite}
          className={`absolute top-4 right-4 rounded-full p-2.5 shadow transition ${favourite ? 'bg-rose-50 text-rose-600' : 'bg-white text-gray-600 hover:text-rose-500'}`}
        >
          <span className="text-xl leading-none">{favourite ? '♥' : '♡'}</span>
        </button>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-indigo-600 text-sm font-medium">{property.type}</span>
          {property.rating != null && <span className="text-yellow-500 text-sm">★ {property.rating}</span>}
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">{property.title}</h3>
        <p className="text-gray-500 text-sm mb-4">📍 {property.location}{property.city ? `, ${property.city}` : ''}{property.district ? `, ${property.district}` : ''}</p>
        <div className="flex justify-between text-sm text-gray-600 border-b pb-4">
          <span>🛏 {property.bedrooms} Beds</span>
          <span>🚿 {property.bathrooms} Baths</span>
          <span>📐 {property.area} sqft</span>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-xl font-bold text-indigo-700">₹{Number(property.price || 0).toLocaleString('en-IN')}</span>
            <span className="text-gray-400 text-xs"> / month</span>
          </div>
          <span className="text-indigo-600 text-sm font-semibold">View Details →</span>
        </div>
      </div>
    </article>
  )
}

export default PropertyCard
