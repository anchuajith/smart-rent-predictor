
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

export default function AgentProfile() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [profileMessage, setProfileMessage] = useState('');
    const [profileError, setProfileError] = useState('');
    const [passwordMessage, setPasswordMessage] = useState('');
    const [passwordError, setPasswordError] = useState('');

    useEffect(() => {
        let cancelled = false;

        async function loadProfile() {
            const token = localStorage.getItem('homeworth_agent_token');

            if (!token) {
                navigate('/agent/login', { replace: true });
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const result = await response.json();
                const currentUser = result.data?.user;

                if (
                    !response.ok ||
                    !result.success ||
                    !currentUser ||
                    currentUser.role !== 'agent' ||
                    currentUser.approvalStatus !== 'approved' ||
                    !currentUser.isActive
                ) {
                    throw new Error('Your agent session is no longer valid.');
                }

                if (!cancelled) {
                    setUser(currentUser);
                    setName(currentUser.name || '');
                    setEmail(currentUser.email || '');

                    localStorage.setItem(
                        'homeworth_agent_user',
                        JSON.stringify(currentUser)
                    );
                }
            } catch {
                localStorage.removeItem('homeworth_agent_token');
                localStorage.removeItem('homeworth_agent_user');

                if (!cancelled) {
                    navigate('/agent/login', { replace: true });
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, [navigate]);

    function getToken() {
        return localStorage.getItem('homeworth_agent_token');
    }

    async function handleProfileSubmit(event) {
        event.preventDefault();

        setProfileMessage('');
        setProfileError('');
        setSavingProfile(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/auth/agent/profile`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${getToken()}`
                    },
                    body: JSON.stringify({
                        name,
                        email
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Unable to update your profile.'
                );
            }

            const updatedUser = result.data?.user;

            if (updatedUser) {
                setUser(updatedUser);
                setName(updatedUser.name);
                setEmail(updatedUser.email);

                localStorage.setItem(
                    'homeworth_agent_user',
                    JSON.stringify(updatedUser)
                );
            }

            setProfileMessage(
                result.message || 'Profile updated successfully.'
            );
        } catch (error) {
            setProfileError(error.message || 'Profile update failed.');
        } finally {
            setSavingProfile(false);
        }
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();

        setPasswordMessage('');
        setPasswordError('');

        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match.');
            return;
        }

        setSavingPassword(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/auth/agent/password`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${getToken()}`
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword,
                        confirmPassword
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Unable to change your password.'
                );
            }

            setPasswordMessage(
                result.message || 'Password changed successfully.'
            );

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            // Require a fresh login after changing the password.
            localStorage.removeItem('homeworth_agent_token');
            localStorage.removeItem('homeworth_agent_user');

            window.setTimeout(() => {
                navigate('/agent/login', { replace: true });
            }, 1800);
        } catch (error) {
            setPasswordError(error.message || 'Password change failed.');
        } finally {
            setSavingPassword(false);
        }
    }

    function logout() {
        localStorage.removeItem('homeworth_agent_token');
        localStorage.removeItem('homeworth_agent_user');
        navigate('/agent/login', { replace: true });
    }

    if (loading) {
        return (
            <div className="agent-dashboard-loading">
                Loading your profile...
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="agent-dashboard-page">
            <header className="agent-dashboard-header">
                <Link to="/agent/dashboard" className="agent-dashboard-brand">
                    <div className="agent-auth-logo">H</div>
                    <div>
                        <h2>HomeWorth</h2>
                        <p>AGENT PORTAL</p>
                    </div>
                </Link>

                <div className="agent-header-actions">
                    <Link
                        to="/agent/dashboard"
                        className="agent-header-link"
                    >
                        Dashboard
                    </Link>

                    <button
                        type="button"
                        className="agent-logout-btn"
                        onClick={logout}
                    >
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="agent-dashboard-content">
                <div className="agent-dashboard-welcome">
                    <span className="agent-dashboard-eyebrow">
                        ACCOUNT SETTINGS
                    </span>
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal account details and security.
                    </p>
                </div>

                <section className="agent-profile-card">
                    <div className="agent-profile-card-heading">
                        <div>
                            <span className="agent-card-eyebrow">
                                PERSONAL INFORMATION
                            </span>
                            <h2>Profile Details</h2>
                            <p>Update the information associated with your account.</p>
                        </div>

                        <span className="agent-status-pill">Approved</span>
                    </div>

                    <form onSubmit={handleProfileSubmit}>
                        <div className="agent-profile-form-grid">
                            <div className="agent-form-group">
                                <label htmlFor="agent-profile-name">
                                    Full Name
                                </label>
                                <input
                                    id="agent-profile-name"
                                    type="text"
                                    value={name}
                                    onChange={event => setName(event.target.value)}
                                    minLength={2}
                                    maxLength={100}
                                    autoComplete="name"
                                    required
                                />
                            </div>

                            <div className="agent-form-group">
                                <label htmlFor="agent-profile-email">
                                    Email Address
                                </label>
                                <input
                                    id="agent-profile-email"
                                    type="email"
                                    value={email}
                                    onChange={event => setEmail(event.target.value)}
                                    maxLength={150}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        {profileError && (
                            <div className="agent-error" role="alert">
                                {profileError}
                            </div>
                        )}

                        {profileMessage && (
                            <div className="agent-form-success" role="status">
                                {profileMessage}
                            </div>
                        )}

                        <div className="agent-profile-actions">
                            <button
                                type="submit"
                                className="agent-primary-btn agent-save-btn"
                                disabled={savingProfile}
                            >
                                {savingProfile ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </section>

                <section
                    className="agent-profile-card agent-password-card"
                    id="change-password"
                >
                    <div className="agent-profile-card-heading">
                        <div>
                            <span className="agent-card-eyebrow">
                                ACCOUNT SECURITY
                            </span>
                            <h2>Change Password</h2>
                            <p>
                                Enter your current password before choosing a
                                new one.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handlePasswordSubmit}>
                        <div className="agent-profile-form-grid agent-password-grid">
                            <div className="agent-form-group agent-form-full">
                                <label htmlFor="agent-current-password">
                                    Current Password
                                </label>
                                <input
                                    id="agent-current-password"
                                    type="password"
                                    value={currentPassword}
                                    onChange={event => setCurrentPassword(event.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                            </div>

                            <div className="agent-form-group">
                                <label htmlFor="agent-new-password">
                                    New Password
                                </label>
                                <input
                                    id="agent-new-password"
                                    type="password"
                                    value={newPassword}
                                    onChange={event => setNewPassword(event.target.value)}
                                    minLength={8}
                                    maxLength={128}
                                    autoComplete="new-password"
                                    required
                                />
                                <small>Use at least 8 characters.</small>
                            </div>

                            <div className="agent-form-group">
                                <label htmlFor="agent-confirm-password">
                                    Confirm New Password
                                </label>
                                <input
                                    id="agent-confirm-password"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={event => setConfirmPassword(event.target.value)}
                                    minLength={8}
                                    maxLength={128}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                        </div>

                        {passwordError && (
                            <div className="agent-error" role="alert">
                                {passwordError}
                            </div>
                        )}

                        {passwordMessage && (
                            <div className="agent-form-success" role="status">
                                {passwordMessage}
                                {' '}Redirecting to login...
                            </div>
                        )}

                        <div className="agent-profile-actions">
                            <button
                                type="submit"
                                className="agent-primary-btn agent-save-btn"
                                disabled={savingPassword}
                            >
                                {savingPassword
                                    ? 'Updating...'
                                    : 'Update Password'}
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}
