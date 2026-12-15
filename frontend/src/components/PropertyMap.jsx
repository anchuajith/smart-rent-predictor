
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Custom map marker
const propertyIcon = L.divIcon({
  className: 'custom-property-marker',
  html: `
    <div style="
      background:#4f46e5;
      color:white;
      padding:7px 10px;
      border-radius:20px;
      font-weight:700;
      font-size:12px;
      white-space:nowrap;
      border:2px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,0.25);
    ">Rent</div>
  `,
  iconSize: [55, 32],
  iconAnchor: [27, 16]
})

function PropertyMap({ properties }) {
  const validProperties = properties.filter(
    property =>
      Array.isArray(property.coordinates) &&
      property.coordinates.length === 2
  )

  return (
    <div className="w-full h-[550px] rounded-2xl overflow-hidden shadow-sm border border-gray-200">
      <MapContainer
        center={[9.99, 76.32]}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validProperties.map(property => (
          <Marker
            key={property.id}
            position={property.coordinates}
            icon={propertyIcon}
          >
            <Popup>
              <div className="w-52">
                <img
                  src={property.image}
                  alt={property.title}
                  className="w-full h-28 object-cover rounded-lg mb-2"
                />

                <h3 className="font-bold text-gray-900 text-sm">
                  {property.title}
                </h3>

                <p className="text-gray-500 text-xs mt-1">
                  {property.location}
                </p>

                <p className="text-indigo-600 font-bold mt-2">
                  ₹{property.price.toLocaleString('en-IN')} / month
                </p>

                <p className="text-xs text-gray-600 mt-1">
                  {property.bedrooms} Bedrooms · {property.bathrooms} Bathrooms
                </p>

                <Link
                  to={`/properties/${property.id}`}
                  className="inline-block mt-3 bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-semibold"
                >
                  View Property
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {validProperties.length === 0 && (
        <p className="p-4 text-gray-500">No properties with map coordinates.</p>
      )}
    </div>
  )
}

export default PropertyMap
