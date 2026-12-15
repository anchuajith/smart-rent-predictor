
import AdminPageHeader from '../components/AdminPageHeader'

const predictions = [
  { id: 1, user: 'Arun Kumar', location: 'Kakkanad', type: 'Apartment', rent: 18500, date: '05 Dec 2026' },
  { id: 2, user: 'Meera Nair', location: 'Edappally', type: 'Villa', rent: 27000, date: '04 Dec 2026' },
  { id: 3, user: 'Rahul Das', location: 'Vyttila', type: 'Apartment', rent: 12500, date: '03 Dec 2026' },
]

export default function AdminPredictions() {
  return (
    <>
      <AdminPageHeader
        title="Rent Predictions"
        description="Review sample rent prediction activity."
      />

      <div className="admin-panel">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Location</th>
                <th>Property Type</th>
                <th>Estimated Rent</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {predictions.map(item => (
                <tr key={item.id}>
                  <td>{item.user}</td>
                  <td>{item.location}</td>
                  <td>{item.type}</td>
                  <td>₹{item.rent.toLocaleString('en-IN')}</td>
                  <td>{item.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="admin-demo-note">Sample activity only. Actual prediction records will come from your prediction API or database.</p>
      </div>
    </>
  )
}
