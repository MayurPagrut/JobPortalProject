import React, { useState, useEffect } from 'react';
import { PlusCircle, Briefcase, Users, TrendingUp, Loader2, Eye, Edit, FileText, Building2, ChevronRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { jobsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({});
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [jobsData, statsData, recentData] = await Promise.all([
          jobsAPI.getRecruiterJobs({ limit: 10 }),
          jobsAPI.getRecruiterStats(),
          jobsAPI.getRecentApplications(),
        ]);
        setJobs(jobsData.jobs || []);
        setStats(statsData.stats || statsData || {});
        setRecentApps(recentData.applications || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="text-primary-600 animate-spin" size={48} />
    </div>
  );

  const appsByStatus = stats.applicationsByStatus || {};
  const statCards = [
    { label: 'Total Jobs', value: stats.totalJobs ?? jobs.length, color: 'blue', icon: Briefcase },
    { label: 'Active Jobs', value: stats.activeJobs ?? jobs.filter(j => j.status === 'active').length, color: 'green', icon: TrendingUp },
    { label: 'Total Applications', value: stats.totalApplications ?? 0, color: 'purple', icon: Users },
    { label: 'Offers Made', value: appsByStatus['Offer'] ?? stats.offerCount ?? 0, color: 'yellow', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your postings and applicants</p>
          </div>
          <button onClick={() => navigate('/recruiter/post-job')} className="btn-primary flex items-center gap-2">
            <PlusCircle size={20} /> Post New Job
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map(s => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 bg-${s.color}-100 rounded-lg flex items-center justify-center`}>
                  <s.icon className={`text-${s.color}-600`} size={20} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Applications */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Recent Applications</h2>
                <Link to="/recruiter/my-jobs" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                  All Jobs <ChevronRight size={14} />
                </Link>
              </div>
              {recentApps.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Users className="mx-auto text-gray-300 mb-2" size={32} />
                  No applications yet
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {recentApps.slice(0, 8).map(app => (
                    <div key={app.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{app.applicant_name || app.name}</p>
                        <p className="text-sm text-gray-500 truncate">{app.job_title}</p>
                      </div>
                      <div className="flex items-center gap-3 ml-3 flex-shrink-0">
                        <StatusBadge status={app.status} />
                        <span className="text-xs text-gray-400">
                          {new Date(app.applied_at || app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <button onClick={() => navigate(`/recruiter/applicants/${app.job_id}`)}
                          className="text-primary-600 hover:text-primary-700">
                          <Eye size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions + Jobs Performance */}
          <div className="space-y-5">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                {[
                  { label: 'Post New Job', icon: PlusCircle, path: '/recruiter/post-job', color: 'primary' },
                  { label: 'My Jobs', icon: Briefcase, path: '/recruiter/my-jobs', color: 'blue' },
                  { label: 'Company Profile', icon: Building2, path: '/recruiter/company-profile', color: 'purple' },
                ].map(a => (
                  <button key={a.label} onClick={() => navigate(a.path)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 text-left transition-colors">
                    <a.icon size={18} className="text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">{a.label}</span>
                    <ChevronRight size={14} className="ml-auto text-gray-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Jobs Performance */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-bold text-gray-900">My Job Posts</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {jobs.slice(0, 5).map(job => (
                  <div key={job.id} className="p-3 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                      <p className="text-xs text-gray-500">{job.total_applications || 0} applicants</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => navigate(`/recruiter/edit-job/${job.id}`)} title="Edit">
                        <Edit size={14} className="text-gray-400 hover:text-primary-600" />
                      </button>
                      <button onClick={() => navigate(`/recruiter/applicants/${job.id}`)} title="Applicants">
                        <Users size={14} className="text-gray-400 hover:text-primary-600" />
                      </button>
                    </div>
                  </div>
                ))}
                {jobs.length === 0 && (
                  <div className="p-4 text-center text-sm text-gray-400">No jobs yet</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
