import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, Plus, Edit3, Users, TrendingUp, XCircle, Trash2,
  Loader2, Search, AlertTriangle, CheckCircle, Clock, FileText,
} from 'lucide-react';
import { jobsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const STATUS_TABS = ['all', 'active', 'draft', 'closed'];

const statusColor = (s) =>
  s === 'active' ? 'bg-green-100 text-green-700' :
  s === 'draft'  ? 'bg-yellow-100 text-yellow-700' :
  'bg-gray-100 text-gray-600';

const MyJobs = () => {
  const showToast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [closeId, setCloseId] = useState(null);

  useEffect(() => {
    load();
  }, [activeTab]);

  const load = async () => {
    setLoading(true);
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {};
      const data = await jobsAPI.getRecruiterJobs(params);
      setJobs(data.jobs || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    try {
      await jobsAPI.close(closeId);
      showToast('Job closed', 'info');
      setCloseId(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await jobsAPI.delete(deleteId);
      showToast('Job deleted', 'info');
      setDeleteId(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = jobs.filter((j) =>
    !search || j.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Briefcase className="text-primary-600" size={28} />My Jobs
        </h1>
        <Link to="/recruiter/post-job" className="btn-primary flex items-center gap-2">
          <Plus size={18} />Post New Job
        </Link>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'bg-white shadow-sm text-primary-700' : 'text-gray-600 hover:text-gray-900'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input-field pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs..."
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-primary-600" size={40} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No jobs found</p>
          <Link to="/recruiter/post-job" className="mt-4 inline-block btn-primary">Post your first job</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => (
            <div key={job.id} className="card p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${statusColor(job.status)}`}>
                      {job.status}
                    </span>
                    {job.is_featured && (
                      <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-yellow-100 text-yellow-700">Featured</span>
                    )}
                    {job.is_expired && (
                      <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700">Expired</span>
                    )}
                  </div>
                  <p className="text-gray-500 text-sm mt-1">{job.location} · {job.job_type}</p>
                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5"><Users size={15} />{job.total_applications ?? 0} applicants</span>
                    <span className="flex items-center gap-1.5"><TrendingUp size={15} className="text-yellow-500" />{job.shortlisted_count ?? 0} shortlisted</span>
                    <span className="flex items-center gap-1.5"><Clock size={15} />Posted {new Date(job.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link to={`/recruiter/applicants/${job.id}`} className="btn-outline text-sm py-1.5 flex items-center gap-1">
                    <Users size={15} />Applicants
                  </Link>
                  <Link to={`/recruiter/edit-job/${job.id}`} className="btn-primary text-sm py-1.5 flex items-center gap-1">
                    <Edit3 size={15} />Edit
                  </Link>
                  {job.status === 'active' && (
                    <button onClick={() => setCloseId(job.id)} className="p-2 rounded-lg text-yellow-600 hover:bg-yellow-50 transition-colors" title="Close job">
                      <XCircle size={18} />
                    </button>
                  )}
                  <button onClick={() => setDeleteId(job.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Close Confirm */}
      {closeId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <AlertTriangle className="text-yellow-500 mx-auto mb-3" size={36} />
            <h3 className="text-lg font-semibold text-center mb-2">Close this job?</h3>
            <p className="text-gray-500 text-sm text-center mb-5">No new applications will be accepted.</p>
            <div className="flex gap-3">
              <button onClick={() => setCloseId(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleClose} className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded-xl font-medium hover:bg-yellow-600">Close Job</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <AlertTriangle className="text-red-500 mx-auto mb-3" size={36} />
            <h3 className="text-lg font-semibold text-center mb-2">Delete this job?</h3>
            <p className="text-gray-500 text-sm text-center mb-5">This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleDelete} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyJobs;
