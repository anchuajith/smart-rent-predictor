
import { useMemo } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import { getProperties } from '../utils/propertyStorage'

export default function AdminReports() {
  const properties = useMemo(() => getProperties(), [])

  const active = properties.filter(p => p.active !== false).length
  const inactive = properties.length - active

  const averageRent = properties.length
    ? Math.round(
        properties.reduce((sum, p) => sum + Number(p.price || 0), 0) /
        properties.length
      )
    : 0

  const reports = [
    ['Total Properties', 'All property listings', properties.length],
    ['Active Properties', 'Currently active listings', active],
    ['Inactive Properties', 'Deactivated listings', inactive],
    ['Average Monthly Rent', 'Average rent across all listings', `₹${averageRent.toLocaleString('en-IN')}`],
  ]

  return (
    <>
      <AdminPageHeader
        title="Reports"
        description="A summary of your current property listings."
      />

      <div className="admin-panel">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Description</th>
                <th>Value</th>
              </tr>
            </thead>

            <tbody>
              {reports.map(([title, description, value]) => (
                <tr key={title}>
                  <td>{title}</td>
                  <td>{description}</td>
                  <td><strong>{value}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
