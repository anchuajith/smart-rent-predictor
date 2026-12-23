import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_BASE_URL from '../../config/api'

export default function AgentDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function verifyAgent() {
      const token = localStorage.getItem('homeworth_agent_token')

      if (!token) {
        navigate('/agent/login', { replace: true })
        return
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error('Session expired.')
        }

        const currentUser = result.data?.user

        if (
          !currentUser ||
          currentUser.role !== 'agent' ||
          currentUser.approvalStatus !== 'approved' ||
          !currentUser.isActive
        ) {
          throw new Error('Agent account is not approved or active.')
        }

        if (!cancelled) {
          setUser(currentUser)
          localStorage.setItem(
            'homeworth_agent_user',
            JSON.stringify(currentUser)
          )
        }
      } catch {
        localStorage.removeItem('homeworth_agent_token')
        localStorage.removeItem('homeworth_agent_user')
        navigate('/agent/login', { replace: true })
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    verifyAgent()

    return () => {
      cancelled = true
    }
  }, [navigate])

  function logout() {
    localStorage.removeItem('homeworth_agent_token')
    localStorage.removeItem('homeworth_agent_user')
    navigate('/agent/login', { replace: true })
  }

  if (loading) {
    return (
      <div className="agent-dashboard-loading">
        Verifying your agent account...
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="agent-dashboard-page">
      <header className="agent-dashboard-header">
        <div className="agent-dashboard-brand">
          <div className="agent-auth-logo">H</div>
          <div>
            <h2>HomeWorth</h2>
            <p>AGENT PORTAL</p>
          </div>
        </div>

        <button
          type="button"
          className="agent-logout-btn"
          onClick={logout}
        >
          Sign Out
        </button>
      </header>

      <main className="agent-dashboard-content">
        <div className="agent-dashboard-welcome">
          <span className="agent-dashboard-eyebrow">AGENT PORTAL</span>
          <h1>Welcome, {user.name}</h1>
          <p>
            Your agent account is active. The agent workspace is ready for
            the next development stage.
          </p>
        </div>

        <div className="agent-dashboard-card">
          <h2>Account Information</h2>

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
            <strong className="agent-approved-label">Approved</strong>
          </div>
        </div>
      </main>
    </div>
  )
}