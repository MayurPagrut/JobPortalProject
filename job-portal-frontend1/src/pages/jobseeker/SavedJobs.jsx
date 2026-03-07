import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Briefcase, MapPin, DollarSign, Loader2, Trash2, Building2 } from 'lucide-react';
import { savedJobsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const SavedJobs = () => {
  const showToast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await savedJobsAPI.getAll();
        setJobs(data.savedJobs || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleUnsave = async (jobId) => {
    setRemoving(jobId);
    try {
      await savedJobsAPI.unsave(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      showToast('Job removed from saved list', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="animate-spin text-primary-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Bookmark className="text-primary-600" size={28} />
        <h1 className="text-2xl font-bold text-gray-900">Saved Jobs</h1>
        <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
          {jobs.length} saved
        </span>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-20">
          <Bookmark size={56} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-500 mb-2">No saved jobs yet</h3>
          <p className="text-gray-400 mb-6">Start saving jobs you're interested in to review them later.</p>
          <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="card p-5 flex items-start justify-between gap-4">
              <div className="flex gap-4 flex-1 min-w-0">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Building2 size={22} className="text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/jobs/${job.id}`} className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors block truncate">
                    {job.title}
                  </Link>
                  <p className="text-gray-600 text-sm mb-2">{job.company_name}</p>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                    {job.location && (
                      <span className="flex items-center gap-1"><MapPin size={14} />{job.location}</span>
                    )}
                    {job.job_type && (
                      <span className="flex items-center gap-1"><Briefcase size={14} />{job.job_type}</span>
                    )}
                    {(job.salary_min || job.salary_max) && (
                      <span className="flex items-center gap-1">
                        <DollarSign size={14} />
                        {job.salary_min && job.salary_max
                          ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                          : job.salary_min
                          ? `From $${job.salary_min.toLocaleString()}`
                          : `Up to $${job.salary_max.toLocaleString()}`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Saved on {new Date(job.saved_at).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link to={`/jobs/${job.id}`} className="btn-outline text-sm py-1.5">View</Link>
                <Link to={`/apply/${job.id}`} className="btn-primary text-sm py-1.5">Apply</Link>
                <button
                  onClick={() => handleUnsave(job.id)}
                  disabled={removing === job.id}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  title="Remove from saved"
                >
                  {removing === job.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;
