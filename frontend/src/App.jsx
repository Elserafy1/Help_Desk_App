import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import SupportDashboard from './pages/SupportDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CreateTicketPage from './pages/CreateTicketPage';
import MyTicketsPage from './pages/MyTicketsPage';
import TicketListPage from './pages/TicketListPage';
import TicketDetailsPage from './pages/TicketDetailsPage';
import FaqPage from './pages/FaqPage';
import ProfilePage from './pages/ProfilePage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import UsersPage from './pages/UsersPage';
import CreateSupportUserPage from './pages/CreateSupportUserPage';
import { dashboardPath } from './utils/constants';
import { useAuth } from './context/AuthContext';

function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={dashboardPath(user.role)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/dashboard" element={<RoleRedirect />} />

          <Route path="/employee/dashboard" element={<ProtectedRoute roles={['EMPLOYEE']}><EmployeeDashboard /></ProtectedRoute>} />
          <Route path="/employee/create-ticket" element={<ProtectedRoute roles={['EMPLOYEE']}><CreateTicketPage /></ProtectedRoute>} />
          <Route path="/employee/tickets" element={<ProtectedRoute roles={['EMPLOYEE']}><MyTicketsPage /></ProtectedRoute>} />

          <Route path="/support/dashboard" element={<ProtectedRoute roles={['SUPPORT']}><SupportDashboard /></ProtectedRoute>} />
          <Route path="/support/tickets" element={<ProtectedRoute roles={['SUPPORT']}><TicketListPage title="All Tickets" /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['MANAGER']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['MANAGER']}><UsersPage /></ProtectedRoute>} />
          <Route path="/admin/create-support" element={<ProtectedRoute roles={['MANAGER']}><CreateSupportUserPage /></ProtectedRoute>} />
          <Route path="/admin/tickets" element={<ProtectedRoute roles={['MANAGER']}><TicketListPage title="All Tickets" /></ProtectedRoute>} />

          <Route path="/tickets/:id" element={<ProtectedRoute><TicketDetailsPage /></ProtectedRoute>} />
          <Route path="/faq" element={<ProtectedRoute><FaqPage /></ProtectedRoute>} />
          <Route path="/faq/manage" element={<ProtectedRoute roles={['SUPPORT', 'MANAGER']}><FaqPage manage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
