import {
  Outlet,
  useLocation,
  Navigate,
} from 'react-router-dom';

import { useEffect, useState } from 'react';

import AdminSidebar from './components/AdminSidebar';
import AdminHeader from './components/AdminHeader';

import API_BASE_URL from '../config/api';

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/properties': 'Manage Properties',
  '/admin/property-approvals': 'Property Submissions',
  '/admin/categories': 'Property Categories',
  '/admin/locations': 'Locations',
  '/admin/users': 'Manage Users',
  '/admin/predictions': 'Rent Predictions',
  '/admin/recommendations': 'Recommendation Analytics',
  '/admin/reports': 'Reports',
  '/admin/settings': 'Settings',
};

export default function AdminLayout() {
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function verifyAdmin() {
      const token = localStorage.getItem('homeworth_admin_token');

      if (!token) {
        if (isMounted) {
          setCheckingAuth(false);
        }
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/auth/me`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error('Authentication failed.');
        }

        const authenticatedUser = result.data?.user;

        if (!authenticatedUser || authenticatedUser.role !== 'admin') {
          throw new Error('Administrator access required.');
        }

        if (isMounted) {
          setUser(authenticatedUser);

          localStorage.setItem(
            'homeworth_admin_user',
            JSON.stringify(authenticatedUser)
          );
        }

      } catch (error) {
        localStorage.removeItem('homeworth_admin_token');
        localStorage.removeItem('homeworth_admin_user');

        if (isMounted) {
          setUser(null);
        }

      } finally {
        if (isMounted) {
          setCheckingAuth(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, []);

  if (checkingAuth) {
    return (
      <div className="admin-auth-loading">
        <p>Verifying administrator access...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const title = pageTitles[location.pathname] || 'Admin';

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminHeader
          title={title}
          user={user}
        />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}