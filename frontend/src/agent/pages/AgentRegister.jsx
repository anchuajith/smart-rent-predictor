import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../../config/api'
import '../../components/auth.css'

export default function AgentRegister() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/auth/agent/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Registration failed.')
      }

      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Unable to register. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="agent-auth-page hw-auth-page">
        <div className="agent-auth-card agent-success-card hw-auth-card">
          <div className="hw-auth-brand"><span className="hw-auth-mark">H</span>
          </div>

          <div className="agent-success-icon">✓</div>

          <h1>Registration Submitted</h1>

          <p className="agent-auth-description">
            Your agent account has been created successfully.
          </p>

          <div className="agent-notice">
            <strong>Waiting for admin approval</strong>
            <p>
              Your account is currently pending approval. You will be able to
              log in after the administrator approves your registration.
            </p>
          </div>

          <button
            type="button"
            className="agent-primary-btn"
            onClick={() => navigate('/agent/login')}
          >
            Go to Agent Login
          </button>

          <p className="agent-auth-footer">
            <Link to="/">Back to HomeWorth</Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="agent-auth-page hw-auth-page">
      <div className="agent-auth-card hw-auth-card">
        <div className="hw-auth-brand"><span className="hw-auth-mark">H</span><span className="hw-auth-wordmark">HomeWorth</span></div>

        <h1>Agent Registration</h1>

        <p className="agent-auth-description">
          Create your HomeWorth agent account.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="agent-form-group">
            <label htmlFor="agent-name">Full Name</label>
            <input
              id="agent-name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              minLength={2}
              maxLength={100}
              autoComplete="name"
              required
            />
          </div>

          <div className="agent-form-group">
            <label htmlFor="agent-email">Email Address</label>
            <input
              id="agent-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>

          <div className="agent-form-group">
            <label htmlFor="agent-password">Password</label>
            <input
              id="agent-password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="agent-form-group">
            <label htmlFor="agent-confirm-password">Confirm Password</label>
            <input
              id="agent-confirm-password"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
            />
          </div>

          {error && <div className="agent-error">{error}</div>}

          <button
            type="submit"
            className="agent-primary-btn"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Create Agent Account'}
          </button>
        </form>

        <p className="agent-auth-switch">
          Already registered? <Link to="/agent/login">Sign in</Link>
        </p>

        <p className="agent-auth-footer">
          <Link to="/">Back to HomeWorth</Link>
        </p>
      </div>
    </div>
  )
}