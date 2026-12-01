import { Link } from 'react-router-dom';
import {
  Banknote,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleAlert,
  FileText,
  Link2,
  MapPin,
  NotebookPen,
  Save,
  Tag,
} from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/validators';

const ApplicationForm = ({
  heading,
  formData,
  errors,
  apiError,
  submitting,
  submitLabel,
  submittingLabel,
  onChange,
  onSubmit,
}) => {
  return (
    <section className="panel-card form-card">
      <div className="form-card-header">
        <h2>{heading}</h2>
        <p>Fields marked with * are required.</p>
      </div>

      {apiError && (
        <div className="alert alert-error" role="alert">
          <CircleAlert size={18} strokeWidth={1.8} />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="app-form" noValidate>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="company" className="label-with-icon">
              <Building2 size={14} strokeWidth={1.8} />
              Company Name *
            </label>
            <input
              id="company"
              name="company"
              type="text"
              placeholder="e.g., Stripe"
              value={formData.company}
              onChange={onChange}
              className={errors.company ? 'input-error' : ''}
            />
            {errors.company && <p className="field-error">{errors.company}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="role" className="label-with-icon">
              <BriefcaseBusiness size={14} strokeWidth={1.8} />
              Job Role *
            </label>
            <input
              id="role"
              name="role"
              type="text"
              placeholder="e.g., Full-Stack Software Engineer"
              value={formData.role}
              onChange={onChange}
              className={errors.role ? 'input-error' : ''}
            />
            {errors.role && <p className="field-error">{errors.role}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="status" className="label-with-icon">
              <Tag size={14} strokeWidth={1.8} />
              Application Status *
            </label>
            <div className="form-select-wrap">
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={onChange}
                className={errors.status ? 'input-error' : ''}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} strokeWidth={1.8} className="form-select-chevron" />
            </div>
            {errors.status && <p className="field-error">{errors.status}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="appliedDate" className="label-with-icon">
              <CalendarDays size={14} strokeWidth={1.8} />
              Applied Date *
            </label>
            <input
              id="appliedDate"
              name="appliedDate"
              type="date"
              value={formData.appliedDate}
              onChange={onChange}
              className={errors.appliedDate ? 'input-error' : ''}
            />
            {errors.appliedDate && <p className="field-error">{errors.appliedDate}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="location" className="label-with-icon">
              <MapPin size={14} strokeWidth={1.8} />
              Job Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g., San Francisco, CA or Remote"
              value={formData.location}
              onChange={onChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="jobType" className="label-with-icon">
              <BriefcaseBusiness size={14} strokeWidth={1.8} />
              Job Type
            </label>
            <div className="form-select-wrap">
              <select
                id="jobType"
                name="jobType"
                value={formData.jobType}
                onChange={onChange}
              >
                <option value="">Select job type (optional)</option>
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} strokeWidth={1.8} className="form-select-chevron" />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="salary" className="label-with-icon">
              <Banknote size={14} strokeWidth={1.8} />
              Salary / Package
            </label>
            <input
              id="salary"
              name="salary"
              type="text"
              placeholder="e.g., $110,000 / year or 12 LPA"
              value={formData.salary}
              onChange={onChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="jobUrl" className="label-with-icon">
              <Link2 size={14} strokeWidth={1.8} />
              Job Posting URL
            </label>
            <input
              id="jobUrl"
              name="jobUrl"
              type="url"
              placeholder="https://company.com/careers/role"
              value={formData.jobUrl}
              onChange={onChange}
              className={errors.jobUrl ? 'input-error' : ''}
            />
            {errors.jobUrl && <p className="field-error">{errors.jobUrl}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description" className="label-with-icon">
            <FileText size={14} strokeWidth={1.8} />
            Job Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            placeholder="Key responsibilities, requirements, or tech stack..."
            value={formData.description}
            onChange={onChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes" className="label-with-icon">
            <NotebookPen size={14} strokeWidth={1.8} />
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            placeholder="Referral contact, interview schedule, or follow-up notes..."
            value={formData.notes}
            onChange={onChange}
          />
        </div>

        <div className="form-actions">
          <Link to="/dashboard" className="btn btn-outline">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Save size={16} strokeWidth={1.8} />
            {submitting ? submittingLabel : submitLabel}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ApplicationForm;
