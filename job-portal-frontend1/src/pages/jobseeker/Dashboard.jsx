import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Bookmark, Briefcase, TrendingUp,
  CheckCircle, Clock, XCircle, Loader2, Bell,
} from 'lucide-react';
import { applicationsAPI, savedJobsAPI, jobsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';
import StatusBadge from '../../components/StatusBadge';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card p-5">
    <div className="flex items-center gap-3">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-600">{label}</p>
      </div>
    </div>
  </div>
);

const SeekerDashboard = () => {
  const showToast = useToast();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, appsData, recData] = await Promise.all([
          applicationsAPI.getStats(),
          applicationsAPI.getMyApplications({ limit: 5 }),
          jobsAPI.getRecommended().catch(() => ({ jobs: [] })),
        ]);
        setStats(statsData.stats || statsData);
        setApplications(appsData.applications || []);
        setRecommended(recData.jobs || []);
      } catch (err) {
        showToast('Failed to load dashboard', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="animate-spin text-primary-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <LayoutDashboard className="text-primary-600" size={28} />
          My Dashboard
        </h1>
        <div className="flex gap-2">
          <Link to="/job-alerts" className="btn-outline flex items-center gap-2 text-sm">
            <Bell size={16} />Job Alerts
          </Link>
          <Link to="/jobs" className="btn-primary text-sm">Browse Jobs</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FileText} label="Total Applied" value={stats?.applied ?? 0} color="bg-primary-600" />
        <StatCard icon={TrendingUp} label="Shortlisted" value={stats?.shortlisted ?? 0} color="bg-yellow-500" />
        <StatCard icon={CheckCircle} label="Interviews" value={stats?.interviewCount ?? 0} color="bg-green-600" />
        <StatCard icon={XCircle} label="Rejected" value={stats?.rejected ?? 0} color="bg-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Recent Applications</h2>
              <Link to="/my-applications" className="text-sm text-primary-600 hover:text-primary-700">
                View all →
              </Link>
            </div>
            {applications.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FileText size={40} className="mx-auto mb-2" />
                <p>No applications yet</p>
                <Link to="/jobs" className="text-primary-600 text-sm hover:underline mt-2 block">Start applying →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{app.job_title}</p>
                      <p className="text-xs text-gray-500">{app.company_name} · {new Date(app.applied_at).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link to="/profile" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FileText size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Update Profile</p>
                  <p className="text-xs text-gray-500">Keep your info current</p>
                </div>
              </Link>
              <Link to="/saved-jobs" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Bookmark size={18} className="text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Saved Jobs</p>
                  <p className="text-xs text-gray-500">Review bookmarked roles</p>
                </div>
              </Link>
              <Link to="/job-alerts" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                  <Bell size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Job Alerts</p>
                  <p className="text-xs text-gray-500">Set up email alerts</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Recommended Jobs */}
          {recommended.length > 0 && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp size={18} className="text-primary-600" />
                Recommended for You
              </h2>
              <div className="space-y-2">
                {recommended.slice(0, 3).map((job) => (
                  <Link key={job.id} to={`/jobs/${job.id}`} className="block p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <p className="text-sm font-medium text-gray-900">{job.title}</p>
                    <p className="text-xs text-gray-500">{job.company_name} · {job.location}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SeekerDashboard;
