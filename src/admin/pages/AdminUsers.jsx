
import AdminPageHeader from '../components/AdminPageHeader'

const users = [
  { id: 1, name: 'Arun Kumar', email: 'arun@example.com', joined: '12 Nov 2026', status: 'Active' },
  { id: 2, name: 'Meera Nair', email: 'meera@example.com', joined: '18 Nov 2026', status: 'Active' },
  { id: 3, name: 'Rahul Das', email: 'rahul@example.com', joined: '22 Nov 2026', status: 'Active' },
  { id: 4, name: 'Anjali P', email: 'anjali@example.com', joined: '02 Dec 2026', status: 'Active' },
]

export default function AdminUsers() {
  return (
    <>
      <AdminPageHeader
        title="Manage Users"
        description="View registered users on the HomeWorth platform."
      />

      <div className="admin-panel">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Joined Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.joined}</td>
                  <td><span className="admin-status active">{user.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="admin-demo-note">Sample data only. Real user management requires authentication and a backend.</p>
      </div>
    </>
  )
}
