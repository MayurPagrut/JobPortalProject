import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Loader2 } from 'lucide-react';
import ApplicantCard from '../../components/ApplicantCard';
import { applicationsAPI, jobsAPI } from '../../utils/api';

const ApplicantsList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobData, appsData] = await Promise.all([
          jobsAPI.getById(id),
          applicationsAPI.getJobApplications(id, { limit: 100 }),
        ]);
        setJob(jobData);
        setApplicants(appsData.applications || []);
      } catch (err) {
        console.error('Error fetching applicants:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleStatusChange = async (applicantId, newStatus) => {
    try {
      await applicationsAPI.updateStatus(applicantId, { status: newStatus });
      setApplicants(applicants.map(app =>
        app.id === applicantId ? { ...app, status: newStatus } : app
      ));
    } catch (err) {
      console.error('Error updating status:', err);
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="text-primary-600 animate-spin" size={48} />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-2xl font-bold">Job not found</h2>
      </div>
    );
  }

  const statusCounts = {
    total: applicants.length,
    applied: applicants.filter(a => a.status === 'Applied').length,
    shortlisted: applicants.filter(a => a.status === 'Shortlisted').length,
    rejected: applicants.filter(a => a.status === 'Rejected').length
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate('/recruiter/dashboard')} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft size={20} className="mr-2" />Back to dashboard
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
          <p className="text-gray-600">{job.company} · {job.location}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-600 mb-1">Total Applicants</p>
            <p className="text-3xl font-bold text-gray-900">{statusCounts.total}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-600 mb-1">New Applications</p>
            <p className="text-3xl font-bold text-blue-600">{statusCounts.applied}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-600 mb-1">Shortlisted</p>
            <p className="text-3xl font-bold text-green-600">{statusCounts.shortlisted}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-600 mb-1">Rejected</p>
            <p className="text-3xl font-bold text-red-600">{statusCounts.rejected}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Applicants</h2>
          {applicants.length > 0 ? (
            <div className="space-y-4">
              {applicants.map((applicant) => (
                <ApplicantCard key={applicant.id} applicant={applicant} onStatusChange={handleStatusChange} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No applicants yet</h3>
              <p className="text-gray-600">Applications will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicantsList;