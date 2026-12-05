import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { useAuth } from './hooks/useAuth';
import { ROLE_HOME_ROUTES } from './utils/formatters';

import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';
import Toast from './components/Toast';
import DashboardLayout from './layouts/DashboardLayout';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ChangePasswordPage from './pages/ChangePasswordPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage';
import AdminStoresPage from './pages/admin/AdminStoresPage';

import UserDashboardPage from './pages/user/UserDashboardPage';
import UserStoresPage from './pages/user/UserStoresPage';

import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';

function RootRedirect() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={ROLE_HOME_ROUTES[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Toast />
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Admin Routes */}
              <Route element={<RoleGuard allowedRoles={['ADMIN']} />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route
                  path="/admin/users/:id"
                  element={<AdminUserDetailPage />}
                />
                <Route path="/admin/stores" element={<AdminStoresPage />} />
              </Route>

              {/* Normal User Routes */}
              <Route element={<RoleGuard allowedRoles={['USER']} />}>
                <Route path="/user" element={<UserDashboardPage />} />
                <Route path="/user/stores" element={<UserStoresPage />} />
                <Route
                  path="/user/change-password"
                  element={<ChangePasswordPage />}
                />
              </Route>

              {/* Store Owner Routes */}
              <Route element={<RoleGuard allowedRoles={['STORE_OWNER']} />}>
                <Route path="/owner" element={<OwnerDashboardPage />} />
                <Route
                  path="/owner/change-password"
                  element={<ChangePasswordPage />}
                />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
