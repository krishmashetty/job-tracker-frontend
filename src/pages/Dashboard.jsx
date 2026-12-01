import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleX,
  Columns3,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  FolderOpen,
  MapPin,
  NotebookPen,
  Pencil,
  Plus,
  Search,
  Send,
  Table2,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import ApplicationCard from '../components/ApplicationCard';
import Loading from '../components/Loading';
import useAuth from '../hooks/useAuth';
import {
  deleteApplication,
  getApplications,
  updateApplication,
} from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { APPLICATION_STATUSES, formatDate } from '../utils/validators';

const INITIAL_SUMMARY = {
  total: 0,
  Applied: 0,
  Interview: 0,
  Selected: 0,
  Rejected: 0,
  'Offer Received': 0,
};

const PIPELINE_SEGMENTS = [
  { key: 'Applied', label: 'Applied', barClass: 'seg-applied' },
  { key: 'Interview', label: 'Interview', barClass: 'seg-interview' },
  { key: 'Selected', label: 'Selected', barClass: 'seg-selected' },
  { key: 'Offer Received', label: 'Offer Received', barClass: 'seg-offer' },
  { key: 'Rejected', label: 'Rejected', barClass: 'seg-rejected' },
];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.successMessage || '');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(location.state?.initialStatus || 'All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [viewMode, setViewMode] = useState('table');

  const [selectedApp, setSelectedApp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    if (location.state?.successMessage || location.state?.initialStatus) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort: sortOrder };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter !== 'All') params.status = statusFilter;

      const data = await getApplications(params);
      setApplications(data.applications || []);
      setSummary(data.summary || INITIAL_SUMMARY);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load job applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, sortOrder]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleQuickStatusChange = async (app, nextStatus) => {
    if (app.status === nextStatus) return;
    setUpdatingId(app._id);
    setError('');
    try {
      await updateApplication(app._id, { status: nextStatus });
      setSuccessMsg(`Updated ${app.company} (${app.role}) to "${nextStatus}".`);
      if (selectedApp?._id === app._id) {
        setSelectedApp((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      await loadApplications();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setUpdatingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setError('');
    try {
      await deleteApplication(deleteTarget._id);
      setSuccessMsg(`Removed "${deleteTarget.role}" at ${deleteTarget.company}.`);
      if (selectedApp?._id === deleteTarget._id) setSelectedApp(null);
      setDeleteTarget(null);
      await loadApplications();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete the application.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setSortOrder('newest');
  };

  const hasActiveFilters = Boolean(debouncedSearch) || statusFilter !== 'All';

  const getShare = (count) => {
    if (!summary.total) return '0%';
    return `${Math.round((count / summary.total) * 100)}%`;
  };

  const summaryCards = [
    { key: 'All', label: 'Total Applications', value: summary.total, meta: 'All records', icon: BriefcaseBusiness },
    { key: 'Applied', label: 'Applied', value: summary.Applied, meta: `${getShare(summary.Applied)} of total`, icon: Send },
    { key: 'Interview', label: 'Interviews', value: summary.Interview, meta: `${getShare(summary.Interview)} of total`, icon: CalendarClock },
    { key: 'Selected', label: 'Selected', value: summary.Selected, meta: `${getShare(summary.Selected)} of total`, icon: CircleCheck },
    { key: 'Rejected', label: 'Rejected', value: summary.Rejected, meta: `${getShare(summary.Rejected)} of total`, icon: CircleX },
    { key: 'Offer Received', label: 'Offers Received', value: summary['Offer Received'], meta: `${getShare(summary['Offer Received'])} of total`, icon: BadgeCheck },
  ];

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        summary={summary}
        activeStatus={statusFilter}
        onSelectStatus={setStatusFilter}
      />

      <div className="app-main">
        <Navbar
          title="Dashboard"
          subtitle={`Signed in as ${user?.name || 'User'}`}
          onMenuToggle={() => setSidebarOpen(true)}
        />

        <main className="page-content">
          {successMsg && (
            <div className="alert alert-success alert-dismissible" role="status">
              <div className="alert-body">
                <CircleCheck size={18} strokeWidth={1.8} />
                <span>{successMsg}</span>
              </div>
              <button
                type="button"
                className="alert-close"
                onClick={() => setSuccessMsg('')}
                aria-label="Dismiss notification"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            </div>
          )}

          {error && (
            <div className="alert alert-error alert-dismissible" role="alert">
              <div className="alert-body">
                <CircleAlert size={18} strokeWidth={1.8} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="alert-close"
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            </div>
          )}

          <section className="stats-grid" aria-label="Application status summary">
            {summaryCards.map((card) => {
              const IconComponent = card.icon;
              const isSelectedCard =
                card.key === 'All' ? statusFilter === 'All' : statusFilter === card.key;

              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setStatusFilter(card.key)}
                  className={`stat-card ${isSelectedCard ? 'stat-card-active' : ''}`}
                >
                  <div className="stat-card-header">
                    <span className="stat-label">{card.label}</span>
                    <span className="stat-icon-box" aria-hidden="true">
                      <IconComponent size={17} strokeWidth={1.8} />
                    </span>
                  </div>
                  <p className="stat-value">{card.value}</p>
                  <span className="stat-meta">{card.meta}</span>
                </button>
              );
            })}
          </section>

          <section className="pipeline-bar-card" aria-label="Pipeline distribution">
            <div className="pipeline-bar-header">
              <span className="pipeline-bar-title">Pipeline Distribution</span>
              <span className="pipeline-bar-total">
                {summary.total} {summary.total === 1 ? 'application' : 'applications'} tracked
              </span>
            </div>
            <div className="pipeline-track" role="img" aria-label="Application stage proportions">
              {summary.total === 0 ? (
                <div className="pipeline-empty-track" />
              ) : (
                PIPELINE_SEGMENTS.map((seg) => {
                  const count = summary[seg.key] || 0;
                  if (!count) return null;
                  return (
                    <div
                      key={seg.key}
                      className={`pipeline-segment ${seg.barClass}`}
                      style={{ width: `${(count / summary.total) * 100}%` }}
                      title={`${seg.label}: ${count}`}
                    />
                  );
                })
              )}
            </div>
            <div className="pipeline-legend">
              {PIPELINE_SEGMENTS.map((seg) => (
                <button
                  key={seg.key}
                  type="button"
                  className={`legend-item ${statusFilter === seg.key ? 'legend-item-active' : ''}`}
                  onClick={() =>
                    setStatusFilter((prev) => (prev === seg.key ? 'All' : seg.key))
                  }
                >
                  <span className={`legend-swatch ${seg.barClass}`} aria-hidden="true" />
                  <span>{seg.label}</span>
                  <strong>{summary[seg.key] || 0}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="panel-card">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Applications</h2>
                <p className="panel-subtitle">
                  Showing {applications.length}{' '}
                  {applications.length === 1 ? 'record' : 'records'}
                  {hasActiveFilters ? ' (filtered)' : ''}
                </p>
              </div>
              <div className="panel-header-actions">
                <div className="view-toggle desktop-only" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'table' ? 'view-toggle-active' : ''}`}
                    onClick={() => setViewMode('table')}
                    title="Table view"
                  >
                    <Table2 size={16} strokeWidth={1.8} />
                    <span>Table</span>
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'board' ? 'view-toggle-active' : ''}`}
                    onClick={() => setViewMode('board')}
                    title="Board view"
                  >
                    <Columns3 size={16} strokeWidth={1.8} />
                    <span>Board</span>
                  </button>
                </div>
                <Link to="/applications/add" className="btn btn-primary">
                  <Plus size={16} strokeWidth={1.8} />
                  Add Application
                </Link>
              </div>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <Search size={16} strokeWidth={1.8} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by company name..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  aria-label="Search applications by company name"
                />
                {searchInput && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearchInput('')}
                    aria-label="Clear search"
                  >
                    <X size={15} strokeWidth={1.8} />
                  </button>
                )}
              </div>

              <div className="toolbar-controls">
                <div className="select-wrap">
                  <Filter size={15} strokeWidth={1.8} className="select-icon" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by application status"
                  >
                    <option value="All">All Statuses</option>
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} strokeWidth={1.8} className="select-chevron" />
                </div>

                <div className="select-wrap">
                  <CalendarDays size={15} strokeWidth={1.8} className="select-icon" />
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    aria-label="Sort by applied date"
                  >
                    <option value="newest">Newest Applied</option>
                    <option value="oldest">Oldest Applied</option>
                  </select>
                  <ChevronDown size={15} strokeWidth={1.8} className="select-chevron" />
                </div>
              </div>
            </div>

            {loading ? (
              <Loading message="Loading applications..." />
            ) : applications.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-svg" aria-hidden="true">
                  <FolderOpen size={30} strokeWidth={1.6} />
                </div>
                {hasActiveFilters ? (
                  <>
                    <h3>No matching applications</h3>
                    <p>No records match your current company search or status filter.</p>
                    <button type="button" className="btn btn-outline" onClick={resetFilters}>
                      Reset Filters
                    </button>
                  </>
                ) : (
                  <>
                    <h3>No applications recorded</h3>
                    <p>
                      Add your first job application to track stages, interview dates, and recruiter notes.
                    </p>
                    <Link to="/applications/add" className="btn btn-primary">
                      <Plus size={16} strokeWidth={1.8} />
                      Add Application
                    </Link>
                  </>
                )}
              </div>
            ) : (
              <>
                {viewMode === 'table' ? (
                  <div className="table-responsive desktop-only">
                    <table className="applications-table">
                      <thead>
                        <tr>
                          <th>
                            <span className="th-content">
                              <Building2 size={14} strokeWidth={1.8} />
                              Company
                            </span>
                          </th>
                          <th>
                            <span className="th-content">
                              <BriefcaseBusiness size={14} strokeWidth={1.8} />
                              Job Role
                            </span>
                          </th>
                          <th>
                            <span className="th-content">
                              <CalendarDays size={14} strokeWidth={1.8} />
                              Applied Date
                            </span>
                          </th>
                          <th>
                            <span className="th-content">
                              <Tag size={14} strokeWidth={1.8} />
                              Status
                            </span>
                          </th>
                          <th>
                            <span className="th-content">
                              <MapPin size={14} strokeWidth={1.8} />
                              Location
                            </span>
                          </th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.map((app) => (
                          <tr key={app._id}>
                            <td>
                              <div className="table-company-cell">
                                <span className="company-monogram" aria-hidden="true">
                                  <Building2 size={16} strokeWidth={1.8} />
                                </span>
                                <div>
                                  <span className="company-name-text">{app.company}</span>
                                  {app.jobType && (
                                    <span className="company-subtext">{app.jobType}</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="role-text">{app.role}</span>
                              {app.salary && (
                                <span className="company-subtext">{app.salary}</span>
                              )}
                            </td>
                            <td className="date-cell">{formatDate(app.appliedDate)}</td>
                            <td>
                              <div className="inline-status-wrap">
                                <StatusBadge status={app.status} />
                                <select
                                  aria-label={`Change status for ${app.company}`}
                                  className="inline-status-select"
                                  value={app.status}
                                  disabled={updatingId === app._id}
                                  onChange={(e) => handleQuickStatusChange(app, e.target.value)}
                                >
                                  {APPLICATION_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                      {status}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                            <td className="location-cell">
                              {app.location || <span className="muted-dash">—</span>}
                            </td>
                            <td>
                              <div className="table-actions">
                                {app.jobUrl && (
                                  <a
                                    href={app.jobUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="icon-action-btn"
                                    title="Open Job Posting"
                                    aria-label={`Open job posting for ${app.company}`}
                                  >
                                    <ExternalLink size={15} strokeWidth={1.8} />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  className="icon-action-btn"
                                  onClick={() => setSelectedApp(app)}
                                  title="View Details"
                                  aria-label={`View details for ${app.company}`}
                                >
                                  <Eye size={15} strokeWidth={1.8} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-action-btn"
                                  onClick={() => navigate(`/applications/edit/${app._id}`)}
                                  title="Edit Application"
                                  aria-label={`Edit ${app.company}`}
                                >
                                  <Pencil size={15} strokeWidth={1.8} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-action-btn icon-action-danger"
                                  onClick={() => setDeleteTarget(app)}
                                  title="Delete Application"
                                  aria-label={`Delete ${app.company}`}
                                >
                                  <Trash2 size={15} strokeWidth={1.8} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="board-grid desktop-only">
                    {APPLICATION_STATUSES.map((columnStatus) => {
                      const columnApps = applications.filter(
                        (app) => app.status === columnStatus
                      );
                      return (
                        <div key={columnStatus} className="board-column">
                          <div className="board-column-header">
                            <StatusBadge status={columnStatus} />
                            <span className="board-column-count">{columnApps.length}</span>
                          </div>
                          <div className="board-column-body">
                            {columnApps.length === 0 ? (
                              <p className="board-empty-text">No applications</p>
                            ) : (
                              columnApps.map((app) => (
                                <ApplicationCard
                                  key={app._id}
                                  compact
                                  application={app}
                                  onView={(record) => setSelectedApp(record)}
                                  onEdit={(id) => navigate(`/applications/edit/${id}`)}
                                  onDelete={(record) => setDeleteTarget(record)}
                                />
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="cards-list mobile-tablet-only">
                  {applications.map((app) => (
                    <ApplicationCard
                      key={app._id}
                      application={app}
                      onView={(record) => setSelectedApp(record)}
                      onEdit={(id) => navigate(`/applications/edit/${id}`)}
                      onDelete={(record) => setDeleteTarget(record)}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      {selectedApp && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedApp(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
        >
          <div className="modal-card modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <div className="company-avatar" aria-hidden="true">
                  <Building2 size={20} strokeWidth={1.8} />
                </div>
                <div>
                  <h2 id="detail-modal-title">{selectedApp.role}</h2>
                  <p className="modal-subtitle">{selectedApp.company}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedApp(null)}
                aria-label="Close modal"
              >
                <X size={20} strokeWidth={1.8} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">
                    <Tag size={13} strokeWidth={1.8} /> Status
                  </span>
                  <div>
                    <StatusBadge status={selectedApp.status} />
                  </div>
                </div>
                <div className="detail-item">
                  <span className="detail-label">
                    <CalendarDays size={13} strokeWidth={1.8} /> Applied Date
                  </span>
                  <span className="detail-value">{formatDate(selectedApp.appliedDate)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">
                    <MapPin size={13} strokeWidth={1.8} /> Location
                  </span>
                  <span className="detail-value">{selectedApp.location || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">
                    <BriefcaseBusiness size={13} strokeWidth={1.8} /> Job Type
                  </span>
                  <span className="detail-value">{selectedApp.jobType || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">
                    <Banknote size={13} strokeWidth={1.8} /> Salary / Package
                  </span>
                  <span className="detail-value">{selectedApp.salary || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">
                    <ExternalLink size={13} strokeWidth={1.8} /> Job Posting URL
                  </span>
                  {selectedApp.jobUrl ? (
                    <a
                      href={selectedApp.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="detail-link"
                    >
                      Open Posting <ExternalLink size={13} strokeWidth={1.8} />
                    </a>
                  ) : (
                    <span className="detail-value">Not provided</span>
                  )}
                </div>
              </div>

              <div className="detail-section">
                <span className="detail-label">
                  <FileText size={13} strokeWidth={1.8} /> Job Description
                </span>
                <p className="detail-paragraph">
                  {selectedApp.description || 'No job description added.'}
                </p>
              </div>

              <div className="detail-section">
                <span className="detail-label">
                  <NotebookPen size={13} strokeWidth={1.8} /> Notes
                </span>
                <p className="detail-paragraph">
                  {selectedApp.notes || 'No notes recorded yet.'}
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedApp(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const id = selectedApp._id;
                  setSelectedApp(null);
                  navigate(`/applications/edit/${id}`);
                }}
              >
                <Pencil size={15} strokeWidth={1.8} />
                Edit Application
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="modal-backdrop"
          onClick={() => !deleting && setDeleteTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 id="delete-modal-title">Delete Application?</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => !deleting && setDeleteTarget(null)}
                aria-label="Close modal"
              >
                <X size={20} strokeWidth={1.8} />
              </button>
            </div>
            <div className="modal-body">
              <p className="delete-confirm-text">
                Are you sure you want to permanently remove <strong>{deleteTarget.role}</strong> at{' '}
                <strong>{deleteTarget.company}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
