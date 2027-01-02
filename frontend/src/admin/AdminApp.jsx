import { Routes, Route, Navigate } from 'react-router-dom'

import AdminLayout from './AdminLayout'

import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import AdminProperties from './pages/AdminProperties'
import AdminPropertyApprovals from './pages/AdminPropertyApprovals'
import AdminCategories from './pages/AdminCategories'
import AdminLocations from './pages/AdminLocations'
import AdminUsers from './pages/AdminUsers'
import AdminAgents from './pages/AdminAgents'
import AdminPredictions from './pages/AdminPredictions'
import AdminRecommendations from './pages/AdminRecommendations'
import AdminReports from './pages/AdminReports'
import AdminSettings from './pages/AdminSettings'
import AdminPages from './pages/AdminPages'

import './admin.css'

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />

      <Route element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="properties" element={<AdminProperties />} />
        <Route path="property-approvals" element={<AdminPropertyApprovals />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="locations" element={<AdminLocations />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="agents" element={<AdminAgents />} />
        <Route path="predictions" element={<AdminPredictions />} />
        <Route path="recommendations" element={<AdminRecommendations />} />
        <Route path="reports" element={<AdminReports />} />

        {/* Public Website CMS */}
        <Route path="pages" element={<AdminPages />} />

        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}
