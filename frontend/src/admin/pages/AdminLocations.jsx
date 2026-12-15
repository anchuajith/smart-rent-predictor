
import { useMemo } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import { getProperties } from '../utils/propertyStorage'

export default function AdminLocations() {
  const locations = useMemo(() => {
    const counts = {}

    getProperties().forEach(property => {
      const location = property.location || 'Unknown'
      counts[location] = (counts[location] || 0) + 1
    })

    return Object.entries(counts)
  }, [])

  return (
    <>
      <AdminPageHeader
        title="Locations"
        description="Explore locations covered by your property listings."
      />

      <div className="admin-card-grid">
        {locations.map(([location, count]) => (
          <div className="admin-panel admin-location-card" key={location}>
            <div className="admin-location-icon">⌖</div>

            <div>
              <h3>{location}</h3>
              <p>{count} properties listed</p>
            </div>
          </div>
        ))}

        {locations.length === 0 && (
          <div className="admin-panel">
            No locations available. Add a property first.
          </div>
        )}
      </div>
    </>
  )
}
