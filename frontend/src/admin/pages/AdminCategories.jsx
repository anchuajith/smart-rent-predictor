
import { useMemo } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import { getProperties } from '../utils/propertyStorage'

export default function AdminCategories() {
  const categories = useMemo(() => {
    const counts = {}

    getProperties().forEach(property => {
      counts[property.type] = (counts[property.type] || 0) + 1
    })

    return Object.entries(counts)
  }, [])

  return (
    <>
      <AdminPageHeader
        title="Property Categories"
        description="View property categories currently used in your listings."
      />

      <div className="admin-card-grid">
        {categories.map(([name, count]) => (
          <div className="admin-panel admin-category-card" key={name}>
            <div className="admin-category-icon">⌂</div>
            <h3>{name}</h3>
            <p>{count} properties</p>
          </div>
        ))}

        {categories.length === 0 && (
          <div className="admin-panel">No property categories available.</div>
        )}
      </div>
    </>
  )
}
