import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

export default function CustomerDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function loadAccount() {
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

                if (!response.ok || !result.success || !currentUser || currentUser.role !== 'user' || !currentUser.isActive) {
                    throw new Error('Your customer session is no longer valid.');
                }

                if (!cancelled) {
                    setUser(currentUser);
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

        loadAccount();
        return () => { cancelled = true; };
    }, [navigate]);

    function logout() {
        localStorage.removeItem('homeworth_user_token');
        localStorage.removeItem('homeworth_user_user');
        navigate('/customer/login', { replace: true });
    }

    if (loading) return <div className="customer-loading">Loading your account...</div>;
    if (!user) return null;

    return (
        <div className="customer-portal">
            <header className="customer-portal-header">
                <Link to="/" className="customer-portal-brand">
                    <span>H</span><strong>HomeWorth</strong>
                </Link>
                <div className="customer-portal-actions">
                    <Link to="/">Explore HomeWorth</Link>
                    <button type="button" onClick={logout}>Sign Out</button>
                </div>
            </header>

            <main className="customer-portal-content">
                <div className="customer-welcome">
                    <span>MY HOMEWORTH</span>
                    <h1>Welcome, {user.name}</h1>
                    <p>Manage your account and continue exploring properties.</p>
                </div>

                <section className="customer-account-card">
                    <div className="customer-account-heading">
                        <div>
                            <small>ACCOUNT OVERVIEW</small>
                            <h2>Your Account</h2>
                        </div>
                        <span className="customer-active-pill">Active</span>
                    </div>
                    <div className="customer-account-row">
                        <span>Full Name</span><strong>{user.name}</strong>
                    </div>
                    <div className="customer-account-row">
                        <span>Email Address</span><strong>{user.email}</strong>
                    </div>
                    <div className="customer-account-row">
                        <span>Account Type</span><strong>Customer</strong>
                    </div>
                    <Link to="/customer/profile" className="customer-outline-link">Manage Profile</Link>
                </section>

                <section className="customer-shortcuts">
                    <h2>Quick Access</h2>
                    <div className="customer-shortcut-grid">
                        <Link to="/properties" className="customer-shortcut">
                            <span>⌂</span><div><strong>Browse Properties</strong><small>Explore available rental properties.</small></div><b>→</b>
                        </Link>
                        <Link to="/favourites" className="customer-shortcut">
                            <span>♡</span><div><strong>My Favourites</strong><small>Return to properties you like.</small></div><b>→</b>
                        </Link>
                        <Link to="/saved-searches" className="customer-shortcut">
                            <span>⌕</span><div><strong>Saved Searches</strong><small>Revisit your property searches.</small></div><b>→</b>
                        </Link>
                        <Link to="/predict" className="customer-shortcut">
                            <span>₹</span><div><strong>Predict Rent</strong><small>Estimate rental value.</small></div><b>→</b>
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
}
