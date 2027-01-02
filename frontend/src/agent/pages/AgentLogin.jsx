
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import API_BASE_URL from '../../config/api'
import '../../components/auth.css'

export default function AgentLogin() {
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
      const response = await fetch(`${API_BASE_URL}/auth/agent/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to log in.')
      }

      const data = result.data || {}
      const user = data.user
      const token = data.token

      if (!user || !token || user.role !== 'agent') {
        throw new Error('Invalid agent login response.')
      }

      if (user.approvalStatus !== 'approved' || !user.isActive) {
        throw new Error('Your account is not approved or is inactive.')
      }

      localStorage.setItem('homeworth_agent_token', token)
      localStorage.setItem('homeworth_agent_user', JSON.stringify(user))

      navigate('/agent/dashboard', { replace: true })
    } catch (err) {
      localStorage.removeItem('homeworth_agent_token')
      localStorage.removeItem('homeworth_agent_user')
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="agent-auth-page hw-auth-page">
      <div className="agent-auth-card hw-auth-card">
        <div className="hw-auth-brand">
          <span className="hw-auth-mark">H</span>
        </div>

        <h1>Agent Login</h1>

        <p className="agent-auth-description">
          Sign in to your HomeWorth agent account.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="agent-form-group">
            <label htmlFor="agent-login-email">Email Address</label>
            <input
              id="agent-login-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              required
            />
          </div>

          <div className="agent-form-group">
            <label htmlFor="agent-login-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="agent-login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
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
          </div>

          {error && <div className="agent-error">{error}</div>}

          <button
            type="submit"
            className="agent-primary-btn"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="agent-auth-switch">
          Don't have an account? <Link to="/agent/register">Register</Link>
        </p>

        <p className="agent-auth-footer">
          <Link to="/">Back to HomeWorth</Link>
        </p>
      </div>
    </div>
  )
}
