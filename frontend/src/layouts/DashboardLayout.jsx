import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const PAGE_TITLES = [
  { match: /^\/admin\/users\/\d+$/, title: 'User Details' },
  { match: /^\/admin\/users$/, title: 'User Management' },
  { match: /^\/admin\/stores$/, title: 'Store Management' },
  { match: /^\/admin$/, title: 'Admin Dashboard' },
  { match: /^\/user\/stores$/, title: 'Registered Stores' },
  { match: /^\/user\/change-password$/, title: 'Change Password' },
  { match: /^\/user$/, title: 'User Dashboard' },
  { match: /^\/owner\/change-password$/, title: 'Change Password' },
  { match: /^\/owner$/, title: 'Store Owner Dashboard' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const matched = PAGE_TITLES.find((entry) => entry.match.test(pathname));
  const title = matched ? matched.title : 'Dashboard';

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    showToast('You have been logged out.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Navbar
          title={title}
          onOpenSidebar={() => setSidebarOpen(true)}
          onRequestLogout={() => setLogoutModalOpen(true)}
        />
        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        isOpen={logoutModalOpen}
        title="Confirm Logout"
        message="Are you sure you want to log out of your account?"
        confirmLabel="Logout"
        variant="primary"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}
