
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

export default function AgentDashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [propertyCounts, setPropertyCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

    useEffect(() => {
        let cancelled = false;

        async function verifyAgent() {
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
                    localStorage.setItem(
                        'homeworth_agent_user',
                        JSON.stringify(currentUser)
                    );

                    try {
                        const propertyResponse = await fetch(`${API_BASE_URL}/properties/agent/mine`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        const propertyResult = await propertyResponse.json();
                        if (propertyResponse.ok && propertyResult.success && !cancelled) {
                            const listings = propertyResult.data?.properties || [];
                            setPropertyCounts({
                                total: listings.length,
                                pending: listings.filter(item => item.status === 'pending').length,
                                approved: listings.filter(item => item.status === 'approved').length,
                                rejected: listings.filter(item => item.status === 'rejected').length
                            });
                        }
                    } catch (propertyError) {
                        console.error('Unable to load agent property summary:', propertyError);
                    }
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

        verifyAgent();

        return () => {
            cancelled = true;
        };
    }, [navigate]);

    function logout() {
        localStorage.removeItem('homeworth_agent_token');
        localStorage.removeItem('homeworth_agent_user');
        navigate('/agent/login', { replace: true });
    }

    if (loading) {
        return (
            <div className="agent-dashboard-loading">
                Verifying your agent account...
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
                    <Link to="/agent/properties" className="agent-header-link">My Properties</Link>
                    <Link
                        to="/agent/profile"
                        className="agent-header-link"
                    >
                        My Profile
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
                        AGENT PORTAL
                    </span>

                    <h1>Welcome, {user.name}</h1>

                    <p>
                        Manage your HomeWorth agent account from your
                        dashboard.
                    </p>
                </div>

                <section className="agent-property-summary agent-dashboard-property-summary">
                    <div className="agent-property-summary-card"><span>Total Listings</span><strong>{propertyCounts.total}</strong></div>
                    <div className="agent-property-summary-card"><span>Pending Review</span><strong>{propertyCounts.pending}</strong></div>
                    <div className="agent-property-summary-card"><span>Approved</span><strong>{propertyCounts.approved}</strong></div>
                    <div className="agent-property-summary-card"><span>Rejected</span><strong>{propertyCounts.rejected}</strong></div>
                </section>

                <section className="agent-dashboard-overview">
                    <div className="agent-dashboard-card">
                        <div className="agent-section-heading">
                            <div>
                                <span className="agent-card-eyebrow">
                                    YOUR ACCOUNT
                                </span>
                                <h2>Account Information</h2>
                            </div>

                            <span className="agent-status-pill">
                                Active
                            </span>
                        </div>

                        <div className="agent-account-row">
                            <span>Name</span>
                            <strong>{user.name}</strong>
                        </div>

                        <div className="agent-account-row">
                            <span>Email</span>
                            <strong>{user.email}</strong>
                        </div>

                        <div className="agent-account-row">
                            <span>Account Role</span>
                            <strong>Agent</strong>
                        </div>

                        <div className="agent-account-row">
                            <span>Approval Status</span>
                            <strong className="agent-approved-label">
                                Approved
                            </strong>
                        </div>
                    </div>

                    <div className="agent-dashboard-side-card">
                        <div className="agent-dashboard-icon">⌂</div>
                        <h2>Your Agent Workspace</h2>
                        <p>
                            Add rental listings, update property details and track admin approval from your agent workspace.
                        </p>
                        <span className="agent-workspace-label">
                            <Link to="/agent/properties" className="agent-workspace-link">Manage properties →</Link>
                        </span>
                    </div>
                </section>

                <section className="agent-quick-actions">
                    <div className="agent-quick-actions-heading">
                        <div>
                            <span className="agent-card-eyebrow">
                                ACCOUNT SETTINGS
                            </span>
                            <h2>Quick Actions</h2>
                        </div>
                    </div>

                    <div className="agent-action-grid">
                        <Link to="/agent/properties" className="agent-action-card">
                            <span className="agent-action-icon">⌂</span>
                            <div><h3>My Properties</h3><p>Add listings and monitor approval status.</p></div>
                            <span className="agent-action-arrow">→</span>
                        </Link>
                        <Link to="/agent/properties/new" className="agent-action-card">
                            <span className="agent-action-icon">＋</span>
                            <div><h3>Add Property</h3><p>Submit a new rental property for review.</p></div>
                            <span className="agent-action-arrow">→</span>
                        </Link>
                        <Link
                            to="/agent/profile"
                            className="agent-action-card"
                        >
                            <span className="agent-action-icon">♙</span>
                            <div>
                                <h3>Edit Profile</h3>
                                <p>Update your name and email address.</p>
                            </div>
                            <span className="agent-action-arrow">→</span>
                        </Link>

                        <Link
                            to="/agent/profile#change-password"
                            className="agent-action-card"
                        >
                            <span className="agent-action-icon">⌑</span>
                            <div>
                                <h3>Change Password</h3>
                                <p>Keep your account secure.</p>
                            </div>
                            <span className="agent-action-arrow">→</span>
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
}
