import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

export default function CustomerProfile() {
    const navigate = useNavigate();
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
            const token = localStorage.getItem('homeworth_user_token');
            if (!token) {
                navigate('/customer/login', { replace: true });
                return;
            }
            try {
                const response = await fetch(`${API_BASE_URL}/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const result = await response.json();
                const currentUser = result.data?.user;
                if (!response.ok || !result.success || !currentUser || currentUser.role !== 'user') {
                    throw new Error('Your customer session is no longer valid.');
                }
                if (!cancelled) {
                    setName(currentUser.name || '');
                    setEmail(currentUser.email || '');
                    localStorage.setItem('homeworth_user_user', JSON.stringify(currentUser));
                }
            } catch {
                localStorage.removeItem('homeworth_user_token');
                localStorage.removeItem('homeworth_user_user');
                if (!cancelled) navigate('/customer/login', { replace: true });
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        loadProfile();
        return () => { cancelled = true; };
    }, [navigate]);

    const token = () => localStorage.getItem('homeworth_user_token');

    async function saveProfile(event) {
        event.preventDefault();
        setProfileMessage('');
        setProfileError('');
        setSavingProfile(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/user/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token()}`
                },
                body: JSON.stringify({ name, email })
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'Unable to update profile.');
            const updatedUser = result.data?.user;
            if (updatedUser) {
                setName(updatedUser.name);
                setEmail(updatedUser.email);
                localStorage.setItem('homeworth_user_user', JSON.stringify(updatedUser));
            }
            setProfileMessage(result.message || 'Profile updated successfully.');
        } catch (error) {
            setProfileError(error.message || 'Profile update failed.');
        } finally {
            setSavingProfile(false);
        }
    }

    async function savePassword(event) {
        event.preventDefault();
        setPasswordMessage('');
        setPasswordError('');
        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match.');
            return;
        }
        setSavingPassword(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/user/password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token()}`
                },
                body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'Unable to change password.');
            setPasswordMessage(result.message || 'Password changed successfully. Please sign in again.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            localStorage.removeItem('homeworth_user_token');
            localStorage.removeItem('homeworth_user_user');
            window.setTimeout(() => navigate('/customer/login', { replace: true }), 1600);
        } catch (error) {
            setPasswordError(error.message || 'Password change failed.');
        } finally {
            setSavingPassword(false);
        }
    }

    if (loading) return <div className="customer-loading">Loading your profile...</div>;

    return (
        <div className="customer-portal">
            <header className="customer-portal-header">
                <Link to="/customer/dashboard" className="customer-portal-brand"><span>H</span><strong>HomeWorth</strong></Link>
                <div className="customer-portal-actions">
                    <Link to="/customer/dashboard">Dashboard</Link>
                    <button type="button" onClick={() => {
                        localStorage.removeItem('homeworth_user_token');
                        localStorage.removeItem('homeworth_user_user');
                        navigate('/customer/login', { replace: true });
                    }}>Sign Out</button>
                </div>
            </header>

            <main className="customer-portal-content">
                <div className="customer-welcome">
                    <span>ACCOUNT SETTINGS</span>
                    <h1>My Profile</h1>
                    <p>Update your personal details and account password.</p>
                </div>

                <section className="customer-account-card customer-profile-section">
                    <small>PERSONAL INFORMATION</small>
                    <h2>Profile Details</h2>
                    <form onSubmit={saveProfile} className="customer-profile-form">
                        <label>Full Name<input value={name} onChange={event => setName(event.target.value)} minLength={2} maxLength={100} required /></label>
                        <label>Email Address<input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
                        {profileError && <div className="customer-form-error">{profileError}</div>}
                        {profileMessage && <div className="customer-form-success">{profileMessage}</div>}
                        <button type="submit" disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save Changes'}</button>
                    </form>
                </section>

                <section className="customer-account-card customer-profile-section">
                    <small>ACCOUNT SECURITY</small>
                    <h2>Change Password</h2>
                    <form onSubmit={savePassword} className="customer-profile-form">
                        <label>Current Password<input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" required /></label>
                        <label>New Password<input type="password" value={newPassword} onChange={event => setNewPassword(event.target.value)} minLength={8} maxLength={128} autoComplete="new-password" required /></label>
                        <label>Confirm New Password<input type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" required /></label>
                        {passwordError && <div className="customer-form-error">{passwordError}</div>}
                        {passwordMessage && <div className="customer-form-success">{passwordMessage}</div>}
                        <button type="submit" disabled={savingPassword}>{savingPassword ? 'Updating...' : 'Update Password'}</button>
                    </form>
                </section>
            </main>
        </div>
    );
}
