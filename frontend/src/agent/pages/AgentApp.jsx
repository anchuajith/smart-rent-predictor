import { Routes, Route, Navigate } from 'react-router-dom'

import AgentRegister from './AgentRegister'
import AgentLogin from './AgentLogin'
import AgentDashboard from './AgentDashboard'
import '../agent.css'

export default function AgentApp() {
  return (
    <Routes>
      <Route path="register" element={<AgentRegister />} />
      <Route path="login" element={<AgentLogin />} />
      <Route path="dashboard" element={<AgentDashboard />} />
      <Route path="*" element={<Navigate to="/agent/login" replace />} />
    </Routes>
  )
}