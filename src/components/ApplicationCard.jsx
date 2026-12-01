import {
  Banknote,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/validators';

const ApplicationCard = ({ application, onView, onEdit, onDelete, compact = false }) => {
  return (
    <article className={`app-card ${compact ? 'app-card-compact' : ''}`}>
      <div className="app-card-top">
        <div className="app-card-company">
          <div className="company-avatar" aria-hidden="true">
            <Building2 size={17} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h3 className="app-card-title">{application.company}</h3>
            <p className="app-card-role">{application.role}</p>
          </div>
        </div>
        {!compact && <StatusBadge status={application.status} />}
      </div>

      <div className="app-card-meta">
        <span className="meta-item">
          <CalendarDays size={14} strokeWidth={1.8} />
          {formatDate(application.appliedDate)}
        </span>
        <span className="meta-item">
          <MapPin size={14} strokeWidth={1.8} />
          {application.location || 'Unspecified'}
        </span>
        {application.jobType && (
          <span className="meta-item">
            <BriefcaseBusiness size={14} strokeWidth={1.8} />
            {application.jobType}
          </span>
        )}
        {application.salary && (
          <span className="meta-item">
            <Banknote size={14} strokeWidth={1.8} />
            {application.salary}
          </span>
        )}
      </div>

      <div className="app-card-actions">
        <button
          type="button"
          className="btn btn-outline btn-xs"
          onClick={() => onView(application)}
        >
          <Eye size={14} strokeWidth={1.8} />
          Details
        </button>
        <button
          type="button"
          className="btn btn-outline btn-xs"
          onClick={() => onEdit(application._id)}
        >
          <Pencil size={14} strokeWidth={1.8} />
          Edit
        </button>
        {application.jobUrl && (
          <a
            href={application.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-xs"
            title="Open job posting"
          >
            <ExternalLink size={14} strokeWidth={1.8} />
          </a>
        )}
        <button
          type="button"
          className="btn btn-danger-outline btn-xs ml-auto"
          onClick={() => onDelete(application)}
          aria-label={`Delete ${application.company}`}
        >
          <Trash2 size={14} strokeWidth={1.8} />
        </button>
      </div>
    </article>
  );
};

export default ApplicationCard;
