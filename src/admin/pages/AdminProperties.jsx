
import { useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import {
  getProperties,
  saveProperties,
} from '../utils/propertyStorage'

const emptyForm = {
  title: '',
  location: '',
  city: 'Kochi',
  price: '',
  bedrooms: 2,
  bathrooms: 1,
  area: '',
  type: 'Apartment',
  rating: 4.5,
  popularity: 80,
  image: '',
  amenities: '',
  description: '',
}

export default function AdminProperties() {
  const [properties, setProperties] = useState(getProperties)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  const filteredProperties = properties.filter(property =>
    `${property.title} ${property.location} ${property.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function updateProperties(updated) {
    setProperties(updated)
    saveProperties(updated)
  }

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
    setMessage('')
  }

  function openEditForm(property) {
    setEditingId(property.id)

    setForm({
      ...emptyForm,
      ...property,
      amenities: Array.isArray(property.amenities)
        ? property.amenities.join(', ')
        : '',
    })

    setShowForm(true)
    setMessage('')
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm(previous => ({ ...previous, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    const propertyData = {
      ...form,
      price: Number(form.price),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area),
      rating: Number(form.rating),
      popularity: Number(form.popularity),
      amenities: form.amenities
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
    }

    let updated

    if (editingId !== null) {
      updated = properties.map(property =>
        String(property.id) === String(editingId)
          ? { ...property, ...propertyData }
          : property
      )
      setMessage('Property updated successfully.')
    } else {
      updated = [
        ...properties,
        {
          ...propertyData,
          id: Date.now(),
          active: true,
        },
      ]
      setMessage('Property added successfully.')
    }

    updateProperties(updated)
    setShowForm(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this property?')) {
      return
    }

    const updated = properties.filter(
      property => String(property.id) !== String(id)
    )

    updateProperties(updated)
    setMessage('Property deleted successfully.')
  }

  function toggleStatus(property) {
    const updated = properties.map(item =>
      item.id === property.id
        ? { ...item, active: item.active === false }
        : item
    )

    updateProperties(updated)
  }

  return (
    <>
      <AdminPageHeader
        title="Manage Properties"
        description="Add and manage all property listings on HomeWorth."
        action={
          <button className="admin-primary-btn" onClick={openAddForm}>
            + Add Property
          </button>
        }
      />

      {message && (
        <div className="admin-success-message">{message}</div>
      )}

      <section className="admin-panel">
        <div className="admin-property-toolbar">
          <input
            type="search"
            placeholder="Search properties..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="admin-search-input"
          />

          <span className="admin-record-count">
            {filteredProperties.length} properties
          </span>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Location</th>
                <th>Type</th>
                <th>Monthly Rent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProperties.map(property => (
                <tr key={property.id}>
                  <td>
                    <div className="admin-property-cell">
                      <img
                        src={property.image || 'https://placehold.co/100x75?text=Home'}
                        alt={property.title}
                      />
                      <strong>{property.title}</strong>
                    </div>
                  </td>

                  <td>{property.location}</td>
                  <td>{property.type}</td>
                  <td>₹{Number(property.price).toLocaleString('en-IN')}</td>

                  <td>
                    <span className={`admin-status ${property.active === false ? 'inactive' : 'active'}`}>
                      {property.active === false ? 'Inactive' : 'Active'}
                    </span>
                  </td>

                  <td>
                    <div className="admin-action-buttons">
                      <button
                        className="admin-text-btn edit"
                        onClick={() => openEditForm(property)}
                      >
                        Edit
                      </button>

                      <button
                        className="admin-text-btn toggle"
                        onClick={() => toggleStatus(property)}
                      >
                        {property.active === false ? 'Activate' : 'Deactivate'}
                      </button>

                      <button
                        className="admin-text-btn delete"
                        onClick={() => handleDelete(property.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProperties.length === 0 && (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    No properties found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div>
                <h2>{editingId ? 'Edit Property' : 'Add New Property'}</h2>
                <p>Enter the property information below.</p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                <FormField label="Property Title" name="title" value={form.title} onChange={handleChange} required />
                <FormField label="Location" name="location" value={form.location} onChange={handleChange} required />
                <FormField label="City" name="city" value={form.city} onChange={handleChange} required />
                <FormField label="Monthly Rent (₹)" name="price" type="number" value={form.price} onChange={handleChange} required />
                <FormField label="Bedrooms" name="bedrooms" type="number" value={form.bedrooms} onChange={handleChange} required />
                <FormField label="Bathrooms" name="bathrooms" type="number" value={form.bathrooms} onChange={handleChange} required />
                <FormField label="Area (sq. ft.)" name="area" type="number" value={form.area} onChange={handleChange} required />

                <div className="admin-form-group">
                  <label>Property Type</label>
                  <select name="type" value={form.type} onChange={handleChange}>
                    <option>Apartment</option>
                    <option>Villa</option>
                    <option>Independent House</option>
                    <option>Studio</option>
                  </select>
                </div>

                <FormField label="Image URL" name="image" value={form.image} onChange={handleChange} />
                <FormField label="Rating" name="rating" type="number" value={form.rating} onChange={handleChange} />
                <FormField label="Popularity" name="popularity" type="number" value={form.popularity} onChange={handleChange} />

                <div className="admin-form-group admin-full-width">
                  <label>Amenities</label>
                  <input
                    name="amenities"
                    value={form.amenities}
                    onChange={handleChange}
                    placeholder="Parking, WiFi, Security, Lift"
                  />
                  <small>Separate amenities with commas.</small>
                </div>

                <div className="admin-form-group admin-full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="admin-primary-btn">
                  {editingId ? 'Save Changes' : 'Add Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
}) {
  return (
    <div className="admin-form-group">
      <label>{label}</label>
      <input
        type={type}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        required={required}
        min={type === 'number' ? 0 : undefined}
        step={name === 'rating' ? '0.1' : '1'}
      />
    </div>
  )
}
