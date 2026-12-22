import { useNavigate } from 'react-router-dom';

export default function AdminHeader({
  title = 'Dashboard',
  user,
}) {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem('homeworth_admin_token');
    localStorage.removeItem('homeworth_admin_user');

    navigate('/admin/login', { replace: true });
  }

  const adminName = user?.name || 'Administrator';
  const adminEmail = user?.email || '';

  const avatarLetter = adminName.charAt(0).toUpperCase();

  return (
    <header className="admin-header">
      <div>
        <p className="admin-breadcrumb">HomeWorth / Admin</p>
        <h2>{title}</h2>
      </div>

      <div className="admin-header-profile">
        <div className="admin-profile-info">
          <strong>{adminName}</strong>
          <span>{adminEmail}</span>
        </div>

        <div className="admin-avatar">
          {avatarLetter}
        </div>

        <button
          type="button"
          className="admin-logout-btn"
          onClick={handleLogout}
          title="Sign out"
        >
          Logout
        </button>
      </div>
    </header>
  );
}