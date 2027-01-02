import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config/api';
import './account.css';

const roleSettings = {
  user: {
    label: 'CUSTOMER WORKSPACE',
    title: 'Customer',
    token: 'homeworth_user_token',
    user: 'homeworth_user_user',
    login: '/customer/login',
    links: [
      ['Dashboard', '/customer/dashboard', '▦'],
      ['My Profile', '/customer/profile', '♙'],
      ['My Enquiries', '/customer/enquiries', '✉'],
      ['Browse Properties', '/properties', '⌂'],
      ['Favourites', '/favourites', '♡'],
      ['Saved Searches', '/customer/saved-searches', '⌕'],
      ['Property Alerts', '/customer/notifications', '♢'],
      ['Predict Rent', '/predict', '₹'],
    ],
  },

  agent: {
    label: 'AGENT WORKSPACE',
    title: 'Agent',
    token: 'homeworth_agent_token',
    user: 'homeworth_agent_user',
    login: '/agent/login',
    links: [
      ['Dashboard', '/agent/dashboard', '▦'],
      ['My Properties', '/agent/properties', '⌂'],
      ['Customer Enquiries', '/agent/enquiries', '✉'],
      ['Add Property', '/agent/properties/new', '＋'],
      ['My Profile', '/agent/profile', '♙'],
    ],
  },

  admin: {
    label: 'ADMINISTRATION',
    title: 'Administrator',
    token: 'homeworth_admin_token',
    user: 'homeworth_admin_user',
    login: '/admin/login',
    links: [
      ['Dashboard', '/admin', '▦'],
      ['Properties', '/admin/properties', '⌂'],
      ['Property Approvals', '/admin/property-approvals', '✓'],
      ['Categories', '/admin/categories', '▤'],
      ['Locations', '/admin/locations', '⌖'],
      ['Users', '/admin/users', '♙'],
      ['Agents', '/admin/agents', '♧'],
      ['Rent Predictions', '/admin/predictions', '⌁'],
      ['Recommendations', '/admin/recommendations', '✧'],
      ['Reports', '/admin/reports', '▥'],
      ['Public Pages', '/admin/pages', '▧'],
      ['Settings', '/admin/settings', '⚙'],
    ],
  },
};

export default function AccountLayout({ role }) {
  const config = roleSettings[role];
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = useMemo(() => {
    const match = config.links.find(([, path]) => path === location.pathname);

    if (match) return match[0];

    if (location.pathname.includes('/properties/')) {
      return 'Property Management';
    }

    if (location.pathname.startsWith('/admin/pages')) {
      return 'Public Pages';
    }

    return config.title;
  }, [config, location.pathname]);

  useEffect(() => {
    let active = true;

    async function verify() {
      const token = localStorage.getItem(config.token);

      if (!token) {
        navigate(config.login, { replace: true });
        if (active) setChecking(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();
        const current = result.data?.user;

        if (
          !response.ok ||
          !result.success ||
          !current ||
          current.role !== role ||
          !current.isActive ||
          (role === 'agent' && current.approvalStatus !== 'approved')
        ) {
          throw new Error('Session is invalid.');
        }

        if (active) {
          setUser(current);
          localStorage.setItem(config.user, JSON.stringify(current));
        }
      } catch {
        localStorage.removeItem(config.token);
        localStorage.removeItem(config.user);

        if (active) {
          navigate(config.login, { replace: true });
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    verify();

    return () => {
      active = false;
    };
  }, [config, navigate, role]);

  function logout() {
    localStorage.removeItem(config.token);
    localStorage.removeItem(config.user);
    navigate(config.login, { replace: true });
  }

  if (checking) {
    return (
      <div className="account-loading">
        Verifying your HomeWorth account...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="account-layout">
      <aside className={`account-sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="account-brand">
          <span>H</span>
          <div>
            <strong>HomeWorth</strong>
            <small>{config.label}</small>
          </div>
        </div>

        <div className="account-menu-caption">WORKSPACE</div>

        <nav className="account-nav">
          {config.links.map(([label, path, icon]) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/admin' || path.endsWith('/dashboard')}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `account-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="account-nav-icon">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="account-sidebar-bottom">
          <button type="button" onClick={() => navigate('/')}>
            ↗ <span>View Website</span>
          </button>

          <button type="button" onClick={logout}>
            ⇥ <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="account-mobile-backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <section className="account-main">
        <header className="account-topbar">
          <button
            type="button"
            className="account-menu-toggle"
            onClick={() => setMobileOpen(value => !value)}
            aria-label="Toggle menu"
          >
            ☰
          </button>

          <div className="account-page-heading">
            <small>HOMEWORTH / {config.title.toUpperCase()}</small>
            <h1>{pageTitle}</h1>
          </div>

          <div className="account-user-summary">
            <span className="account-avatar">
              {(user.name || config.title).charAt(0).toUpperCase()}
            </span>

            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>

            <button type="button" onClick={logout}>
              Logout
            </button>
          </div>
        </header>

        <main className="account-page-content">
          <Outlet />
        </main>
      </section>
    </div>
  );
}
