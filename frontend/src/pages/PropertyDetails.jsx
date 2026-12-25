
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { properties } from '../data/properties'
import API_BASE_URL from '../config/api'

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')
const propertyImageUrl = value => !value ? 'https://placehold.co/900x600?text=HomeWorth' : /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`

function PropertyDetails() {
  const { id } = useParams()
  const [remoteProperty, setRemoteProperty] = useState(null)
  const [loading, setLoading] = useState(false)
  const [remoteChecked, setRemoteChecked] = useState(false)
  const [activeImage, setActiveImage] = useState('')
  const staticProperty = properties.find(p => String(p.id) === String(id))

  useEffect(() => {
    let cancelled = false
    if (staticProperty) {
      setRemoteChecked(true)
      return () => { cancelled = true }
    }
    async function loadProperty() {
      setRemoteProperty(null)
      setLoading(true)
      try {
        const response = await fetch(`${API_BASE_URL}/properties/${id}`)
        const result = await response.json()
        if (response.ok && result.success && !cancelled) setRemoteProperty(result.data?.property || null)
      } catch (error) {
        console.error('Unable to load property:', error)
      } finally {
        if (!cancelled) { setLoading(false); setRemoteChecked(true) }
      }
    }
    loadProperty()
    return () => { cancelled = true }
  }, [id, staticProperty])

  const property = staticProperty || remoteProperty
  const propertyImages = property?.images?.length ? property.images : (property?.image ? [property.image] : [])
  const selectedImage = activeImage && propertyImages.includes(activeImage) ? activeImage : (propertyImages[0] || '')

  if (!property && (loading || !remoteChecked)) {
    return <main className="min-h-screen flex items-center justify-center"><p>Loading property...</p></main>
  }

  if (!property) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Property Not Found</h2>
          <Link to="/properties" className="text-indigo-600 mt-4 inline-block">
            Back to Properties
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-12">

        <Link to="/properties" className="text-indigo-600 font-medium">
          ← Back to Properties
        </Link>

        <div className="mt-6 grid md:grid-cols-2 gap-8">
          <div>
            <img src={propertyImageUrl(selectedImage)} alt={property.title} className="w-full h-80 md:h-[450px] object-cover rounded-2xl" />
            {propertyImages.length > 1 && <div className="grid grid-cols-4 gap-3 mt-3">{propertyImages.map((image, index) => <button type="button" key={image} onClick={() => setActiveImage(image)} className={`overflow-hidden rounded-lg border-2 ${selectedImage === image ? 'border-indigo-600' : 'border-transparent'}`}><img src={propertyImageUrl(image)} alt={`${property.title} ${index + 1}`} className="w-full h-20 object-cover" /></button>)}</div>}
          </div>

          <div>
            <span className="text-indigo-600 font-semibold">
              {property.type} · For Rent
            </span>

            <h1 className="text-3xl md:text-4xl font-bold mt-4">
              {property.title}
            </h1>

            <p className="text-gray-500 mt-3">📍 {property.location}{property.city ? `, ${property.city}` : ''}{property.district ? `, ${property.district}` : ''}{property.state ? `, ${property.state}` : ''}</p>

            <p className="text-3xl font-bold text-indigo-700 mt-7">
              ₹{Number(property.price).toLocaleString('en-IN')}
              <span className="text-sm text-gray-400 font-normal"> / month</span>
            </p>

            <div className="grid grid-cols-3 gap-3 my-8">
              <div className="bg-white p-4 rounded-xl text-center">
                <p className="font-bold text-xl">{property.bedrooms}</p>
                <p className="text-gray-500 text-sm">Bedrooms</p>
              </div>
              <div className="bg-white p-4 rounded-xl text-center">
                <p className="font-bold text-xl">{property.bathrooms}</p>
                <p className="text-gray-500 text-sm">Bathrooms</p>
              </div>
              <div className="bg-white p-4 rounded-xl text-center">
                <p className="font-bold text-xl">{property.area}</p>
                <p className="text-gray-500 text-sm">Sq. Ft.</p>
              </div>
            </div>

            <Link to="/predict" className="inline-block bg-indigo-600 text-white px-7 py-3 rounded-lg hover:bg-indigo-700">
              Estimate Similar Property Rent
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-12">
          <div className="md:col-span-2 bg-white p-7 rounded-2xl">
            <h2 className="text-2xl font-bold mb-4">Property Description</h2>
            <p className="text-gray-600 leading-relaxed">{property.description}</p>

            <h2 className="text-2xl font-bold mt-8 mb-4">Amenities</h2>
            <div className="flex flex-wrap gap-3">
              {(property.amenities || []).map(item => (
                <span key={item} className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm">
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white p-7 rounded-2xl h-fit">
            <h2 className="text-xl font-bold mb-4">Neighborhood</h2>
            <p className="text-gray-600">{property.location}</p>
            <p className="text-sm text-gray-500 mt-3">
              Neighborhood information and map integration can be connected here.
            </p>
          </div>
        </div>

      </div>
    </main>
  )
}

export default PropertyDetails
