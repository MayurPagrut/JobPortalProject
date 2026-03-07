import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Loader2, LayoutGrid, List, Check, ChevronDown, FileText, Save, MessageSquare } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import KanbanBoard from '../../components/KanbanBoard';
import { applicationsAPI, jobsAPI, messagingAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const ALL_STATUSES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Rejected'];

const ApplicantsList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [applyingBulk, setApplyingBulk] = useState(false);
  const [notes, setNotes] = useState({}); // { appId: noteText }
  const [savingNote, setSavingNote] = useState({});
  const [expandedNotes, setExpandedNotes] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const [jobData, appsData] = await Promise.all([
          jobsAPI.getById(id),
          applicationsAPI.getJobApplications(id, { limit: 100 }),
        ]);
        setJob(jobData.job || jobData);
        const apps = appsData.applications || [];
        setApplicants(apps);
        // Initialize notes from existing data
        const initialNotes = {};
        apps.forEach(a => { if (a.notes) initialNotes[a.id] = a.notes; });
        setNotes(initialNotes);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await applicationsAPI.updateStatus(appId, { status: newStatus });
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
      showToast('Status updated', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleBulkUpdate = async () => {
    if (!bulkStatus || selectedIds.length === 0) return;
    setApplyingBulk(true);
    try {
      await applicationsAPI.bulkUpdateStatus({ applicationIds: selectedIds, status: bulkStatus });
      setApplicants(prev => prev.map(a => selectedIds.includes(a.id) ? { ...a, status: bulkStatus } : a));
      showToast(`Updated ${selectedIds.length} applications to "${bulkStatus}"`, 'success');
      setSelectedIds([]);
      setBulkStatus('');
    } catch (err) {
      showToast(err.message || 'Bulk update failed', 'error');
    } finally {
      setApplyingBulk(false);
    }
  };

  const handleSaveNote = async (appId) => {
    setSavingNote(prev => ({ ...prev, [appId]: true }));
    try {
      await applicationsAPI.addNote(appId, notes[appId] || '');
      showToast('Note saved', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save note', 'error');
    } finally {
      setSavingNote(prev => ({ ...prev, [appId]: false }));
    }
  };

  const handleMessageApplicant = async (app) => {
    try {
      const data = await messagingAPI.getOrCreate({ other_user_id: app.applicant_id, job_id: parseInt(id) });
      navigate('/messages', { state: { conversationId: data.conversation.id } });
    } catch (err) {
      showToast(err.message || 'Failed to open conversation', 'error');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    setSelectedIds(selectedIds.length === applicants.length ? [] : applicants.map(a => a.id));
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="text-primary-600 animate-spin" size={48} />
    </div>
  );

  if (!job) return (
    <div className="min-h-screen flex items-center justify-center">
      <h2 className="text-2xl font-bold">Job not found</h2>
    </div>
  );

  const statusCounts = {
    total: applicants.length,
    applied: applicants.filter(a => a.status === 'Applied').length,
    shortlisted: applicants.filter(a => a.status === 'Shortlisted').length,
    rejected: applicants.filter(a => a.status === 'Rejected').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate('/recruiter/my-jobs')} className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors">
          <ArrowLeft size={20} className="mr-2" /> Back to My Jobs
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
          <p className="text-gray-500 mt-1">{job.company_name || job.company} · {job.location}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total', value: statusCounts.total, color: 'gray' },
            { label: 'New', value: statusCounts.applied, color: 'blue' },
            { label: 'Shortlisted', value: statusCounts.shortlisted, color: 'green' },
            { label: 'Rejected', value: statusCounts.rejected, color: 'red' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 text-center">
              <p className={`text-2xl font-bold text-${s.color}-600`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5 flex flex-wrap items-center gap-3">
          {/* View Toggle */}
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <List size={15} /> List
            </button>
            <button onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${viewMode === 'kanban' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <LayoutGrid size={15} /> Kanban
            </button>
          </div>

          {/* Bulk Actions */}
          {viewMode === 'list' && (
            <div className="flex items-center gap-2 flex-wrap">
              {selectedIds.length > 0 && (
                <span className="text-sm text-gray-600">{selectedIds.length} selected</span>
              )}
              <select value={bulkStatus} onChange={e => setBulkStatus(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">Bulk change status...</option>
                {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={handleBulkUpdate} disabled={!bulkStatus || selectedIds.length === 0 || applyingBulk}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40 transition-colors">
                {applyingBulk ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Apply
              </button>
            </div>
          )}
        </div>

        {/* Kanban View */}
        {viewMode === 'kanban' && (
          <KanbanBoard applications={applicants} onStatusChange={handleStatusChange} />
        )}

        {/* List View */}
        {viewMode === 'list' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {applicants.length === 0 ? (
              <div className="text-center py-16">
                <Users className="mx-auto text-gray-300 mb-3" size={48} />
                <p className="text-gray-500">No applicants yet</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="p-4 text-left w-10">
                      <input type="checkbox" checked={selectedIds.length === applicants.length}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                    </th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Applicant</th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Applied</th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {applicants.map(app => (
                    <React.Fragment key={app.id}>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="p-4">
                          <input type="checkbox" checked={selectedIds.includes(app.id)}
                            onChange={() => toggleSelect(app.id)}
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                        </td>
                        <td className="p-4">
                          <p className="font-medium text-gray-900">{app.applicant_name || app.name}</p>
                          <p className="text-sm text-gray-500">{app.email}</p>
                          {app.resume_url && (
                            <a href={app.resume_url} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-primary-600 hover:underline flex items-center gap-1 mt-0.5">
                              <FileText size={11} /> Resume
                            </a>
                          )}
                        </td>
                        <td className="p-4 text-sm text-gray-500">
                          {new Date(app.applied_at || app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="p-4">
                          <select value={app.status} onChange={e => handleStatusChange(app.id, e.target.value)}
                            className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                            {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => setExpandedNotes(prev => ({ ...prev, [app.id]: !prev[app.id] }))}
                              className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 transition-colors">
                              <FileText size={14} /> Notes
                              <ChevronDown size={12} className={`transition-transform ${expandedNotes[app.id] ? 'rotate-180' : ''}`} />
                            </button>
                            <button onClick={() => handleMessageApplicant(app)}
                              title="Message applicant"
                              className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 transition-colors ml-2">
                              <MessageSquare size={14} /> Message
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedNotes[app.id] && (
                        <tr>
                          <td colSpan={5} className="px-4 pb-4 bg-gray-50">
                            <div className="flex gap-2">
                              <textarea
                                rows={3}
                                value={notes[app.id] || ''}
                                onChange={e => setNotes(prev => ({ ...prev, [app.id]: e.target.value }))}
                                placeholder="Add internal notes about this applicant..."
                                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                              />
                              <button onClick={() => handleSaveNote(app.id)} disabled={savingNote[app.id]}
                                className="flex items-center gap-1 px-3 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 self-start transition-colors disabled:opacity-50">
                                {savingNote[app.id] ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                Save
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicantsList;
