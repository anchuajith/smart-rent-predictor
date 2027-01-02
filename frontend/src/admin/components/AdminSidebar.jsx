import { NavLink, useNavigate } from 'react-router-dom'

const menuItems = [
  { label: 'Dashboard', path: '/admin', icon: '▦', end: true },
  { label: 'Properties', path: '/admin/properties', icon: '⌂' },
  { label: 'Property Approvals', path: '/admin/property-approvals', icon: '✓' },
  { label: 'Categories', path: '/admin/categories', icon: '▤' },
  { label: 'Locations', path: '/admin/locations', icon: '⌖' },
  { label: 'Users', path: '/admin/users', icon: '♙' },
  { label: 'Agents', path: '/admin/agents', icon: '♧' },
  { label: 'Rent Predictions', path: '/admin/predictions', icon: '⌁' },
  { label: 'Recommendations', path: '/admin/recommendations', icon: '✧' },
  { label: 'Reports', path: '/admin/reports', icon: '▥' },
  { label: 'Public Pages', path: '/admin/pages', icon: '▧' },
  { label: 'Settings', path: '/admin/settings', icon: '⚙' },
]

export default function AdminSidebar() {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('homeworth_admin_token')
    localStorage.removeItem('homeworth_admin_user')
    localStorage.removeItem('homeworth_admin_logged_in')

    navigate('/admin/login', { replace: true })
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand-logo">H</div>
        <div>
          <h2>HomeWorth</h2>
          <p>ADMINISTRATION</p>
        </div>
      </div>

      <div className="admin-menu-label">MAIN MENU</div>

      <nav className="admin-nav">
        {menuItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="admin-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <button onClick={() => navigate('/')} className="admin-bottom-link">
          <span>↗</span> View Website
        </button>

        <button onClick={logout} className="admin-bottom-link logout">
          <span>⇥</span> Sign Out
        </button>
      </div>
    </aside>
  )
}
