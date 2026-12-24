
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

export default function AgentDashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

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
                            Your account is approved and active. Property
                            management tools will be available here as the
                            property module is introduced.
                        </p>
                        <span className="agent-workspace-label">
                            Account ready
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
