
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import API_BASE_URL from '../../config/api'
import '../../components/auth.css'

export default function CustomerLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/auth/user/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to sign in.')
      }

      const user = result.data?.user
      const token = result.data?.token

      if (!user || !token || user.role !== 'user' || !user.isActive) {
        throw new Error('Invalid customer login response.')
      }

      localStorage.setItem('homeworth_user_token', token)
      localStorage.setItem('homeworth_user_user', JSON.stringify(user))

      navigate('/customer/dashboard', { replace: true })
    } catch (err) {
      localStorage.removeItem('homeworth_user_token')
      localStorage.removeItem('homeworth_user_user')
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="customer-auth-page hw-auth-page">
      <section className="customer-auth-card hw-auth-card">
        <Link to="/" className="hw-auth-brand">
          <span className="hw-auth-mark">H</span>
        </Link>

        <p className="customer-auth-eyebrow">WELCOME BACK</p>

        <h1>Customer Login</h1>

        <p className="customer-auth-description">
          Sign in to manage your HomeWorth account.
        </p>

        <form onSubmit={handleSubmit} className="customer-auth-form">
          <label>
            Email Address
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Password

            <div className="auth-password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="customer-form-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="customer-auth-switch">
          Don't have an account? <Link to="/customer/register">Create an account</Link>
        </p>

        <Link to="/" className="customer-auth-back">
          Back to HomeWorth
        </Link>
      </section>
    </main>
  )
}
