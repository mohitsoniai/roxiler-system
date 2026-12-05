import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatRoleLabel, getRoleBadgeClass } from '../utils/formatters';

export default function Navbar({ title, onOpenSidebar, onRequestLogout }) {
  const { user } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="navbar-title">{title}</h1>
      </div>

      <div className="navbar-right">
        {user && (
          <div className="user-chip">
            <div className="user-chip-info">
              <div className="user-chip-name" title={user.name}>
                {user.name}
              </div>
              <div className="user-chip-role">{user.email}</div>
            </div>
            <span className={getRoleBadgeClass(user.role)}>
              {formatRoleLabel(user.role)}
            </span>
          </div>
        )}

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRequestLogout}
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </header>
  );
}
