import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CircleAlert } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Loading from '../components/Loading';
import ApplicationForm from '../components/ApplicationForm';
import {
  getApplicationById,
  updateApplication,
} from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { toDateInputValue, validateApplicationForm } from '../utils/validators';

const EditApplication = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'Applied',
    appliedDate: '',
    location: '',
    jobType: '',
    salary: '',
    jobUrl: '',
    description: '',
    notes: '',
  });
  const [loadingRecord, setLoadingRecord] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchApplication = async () => {
      setLoadingRecord(true);
      setLoadError('');
      try {
        const data = await getApplicationById(id);
        if (isMounted && data?.application) {
          const app = data.application;
          setFormData({
            company: app.company || '',
            role: app.role || '',
            status: app.status || 'Applied',
            appliedDate: toDateInputValue(app.appliedDate),
            location: app.location || '',
            jobType: app.jobType || '',
            salary: app.salary || '',
            jobUrl: app.jobUrl || '',
            description: app.description || '',
            notes: app.notes || '',
          });
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(getApiErrorMessage(err, 'Could not load this job application.'));
        }
      } finally {
        if (isMounted) setLoadingRecord(false);
      }
    };

    fetchApplication();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateApplicationForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      await updateApplication(id, formData);
      navigate('/dashboard', {
        state: {
          successMessage: `Updated "${formData.role.trim()}" at ${formData.company.trim()}.`,
        },
      });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to update job application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        <Navbar
          title="Edit Application"
          subtitle="Update status, notes, or job details"
          onMenuToggle={() => setSidebarOpen(true)}
        />

        <main className="page-content">
          <div className="form-page-header">
            <Link to="/dashboard" className="back-link">
              <ArrowLeft size={16} strokeWidth={1.8} />
              Back to Dashboard
            </Link>
          </div>

          {loadingRecord ? (
            <section className="panel-card form-card">
              <Loading message="Loading application details..." />
            </section>
          ) : loadError ? (
            <section className="panel-card form-card">
              <div className="empty-state">
                <div className="alert alert-error" role="alert">
                  <CircleAlert size={18} strokeWidth={1.8} />
                  <span>{loadError}</span>
                </div>
                <Link to="/dashboard" className="btn btn-outline">
                  Return to Dashboard
                </Link>
              </div>
            </section>
          ) : (
            <ApplicationForm
              heading="Update Application"
              formData={formData}
              errors={errors}
              apiError={apiError}
              submitting={submitting}
              submitLabel="Update Application"
              submittingLabel="Updating..."
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default EditApplication;
