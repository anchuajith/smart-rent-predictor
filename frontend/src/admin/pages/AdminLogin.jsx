
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('admin@homeworth.com')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()

    // Frontend demo login only. Replace with backend authentication later.
    if (
      email === 'admin@homeworth.com' &&
      password === 'admin123'
    ) {
      localStorage.setItem('homeworth_admin_logged_in', 'true')
      navigate('/admin')
    } else {
      setError('Invalid email or password.')
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">H</div>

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
              required
            />
          </div>

          <div className="admin-form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <div className="admin-error">{error}</div>}

          <button type="submit" className="admin-primary-btn admin-login-btn">
            Sign In
          </button>
        </form>

        <div className="admin-demo-credentials">
          <strong>Demo credentials</strong>
          <p>Email: admin@homeworth.com</p>
          <p>Password: admin123</p>
        </div>

        <button
          type="button"
          className="admin-back-link"
          onClick={() => navigate('/')}
        >
          ← Back to HomeWorth
        </button>
      </div>
    </div>
  )
}
