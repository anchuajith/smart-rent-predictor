import { Routes, Route, Navigate } from 'react-router-dom';
import AgentRegister from './AgentRegister';
import AgentLogin from './AgentLogin';
import AgentDashboard from './AgentDashboard';
import AgentProfile from './AgentProfile';
import AgentProperties from './AgentProperties';
import AgentEnquiries from './AgentEnquiries';
import AccountLayout from '../../components/AccountLayout';
import '../agent.css';

export default function AgentApp() {
  return (
    <Routes>
      <Route path="register" element={<AgentRegister />} />
      <Route path="login" element={<AgentLogin />} />
      <Route element={<AccountLayout role="agent" />}>
        <Route path="dashboard" element={<AgentDashboard />} />
        <Route path="profile" element={<AgentProfile />} />
        <Route path="enquiries" element={<AgentEnquiries />} />
        <Route path="properties" element={<AgentProperties />} />
        <Route path="properties/new" element={<AgentProperties />} />
        <Route path="properties/:id/edit" element={<AgentProperties />} />
      </Route>
      <Route path="*" element={<Navigate to="/agent/login" replace />} />
    </Routes>
  );
}
