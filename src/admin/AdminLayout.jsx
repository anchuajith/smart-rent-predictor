
import { Outlet, useLocation, Navigate } from 'react-router-dom'
import AdminSidebar from './components/AdminSidebar'
import AdminHeader from './components/AdminHeader'

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/properties': 'Manage Properties',
  '/admin/categories': 'Property Categories',
  '/admin/locations': 'Locations',
  '/admin/users': 'Manage Users',
  '/admin/predictions': 'Rent Predictions',
  '/admin/recommendations': 'Recommendation Analytics',
  '/admin/reports': 'Reports',
  '/admin/settings': 'Settings',
}

export default function AdminLayout() {
  const location = useLocation()
  const loggedIn = localStorage.getItem('homeworth_admin_logged_in') === 'true'

  if (!loggedIn) {
    return <Navigate to="/admin/login" replace />
  }

  const title = pageTitles[location.pathname] || 'Admin'

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminHeader title={title} />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
