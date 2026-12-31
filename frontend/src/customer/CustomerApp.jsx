import { Navigate, Route, Routes } from 'react-router-dom';
import CustomerLogin from './pages/CustomerLogin';
import CustomerRegister from './pages/CustomerRegister';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerProfile from './pages/CustomerProfile';
import CustomerEnquiries from './pages/CustomerEnquiries';
import SavedSearches from '../pages/SavedSearches';
import CustomerNotifications from './pages/CustomerNotifications';
import AccountLayout from '../components/AccountLayout';
import './customer.css';

export default function CustomerApp() {
  return (
    <Routes>
      <Route path="login" element={<CustomerLogin />} />
      <Route path="register" element={<CustomerRegister />} />
      <Route element={<AccountLayout role="user" />}>
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="profile" element={<CustomerProfile />} />
        <Route path="enquiries" element={<CustomerEnquiries />} />
        <Route path="saved-searches" element={<SavedSearches />} />
        <Route path="notifications" element={<CustomerNotifications />} />
      </Route>
      <Route path="*" element={<Navigate to="/customer/login" replace />} />
    </Routes>
  );
}
