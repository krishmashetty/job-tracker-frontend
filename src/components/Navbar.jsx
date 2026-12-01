import { Link } from 'react-router-dom';
import { ChevronRight, LogOut, Menu, Plus, UserRound } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Navbar = ({ title, subtitle, onMenuToggle }) => {
  const { user, logout } = useAuth();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <Menu size={20} strokeWidth={1.8} />
        </button>
        <div className="navbar-heading-group">
          <div className="navbar-breadcrumb">
            <span className="breadcrumb-root">CareerTrack</span>
            <ChevronRight size={14} strokeWidth={1.8} />
            <span className="breadcrumb-current">{title}</span>
          </div>
          {subtitle && <p className="navbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="navbar-actions">
        <Link to="/applications/add" className="btn btn-primary btn-sm">
          <Plus size={16} strokeWidth={1.8} />
          <span className="hide-xs">New Application</span>
        </Link>

        <div className="navbar-user-chip hide-sm">
          <UserRound size={15} strokeWidth={1.8} />
          <span>{user?.name}</span>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm show-mobile-only"
          onClick={() => logout()}
          aria-label="Sign out"
          title="Sign Out"
        >
          <LogOut size={18} strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
