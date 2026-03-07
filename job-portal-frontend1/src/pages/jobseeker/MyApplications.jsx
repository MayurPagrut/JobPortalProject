import React, { useState, useEffect } from 'react';
import { FileText, Briefcase, TrendingUp, X, AlertTriangle, Search, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { applicationsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const TABS = ['All', 'Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Accepted', 'Rejected'];

const MyApplications = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [withdrawId, setWithdrawId] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [appsData, statsData] = await Promise.all([
          applicationsAPI.getMyApplications(),
          applicationsAPI.getStats(),
        ]);
        setApplications(appsData.applications || []);
        setStats(statsData.stats || statsData || {});
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleWithdraw = async () => {
    if (!withdrawId) return;
    setWithdrawing(true);
    try {
      await applicationsAPI.withdraw(withdrawId);
      setApplications(prev => prev.filter(a => a.id !== withdrawId));
      showToast('Application withdrawn', 'success');
      setWithdrawId(null);
    } catch (err) {
      showToast(err.message || 'Failed to withdraw', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const filtered = applications.filter(app => {
    const matchTab = activeTab === 'All' || app.status === activeTab;
    const matchSearch = !searchQuery ||
      app.job_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.company?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchTab && matchSearch;
  });

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="text-primary-600 animate-spin" size={48} />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-600 mt-1">Track and manage your job applications</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Applied', value: stats.total || applications.length, color: 'blue', icon: FileText },
            { label: 'In Progress', value: stats.shortlisted || 0, color: 'green', icon: TrendingUp },
            { label: 'Interviews', value: stats.interview || 0, color: 'purple', icon: Briefcase },
            { label: 'Offers', value: stats.offer || 0, color: 'yellow', icon: FileText },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-xs text-gray-500 mb-1">{s.label}</p>
              <p className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Search + Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Search by job title or company..." value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 w-full border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
          </div>
          <div className="flex overflow-x-auto scrollbar-hide border-b border-gray-100">
            {TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}>
                {tab}
                {tab !== 'All' && (
                  <span className="ml-1.5 text-xs text-gray-400">
                    ({applications.filter(a => a.status === tab).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm">
            <FileText className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No applications found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(app => (
              <div key={app.id} className={`bg-white rounded-xl shadow-sm border p-5 ${app.status === 'Hired' || app.status === 'Accepted' ? 'border-green-200' : 'border-gray-100'}`}>
                {(app.status === 'Hired' || app.status === 'Accepted') && (
                  <div className="mb-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg px-4 py-2 flex items-center gap-2">
                    🎉 Congratulations! You got the offer for this position!
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-semibold text-gray-900 text-lg cursor-pointer hover:text-primary-600"
                        onClick={() => navigate(`/jobs/${app.job_id}`)}>
                        {app.job_title}
                      </h3>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-gray-600 mt-1">{app.company}</p>
                    {app.location && <p className="text-sm text-gray-500 mt-0.5">{app.location}</p>}
                    {app.cover_letter && (
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2 bg-gray-50 p-2 rounded">
                        <span className="font-medium text-gray-600">Cover letter: </span>{app.cover_letter}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      Applied {new Date(app.applied_at || app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  {app.status === 'Applied' && (
                    <button onClick={() => setWithdrawId(app.id)}
                      className="flex items-center gap-1.5 text-sm text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 transition-colors flex-shrink-0">
                      <X size={14} /> Withdraw
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Withdraw Confirm Modal */}
      {withdrawId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Withdraw Application?</h3>
            </div>
            <p className="text-gray-600 mb-6">This action cannot be undone. Your application will be permanently withdrawn.</p>
            <div className="flex gap-3">
              <button onClick={() => setWithdrawId(null)} className="flex-1 btn-outline py-2.5">Cancel</button>
              <button onClick={handleWithdraw} disabled={withdrawing}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors disabled:opacity-50">
                {withdrawing ? 'Withdrawing...' : 'Yes, Withdraw'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyApplications;

