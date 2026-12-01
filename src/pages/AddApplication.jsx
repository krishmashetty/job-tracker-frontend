import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import ApplicationForm from '../components/ApplicationForm';
import { createApplication } from '../services/applicationService';
import { getApiErrorMessage } from '../services/api';
import { toDateInputValue, validateApplicationForm } from '../utils/validators';

const AddApplication = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'Applied',
    appliedDate: toDateInputValue(),
    location: '',
    jobType: '',
    salary: '',
    jobUrl: '',
    description: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      await createApplication(formData);
      navigate('/dashboard', {
        state: {
          successMessage: `Added "${formData.role.trim()}" at ${formData.company.trim()}.`,
        },
      });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to save job application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        <Navbar
          title="Add Application"
          subtitle="Record a new job application"
          onMenuToggle={() => setSidebarOpen(true)}
        />

        <main className="page-content">
          <div className="form-page-header">
            <Link to="/dashboard" className="back-link">
              <ArrowLeft size={16} strokeWidth={1.8} />
              Back to Dashboard
            </Link>
          </div>

          <ApplicationForm
            heading="Application Details"
            formData={formData}
            errors={errors}
            apiError={apiError}
            submitting={submitting}
            submitLabel="Save Application"
            submittingLabel="Saving..."
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </main>
      </div>
    </div>
  );
};

export default AddApplication;
