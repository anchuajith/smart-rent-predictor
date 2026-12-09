
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import AdminPageHeader from '../components/AdminPageHeader'
import StatCard from '../components/StatCard'
import { getProperties } from '../utils/propertyStorage'

export default function AdminDashboard() {
  const properties = useMemo(() => getProperties(), [])

  const activeProperties = properties.filter(p => p.active !== false).length

  const averageRent = properties.length
    ? Math.round(
        properties.reduce((total, p) => total + Number(p.price || 0), 0) /
        properties.length
      )
    : 0

  return (
    <>
      <AdminPageHeader
        title="Dashboard Overview"
        description="Welcome to your HomeWorth administration dashboard."
      />

      <div className="admin-stats-grid">
        <StatCard
          title="Total Properties"
          value={properties.length}
          description={`${activeProperties} active properties`}
          icon="⌂"
        />

        <StatCard
          title="Registered Users"
          value="128"
          description="Demo statistics"
          icon="♙"
        />

        <StatCard
          title="Rent Predictions"
          value="346"
          description="Demo statistics"
          icon="⌁"
        />

        <StatCard
          title="Saved Favorites"
          value="214"
          description="Demo statistics"
          icon="♡"
        />
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Recent Properties</h3>
              <p>Latest property listings</p>
            </div>

            <Link to="/admin/properties">View All</Link>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Location</th>
                  <th>Monthly Rent</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {properties.slice(-5).reverse().map(property => (
                  <tr key={property.id}>
                    <td>{property.title}</td>
                    <td>{property.location}</td>
                    <td>₹{Number(property.price).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`admin-status ${property.active === false ? 'inactive' : 'active'}`}>
                        {property.active === false ? 'Inactive' : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}

                {properties.length === 0 && (
                  <tr>
                    <td colSpan="4" className="admin-empty">
                      No properties added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-panel admin-quick-actions">
          <h3>Quick Actions</h3>
          <p>Manage your platform</p>

          <Link to="/admin/properties" className="admin-primary-btn">
            + Add New Property
          </Link>

          <Link to="/admin/users" className="admin-secondary-btn">
            View Users
          </Link>

          <Link to="/admin/reports" className="admin-secondary-btn">
            View Reports
          </Link>

          <div className="admin-info-note">
            Average property rent
            <strong>₹{averageRent.toLocaleString('en-IN')}</strong>
          </div>
        </section>
      </div>
    </>
  )
}
