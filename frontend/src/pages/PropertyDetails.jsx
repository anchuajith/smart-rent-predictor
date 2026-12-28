
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { properties } from '../data/properties'
import API_BASE_URL from '../config/api'
import { isFavourite, toggleFavourite } from '../utils/favourites'

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

const propertyImageUrl = value =>
  !value
    ? 'https://placehold.co/900x600?text=HomeWorth'
    : /^https?:\/\//i.test(value)
      ? value
      : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`

function PropertyDetails() {
  const { id } = useParams()

  const [remoteProperty, setRemoteProperty] = useState(null)
  const [loading, setLoading] = useState(false)
  const [remoteChecked, setRemoteChecked] = useState(false)
  const [activeImage, setActiveImage] = useState('')

  const [enquiryType, setEnquiryType] = useState('general')
  const [message, setMessage] = useState('')
  const [phone, setPhone] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [sending, setSending] = useState(false)
  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquiryError, setEnquiryError] = useState('')

  const [favourite, setFavourite] = useState(false)

  const staticProperty = properties.find(
    p => String(p.id) === String(id)
  )

  useEffect(() => {
    let cancelled = false

    if (staticProperty) {
      setRemoteChecked(true)
      return () => {
        cancelled = true
      }
    }

    async function loadProperty() {
      setRemoteProperty(null)
      setLoading(true)
      setRemoteChecked(false)

      try {
        const response = await fetch(`${API_BASE_URL}/properties/${id}`)
        const result = await response.json()

        if (response.ok && result.success && !cancelled) {
          setRemoteProperty(result.data?.property || null)
        }
      } catch (error) {
        console.error('Unable to load property:', error)
      } finally {
        if (!cancelled) {
          setLoading(false)
          setRemoteChecked(true)
        }
      }
    }

    loadProperty()

    return () => {
      cancelled = true
    }
  }, [id, staticProperty])

  const property = staticProperty || remoteProperty

  const propertyImages = property?.images?.length
    ? property.images
    : property?.image
      ? [property.image]
      : []

  const selectedImage =
    activeImage && propertyImages.includes(activeImage)
      ? activeImage
      : propertyImages[0] || ''

  useEffect(() => {
    if (property) {
      setFavourite(isFavourite(property))
    }
  }, [property])

  useEffect(() => {
    const updateFavourite = () => {
      if (property) {
        setFavourite(isFavourite(property))
      }
    }

    window.addEventListener('homeworth:favourites-changed', updateFavourite)
    window.addEventListener('storage', updateFavourite)

    return () => {
      window.removeEventListener('homeworth:favourites-changed', updateFavourite)
      window.removeEventListener('storage', updateFavourite)
    }
  }, [property])

  const handleFavourite = () => {
    if (property) {
      setFavourite(toggleFavourite(property).favourite)
    }
  }

  const propertyId =
    property?._id ||
    (typeof property?.id === 'string' &&
    /^[a-f\d]{24}$/i.test(property.id)
      ? property.id
      : null)

  const token = localStorage.getItem('homeworth_user_token')

  async function submitEnquiry(event) {
    event.preventDefault()

    setEnquiryError('')
    setEnquiryMessage('')

    if (!token) {
      setEnquiryError('Please log in as a customer to contact the agent.')
      return
    }

    setSending(true)

    try {
      const response = await fetch(`${API_BASE_URL}/enquiries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          propertyId,
          type: enquiryType,
          message,
          phone,
          preferredVisitDate: enquiryType === 'visit' ? visitDate : null
        })
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to send your enquiry.')
      }

      setEnquiryMessage(result.message || 'Your enquiry has been sent.')
      setMessage('')
      setVisitDate('')
    } catch (error) {
      setEnquiryError(error.message)
    } finally {
      setSending(false)
    }
  }

  if (!property && (loading || !remoteChecked)) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading property...</p>
      </main>
    )
  }

  if (!property) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Property Not Found</h2>
          <Link
            to="/properties"
            className="text-indigo-600 mt-4 inline-block"
          >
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

        {/* MAIN PROPERTY SECTION */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

          {/* LEFT COLUMN: IMAGES, DESCRIPTION AND AMENITIES */}
          <div className="space-y-6">

            {/* PROPERTY IMAGES */}
            <div>
              <img
                src={propertyImageUrl(selectedImage)}
                alt={property.title}
                className="w-full h-80 md:h-[450px] object-cover rounded-2xl"
              />

              {propertyImages.length > 1 && (
                <div className="grid grid-cols-4 gap-3 mt-3">
                  {propertyImages.map((image, index) => (
                    <button
                      type="button"
                      key={image}
                      onClick={() => setActiveImage(image)}
                      className={`overflow-hidden rounded-lg border-2 ${
                        selectedImage === image
                          ? 'border-indigo-600'
                          : 'border-transparent'
                      }`}
                    >
                      <img
                        src={propertyImageUrl(image)}
                        alt={`${property.title} ${index + 1}`}
                        className="w-full h-20 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* PROPERTY DESCRIPTION */}
            <section className="bg-white p-6 md:p-7 rounded-2xl">
              <h2 className="text-2xl font-bold mb-4">
                Property Description
              </h2>

              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description ||
                  'Contact the agent for more information about this property.'}
              </p>

              {/* AMENITIES */}
              <h2 className="text-2xl font-bold mt-8 mb-4">
                Amenities
              </h2>

              <div className="flex flex-wrap gap-3">
                {(property.amenities || []).map(item => (
                  <span
                    key={item}
                    className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm"
                  >
                    ✓ {item}
                  </span>
                ))}

                {!property.amenities?.length && (
                  <p className="text-gray-500 text-sm">
                    No amenities listed.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: PROPERTY INFORMATION AND ENQUIRY */}
          <div className="space-y-6">

            {/* PROPERTY INFORMATION */}
            <section className="bg-white p-6 md:p-7 rounded-2xl">

              <span className="text-indigo-600 font-semibold">
                {property.type} · For Rent
              </span>

              <h1 className="text-3xl md:text-4xl font-bold mt-4">
                {property.title}
              </h1>

              <p className="text-gray-500 mt-3">
                📍 {property.location}
                {property.city ? `, ${property.city}` : ''}
                {property.district ? `, ${property.district}` : ''}
                {property.state ? `, ${property.state}` : ''}
              </p>

              <p className="text-3xl font-bold text-indigo-700 mt-7">
                ₹{Number(property.price).toLocaleString('en-IN')}
                <span className="text-sm text-gray-400 font-normal">
                  {' '}/ month
                </span>
              </p>

              {/* FAVOURITE BUTTON */}
              <button
                type="button"
                onClick={handleFavourite}
                aria-pressed={favourite}
                className={`mt-4 inline-flex items-center gap-2 rounded-lg border px-5 py-3 font-semibold transition ${
                  favourite
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
                }`}
              >
                <span className="text-xl leading-none">
                  {favourite ? '♥' : '♡'}
                </span>
                {favourite ? 'Added to Favourites' : 'Add to Favourites'}
              </button>

              {/* PROPERTY FEATURES */}
              <div className="grid grid-cols-3 gap-3 my-8">
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="font-bold text-xl">{property.bedrooms}</p>
                  <p className="text-gray-500 text-sm">Bedrooms</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="font-bold text-xl">{property.bathrooms}</p>
                  <p className="text-gray-500 text-sm">Bathrooms</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="font-bold text-xl">{property.area}</p>
                  <p className="text-gray-500 text-sm">Sq. Ft.</p>
                </div>
              </div>

              <Link
                to="/predict"
                className="inline-block bg-indigo-600 text-white px-7 py-3 rounded-lg hover:bg-indigo-700"
              >
                Estimate Similar Property Rent
              </Link>
            </section>

            {/* ENQUIRY FORM */}
            {propertyId && (
              <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-7">

                <span className="text-xs font-bold tracking-widest text-indigo-600">
                  INTERESTED IN THIS PROPERTY?
                </span>

                <h2 className="text-2xl font-bold text-gray-900 mt-2">
                  Contact the Agent
                </h2>

                <p className="text-sm text-gray-500 mt-2 mb-6">
                  Send an enquiry or request a property visit. The agent will
                  receive your request in their HomeWorth dashboard.
                </p>

                {enquiryMessage && (
                  <div
                    role="status"
                    className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                  >
                    {enquiryMessage}{' '}
                    <Link
                      to="/customer/enquiries"
                      className="font-semibold underline"
                    >
                      View my enquiries
                    </Link>
                  </div>
                )}

                {enquiryError && (
                  <div
                    role="alert"
                    className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {enquiryError}{' '}
                    {!token && (
                      <Link
                        to="/customer/login"
                        className="font-semibold underline"
                      >
                        Customer login
                      </Link>
                    )}
                  </div>
                )}

                {token ? (
                  <form onSubmit={submitEnquiry} className="grid grid-cols-1 gap-4">

                    <label className="text-sm font-semibold text-gray-700">
                      Request type
                      <select
                        value={enquiryType}
                        onChange={e => setEnquiryType(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                      >
                        <option value="general">General enquiry</option>
                        <option value="visit">Request a property visit</option>
                      </select>
                    </label>

                    <label className="text-sm font-semibold text-gray-700">
                      Contact phone
                      <input
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        required
                        maxLength={25}
                        placeholder="Your phone number"
                        className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                      />
                    </label>

                    {enquiryType === 'visit' && (
                      <label className="text-sm font-semibold text-gray-700">
                        Preferred visit date
                        <input
                          type="date"
                          min={new Date().toLocaleDateString('en-CA')}
                          value={visitDate}
                          onChange={e => setVisitDate(e.target.value)}
                          required
                          className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                        />
                      </label>
                    )}

                    <label className="text-sm font-semibold text-gray-700">
                      Message
                      <textarea
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        required
                        minLength={5}
                        maxLength={2000}
                        rows={4}
                        placeholder="Tell the agent what you would like to know..."
                        className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={sending}
                      className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {sending
                        ? 'Sending...'
                        : enquiryType === 'visit'
                          ? 'Send Visit Request'
                          : 'Send Enquiry'}
                    </button>

                  </form>
                ) : (
                  <div className="rounded-xl bg-indigo-50 p-5 text-sm text-indigo-900">
                    Please{' '}
                    <Link to="/customer/login" className="font-bold underline">
                      log in
                    </Link>{' '}
                    or{' '}
                    <Link to="/customer/register" className="font-bold underline">
                      create a customer account
                    </Link>{' '}
                    to contact the agent.
                  </div>
                )}
              </section>
            )}

          </div>
        </div>

        {/* NEIGHBORHOOD */}
        <section className="mt-8 bg-white p-6 md:p-7 rounded-2xl">
          <h2 className="text-xl font-bold mb-4">
            Neighborhood
          </h2>

          <p className="text-gray-600">
            {property.location}
            {property.city ? `, ${property.city}` : ''}
          </p>

          <p className="text-sm text-gray-500 mt-3">
            Neighborhood information and map integration can be connected here.
          </p>
        </section>

      </div>
    </main>
  )
}

export default PropertyDetails
