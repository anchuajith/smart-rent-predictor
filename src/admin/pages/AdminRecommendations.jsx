
import AdminPageHeader from '../components/AdminPageHeader'

const recommendations = [
  { id: 1, title: 'Premium Family Villa', location: 'Edappally', views: 128, score: 98 },
  { id: 2, title: 'Modern Luxury Apartment', location: 'Kakkanad', views: 114, score: 95 },
  { id: 3, title: 'Spacious Family Home', location: 'Thrippunithura', views: 92, score: 93 },
]

export default function AdminRecommendations() {
  return (
    <>
      <AdminPageHeader
        title="Recommendation Analytics"
        description="Review sample property recommendation performance."
      />

      <div className="admin-panel">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Location</th>
                <th>Views</th>
                <th>Recommendation Score</th>
              </tr>
            </thead>

            <tbody>
              {recommendations.map(item => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.location}</td>
                  <td>{item.views}</td>
                  <td>
                    <span className="admin-score">{item.score}/100</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="admin-demo-note">Illustrative analytics only. Real recommendation analytics require tracked user activity.</p>
      </div>
    </>
  )
}
