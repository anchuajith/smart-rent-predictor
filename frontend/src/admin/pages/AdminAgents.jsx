import { useCallback, useEffect, useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import API_BASE_URL from '../../config/api'

export default function AdminAgents() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem('homeworth_admin_token')

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }
  }, [])

  const loadAgents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/admin/agents`, {
        headers: getHeaders(),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load agents.')
      }

      setAgents(result.data?.agents || [])
    } catch (err) {
      setError(err.message || 'Unable to load agents.')
    } finally {
      setLoading(false)
    }
  }, [getHeaders])

  useEffect(() => {
    loadAgents()
  }, [loadAgents])

  async function updateApproval(agent, approvalStatus) {
    const action = approvalStatus === 'approved' ? 'approve' : 'reject'

    if (!window.confirm(`Are you sure you want to ${action} ${agent.name}?`)) {
      return
    }

    setUpdatingId(agent._id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/agents/${agent._id}/approval`,
        {
          method: 'PATCH',
          headers: getHeaders(),
          body: JSON.stringify({ approvalStatus }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to update approval.')
      }

      setSuccess(result.message || `Agent ${action}d successfully.`)
      await loadAgents()
    } catch (err) {
      setError(err.message || 'Unable to update approval.')
    } finally {
      setUpdatingId('')
    }
  }

  async function updateActiveStatus(agent, isActive) {
    const action = isActive ? 'activate' : 'deactivate'

    if (!window.confirm(`Are you sure you want to ${action} ${agent.name}?`)) {
      return
    }

    setUpdatingId(agent._id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/agents/${agent._id}/status`,
        {
          method: 'PATCH',
          headers: getHeaders(),
          body: JSON.stringify({ isActive }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to update agent status.')
      }

      setSuccess(result.message || `Agent ${action}d successfully.`)
      await loadAgents()
    } catch (err) {
      setError(err.message || 'Unable to update agent status.')
    } finally {
      setUpdatingId('')
    }
  }

  function formatDate(value) {
    if (!value) return '—'

    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  function getApprovalStatus(agent) {
    return agent.approvalStatus || 'approved'
  }

  function getStatusLabel(agent) {
    const approvalStatus = getApprovalStatus(agent)

    if (approvalStatus === 'pending') return 'Pending Approval'
    if (approvalStatus === 'rejected') return 'Rejected'
    return agent.isActive ? 'Active' : 'Inactive'
  }

  function getStatusClass(agent) {
    const approvalStatus = getApprovalStatus(agent)

    if (approvalStatus === 'pending') return 'pending'
    if (approvalStatus === 'rejected') return 'rejected'
    return agent.isActive ? 'active' : 'inactive'
  }

  const pendingCount = agents.filter(
    agent => getApprovalStatus(agent) === 'pending'
  ).length

  const approvedCount = agents.filter(
    agent => getApprovalStatus(agent) === 'approved'
  ).length

  return (
    <div className="admin-agents-page">
      <AdminPageHeader
        title="Agents"
        description="Review agent registrations and manage account approvals."
        action={
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={loadAgents}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        }
      />

      <div className="admin-agent-summary">
        <div className="admin-agent-summary-card">
          <span>Total Agents</span>
          <strong>{agents.length}</strong>
        </div>

        <div className="admin-agent-summary-card pending">
          <span>Pending Approval</span>
          <strong>{pendingCount}</strong>
        </div>

        <div className="admin-agent-summary-card approved">
          <span>Approved</span>
          <strong>{approvedCount}</strong>
        </div>
      </div>

      {success && (
        <div className="admin-success-message">
          {success}
        </div>
      )}

      {error && (
        <div className="admin-error admin-agent-error">
          {error}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Registered Agents</h2>
            <p>Agent registrations and account status.</p>
          </div>

          <span className="admin-record-count">
            {agents.length} {agents.length === 1 ? 'Agent' : 'Agents'}
          </span>
        </div>

        {loading ? (
          <div className="admin-agent-empty">
            Loading agents...
          </div>
        ) : agents.length === 0 ? (
          <div className="admin-agent-empty">
            No agent registrations found.
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-agents-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Email</th>
                  <th>Registered On</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {agents.map(agent => {
                  const approvalStatus = getApprovalStatus(agent)
                  const isUpdating = updatingId === agent._id

                  return (
                    <tr key={agent._id}>
                      <td>
                        <strong>{agent.name}</strong>
                      </td>

                      <td>{agent.email}</td>

                      <td>{formatDate(agent.createdAt)}</td>

                      <td>
                        <span
                          className={`admin-status ${getStatusClass(agent)}`}
                        >
                          {getStatusLabel(agent)}
                        </span>
                      </td>

                      <td>
                        <div className="admin-agent-actions">
                          {approvalStatus === 'pending' && (
                            <>
                              <button
                                type="button"
                                className="admin-agent-action approve"
                                disabled={isUpdating}
                                onClick={() =>
                                  updateApproval(agent, 'approved')
                                }
                              >
                                Approve
                              </button>

                              <button
                                type="button"
                                className="admin-agent-action reject"
                                disabled={isUpdating}
                                onClick={() =>
                                  updateApproval(agent, 'rejected')
                                }
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {approvalStatus === 'rejected' && (
                            <button
                              type="button"
                              className="admin-agent-action approve"
                              disabled={isUpdating}
                              onClick={() =>
                                updateApproval(agent, 'approved')
                              }
                            >
                              Approve
                            </button>
                          )}

                          {approvalStatus === 'approved' && (
                            <button
                              type="button"
                              className={`admin-agent-action ${
                                agent.isActive ? 'reject' : 'approve'
                              }`}
                              disabled={isUpdating}
                              onClick={() =>
                                updateActiveStatus(agent, !agent.isActive)
                              }
                            >
                              {agent.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}

                          {isUpdating && (
                            <span className="admin-agent-updating">
                              Updating...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}