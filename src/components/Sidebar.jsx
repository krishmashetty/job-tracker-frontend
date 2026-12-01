import { NavLink, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Plus,
  Send,
  UserRound,
  X,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Sidebar = ({ isOpen, onClose, summary, activeStatus, onSelectStatus }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login');
  };

  const handlePipelineClick = (status) => {
    onClose();
    if (onSelectStatus) {
      onSelectStatus(status);
    } else {
      navigate('/dashboard', { state: { initialStatus: status } });
    }
  };

  const pipelineItems = [
    { key: 'All', label: 'All Applications', icon: BriefcaseBusiness, count: summary?.total },
    { key: 'Applied', label: 'Applied', icon: Send, count: summary?.Applied },
    { key: 'Interview', label: 'Interviews', icon: CalendarClock, count: summary?.Interview },
    { key: 'Offer Received', label: 'Offers', icon: BadgeCheck, count: summary?.['Offer Received'] },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon-box" aria-hidden="true">
              <BriefcaseBusiness size={19} strokeWidth={1.8} />
            </div>
            <div>
              <span className="brand-name">CareerTrack</span>
              <span className="brand-tag">Workspace</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} strokeWidth={1.8} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="sidebar-section-label">NAVIGATION</p>
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <LayoutDashboard size={18} strokeWidth={1.8} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/applications/add"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <Plus size={18} strokeWidth={1.8} />
            <span>Add Application</span>
          </NavLink>

          {summary && (
            <>
              <p className="sidebar-section-label sidebar-section-spaced">
                PIPELINE VIEWS
              </p>
              {pipelineItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeStatus === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handlePipelineClick(item.key)}
                    className={`sidebar-link sidebar-filter-btn ${
                      isSelected ? 'sidebar-filter-active' : ''
                    }`}
                  >
                    <span className="sidebar-filter-left">
                      <Icon size={17} strokeWidth={1.8} />
                      <span>{item.label}</span>
                    </span>
                    <span className="sidebar-count-pill">
                      {item.count ?? 0}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar" aria-hidden="true">
              <UserRound size={17} strokeWidth={1.8} />
            </div>
            <div className="user-meta">
              <p className="user-name" title={user?.name}>
                {user?.name || 'User'}
              </p>
              <p className="user-email" title={user?.email}>
                {user?.email || ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={16} strokeWidth={1.8} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
