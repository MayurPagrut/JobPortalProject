import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Calendar, Building2, ArrowLeft, Loader2, Bookmark, MessageCircle } from 'lucide-react';
import { jobsAPI, savedJobsAPI, messagingAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savingJob, setSavingJob] = useState(false);
  const [messagingLoading, setMessagingLoading] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const data = await jobsAPI.getById(id);
        setJob(data.job || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'jobseeker') {
      savedJobsAPI.check(id).then(data => setIsSaved(data.isSaved)).catch(() => {});
    }
  }, [id, user]);

  const handleSaveToggle = async () => {
    if (!user || user.role !== 'jobseeker') return;
    setSavingJob(true);
    try {
      if (isSaved) { await savedJobsAPI.unsave(id); setIsSaved(false); }
      else { await savedJobsAPI.save(id); setIsSaved(true); }
    } catch (err) { console.error(err); }
    finally { setSavingJob(false); }
  };

  const handleMessageRecruiter = async () => {
    if (!user || user.role !== 'jobseeker' || !job?.recruiter_id) return;
    setMessagingLoading(true);
    try {
      const conv = await messagingAPI.getOrCreate({ job_id: job.id, other_user_id: job.recruiter_id || job.recruiter_user_id });
      navigate('/messages', { state: { conversationId: conv.conversation?.id } });
    } catch (err) {
      navigate('/messages');
    } finally {
      setMessagingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="text-primary-600 animate-spin" size={48} />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'Job not found'}</h2>
          <button onClick={() => navigate('/jobs')} className="text-primary-600 hover:text-primary-700">
            Back to jobs
          </button>
        </div>
      </div>
    );
  }

  const handleApply = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/apply/${job.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/jobs')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to jobs
        </button>

        {/* Job Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="text-primary-700" size={32} />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                  <Link
                    to={`/companies/${encodeURIComponent(job.company_name || job.company)}`}
                    className="text-xl text-gray-600 mt-1 hover:text-primary-600 transition-colors"
                  >
                    {job.company_name || job.company}
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center text-gray-600">
                  <MapPin size={18} className="mr-2" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Briefcase size={18} className="mr-2" />
                  <span>{job.type}</span>
                </div>
                {job.salary && (
                  <div className="flex items-center text-primary-600 font-semibold">
                    <DollarSign size={18} className="mr-2" />
                    <span>{job.salary}</span>
                  </div>
                )}
                <div className="flex items-center text-gray-600">
                  <Calendar size={18} className="mr-2" />
                  <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 items-stretch md:items-end">
              {user?.role === 'jobseeker' && (
                <>
                  <button onClick={handleApply} className="btn-primary whitespace-nowrap px-8 py-3">Apply Now</button>
                  <div className="flex gap-2">
                    <button onClick={handleSaveToggle} disabled={savingJob}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                      {isSaved ? <Bookmark size={16} className="text-primary-600 fill-primary-600" /> : <Bookmark size={16} />}
                      {isSaved ? 'Saved' : 'Save Job'}
                    </button>
                    <button onClick={handleMessageRecruiter} disabled={messagingLoading}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                      {messagingLoading ? <Loader2 size={16} className="animate-spin" /> : <MessageCircle size={16} />}
                      Message
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Description</h2>
              <p className="text-gray-700 leading-relaxed mb-6">{job.description}</p>

              {job.requirements && job.requirements.length > 0 && (
                <>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Requirements</h3>
                  <ul className="space-y-3 mb-6">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700">{req}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {job.responsibilities && job.responsibilities.length > 0 && (
                <>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Responsibilities</h3>
                  <ul className="space-y-3 mb-6">
                    {job.responsibilities.map((resp, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700">{resp}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-8 p-6 bg-primary-50 rounded-xl border border-primary-100">
                <h3 className="text-lg font-semibold text-primary-900 mb-2">Ready to apply?</h3>
                <p className="text-primary-700 mb-4">Join our team and be part of something amazing!</p>
                {user?.role === 'jobseeker' ? (
                  <button onClick={handleApply} className="btn-primary">Apply for this position</button>
                ) : !user ? (
                  <button onClick={() => navigate('/login')} className="btn-primary">Sign in to apply</button>
                ) : null}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Job Overview</h3>
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Date Posted</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(job.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="pb-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Location</p>
                  <p className="font-semibold text-gray-900">{job.location}</p>
                </div>
                <div className="pb-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Job Type</p>
                  <p className="font-semibold text-gray-900">{job.type}</p>
                </div>
                {job.salary && (
                  <div className="pb-4 border-b border-gray-100">
                    <p className="text-sm text-gray-600 mb-1">Salary</p>
                    <p className="font-semibold text-gray-900">{job.salary}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600 mb-1">Applicants</p>
                  <p className="font-semibold text-gray-900">{job.applicants_count || 0} candidates</p>
                </div>
              </div>

              {user?.role === 'jobseeker' && (
                <button onClick={handleApply} className="w-full btn-primary mt-6">Apply Now</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;