
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import API_BASE_URL from '../../config/api'
import '../../components/auth.css'

export default function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/admin/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Invalid email or password.')
      }

      const { user, token } = result.data || {}

      if (!token || !user || user.role !== 'admin') {
        throw new Error('Invalid administrator authentication response.')
      }

      localStorage.setItem('homeworth_admin_token', token)
      localStorage.setItem('homeworth_admin_user', JSON.stringify(user))

      navigate('/admin', { replace: true })

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the server. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page hw-auth-page">
      <div className="admin-login-card hw-auth-card">
        <div className="hw-auth-brand">
          <span className="hw-auth-mark">H</span>
        </div>

        <h1>Welcome Back</h1>

        <p className="admin-login-subtitle">
          Sign in to your HomeWorth administration panel.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label>Email Address</label>

            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              required
              disabled={loading}
            />
          </div>

          <div className="admin-form-group">
            <label>Password</label>

            <div className="auth-password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-primary-btn admin-login-btn"
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          className="admin-back-link"
          onClick={() => navigate('/')}
          disabled={loading}
        >
          ← Back to HomeWorth
        </button>
      </div>
    </div>
  )
}
