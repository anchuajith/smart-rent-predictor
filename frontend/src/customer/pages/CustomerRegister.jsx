import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from '../../config/api';
import '../../components/auth.css';

export default function CustomerRegister() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function updateField(event) {
        setForm(current => ({
            ...current,
            [event.target.name]: event.target.value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (form.password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name.trim(),
                    email: form.email.trim(),
                    password: form.password
                })
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Registration failed.');
            }

            const user = result.data?.user;
            const token = result.data?.token;

            if (!user || !token || user.role !== 'user') {
                throw new Error('Registration completed, but the login response was invalid. Please sign in.');
            }

            localStorage.setItem('homeworth_user_token', token);
            localStorage.setItem('homeworth_user_user', JSON.stringify(user));
            navigate('/customer/dashboard', { replace: true });
        } catch (err) {
            setError(err.message || 'Unable to create your account.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="customer-auth-page hw-auth-page">
            <section className="customer-auth-card hw-auth-card">
                <Link to="/" className="hw-auth-brand">
                    <span className="hw-auth-mark">H</span>
                </Link>
                <p className="customer-auth-eyebrow">JOIN HOMEWORTH</p>
                <h1>Create Account</h1>
                <p className="customer-auth-description">
                    Register to explore properties and manage your saved choices.
                </p>

                <form onSubmit={handleSubmit} className="customer-auth-form">
                    <label>
                        Full Name
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={updateField}
                            placeholder="Enter your full name"
                            minLength={2}
                            maxLength={100}
                            autoComplete="name"
                            required
                        />
                    </label>
                    <label>
                        Email Address
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={updateField}
                            placeholder="Enter your email"
                            autoComplete="email"
                            required
                        />
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={updateField}
                            placeholder="Minimum 8 characters"
                            minLength={8}
                            maxLength={128}
                            autoComplete="new-password"
                            required
                        />
                    </label>
                    <label>
                        Confirm Password
                        <input
                            type="password"
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={updateField}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            required
                        />
                    </label>

                    {error && <div className="customer-form-error">{error}</div>}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p className="customer-auth-switch">
                    Already have an account? <Link to="/customer/login">Sign in</Link>
                </p>
                <Link to="/" className="customer-auth-back">Back to HomeWorth</Link>
            </section>
        </main>
    );
}
