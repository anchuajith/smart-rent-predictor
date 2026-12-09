
export default function AdminHeader({ title = 'Dashboard' }) {
  return (
    <header className="admin-header">
      <div>
        <p className="admin-breadcrumb">HomeWorth / Admin</p>
        <h2>{title}</h2>
      </div>

      <div className="admin-header-profile">
        <div className="admin-profile-info">
          <strong>Administrator</strong>
          <span>admin@homeworth.com</span>
        </div>

        <div className="admin-avatar">A</div>
      </div>
    </header>
  )
}
