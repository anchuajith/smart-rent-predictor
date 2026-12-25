
import { Link } from 'react-router-dom'
import API_BASE_URL from '../config/api'

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')
const propertyImageUrl = value => !value ? 'https://placehold.co/600x400?text=HomeWorth' : /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`

function PropertyCard({ property }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 border border-gray-100">

      <div className="relative">
        <img
          src={propertyImageUrl(property.image || property.images?.[0])}
          alt={property.title}
          className="w-full h-56 object-cover"
        />

        <span className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
          For Rent
        </span>

        <button
          className="absolute top-4 right-4 bg-white rounded-full p-2 hover:text-red-500"
          aria-label="Add to favorites"
        >
          ♡
        </button>
      </div>

      <div className="p-5">

        <div className="flex justify-between items-center mb-3">
          <span className="text-indigo-600 text-sm font-medium">
            {property.type}
          </span>

          <span className="text-yellow-500 text-sm">
            ★ {property.rating}
          </span>
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2">
          {property.title}
        </h3>

        <p className="text-gray-500 text-sm mb-4">
          📍 {property.location}{property.city ? `, ${property.city}` : ''}{property.district ? `, ${property.district}` : ''}
        </p>

        <div className="flex justify-between text-sm text-gray-600 border-b pb-4">
          <span>🛏 {property.bedrooms} Beds</span>
          <span>🚿 {property.bathrooms} Baths</span>
          <span>📐 {property.area} sqft</span>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-xl font-bold text-indigo-700">
              ₹{property.price.toLocaleString('en-IN')}
            </span>
            <span className="text-gray-400 text-xs"> / month</span>
          </div>

          <Link
            to={`/properties/${property.id}`}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
          >
            View Details
          </Link>
        </div>

      </div>
    </div>
  )
}

export default PropertyCard
