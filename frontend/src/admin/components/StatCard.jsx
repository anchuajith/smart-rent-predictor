
export default function StatCard({ title, value, description, icon }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-top">
        <span>{title}</span>
        <div className="admin-stat-icon">{icon}</div>
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
    </div>
  )
}
