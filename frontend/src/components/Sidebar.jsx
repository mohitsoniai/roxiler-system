import { NavLink } from 'react-router-dom';
import {
  KeyRound,
  LayoutDashboard,
  Star,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS_BY_ROLE = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/stores', label: 'Manage Stores', icon: Store },
  ],
  USER: [
    { to: '/user', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/user/stores', label: 'Browse Stores', icon: Store },
    { to: '/user/change-password', label: 'Change Password', icon: KeyRound },
  ],
  STORE_OWNER: [
    { to: '/owner', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/owner/change-password', label: 'Change Password', icon: KeyRound },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const navItems = (user && NAV_ITEMS_BY_ROLE[user.role]) || [];

  return (
    <>
      <div
        className={`sidebar-backdrop${isOpen ? ' open' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar${isOpen ? ' open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Star size={20} fill="#f59e0b" stroke="#f59e0b" />
            <span>StoreRate</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Navigation</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div>Store Rating Platform</div>
          <div style={{ opacity: 0.7 }}>Role-Based Portal</div>
        </div>
      </aside>
    </>
  );
}
