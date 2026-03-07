import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Briefcase, MapPin, DollarSign, FileText, Save, Trash2, XCircle,
  Loader2, AlertTriangle,
} from 'lucide-react';
import { jobsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'];
const EXP_LEVELS = ['Entry Level', 'Mid Level', 'Senior Level', 'Director', 'Executive'];
const EXPIRES = ['7', '14', '30', '60'];

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', requirements: '', location: '',
    job_type: 'Full-time', salary_min: '', salary_max: '',
    experience_level: 'Mid Level', skills_required: '',
    category: '', expires_after: '30', is_featured: false,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const job = await jobsAPI.getById(id);
        setForm({
          title: job.title || '',
          description: job.description || '',
          requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : (job.requirements || ''),
          location: job.location || '',
          job_type: job.type || job.job_type || 'Full-time',
          salary_min: job.salary_min || '',
          salary_max: job.salary_max || '',
          experience_level: job.experience_level || 'Mid Level',
          skills_required: Array.isArray(job.skills_required) ? job.skills_required.join(', ') : (job.skills_required || ''),
          category: job.category || '',
          expires_after: '30',
          is_featured: job.is_featured || false,
          status: job.status,
        });
      } catch (err) {
        showToast('Failed to load job', 'error');
        navigate('/recruiter/my-jobs');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSave = async (asDraft = false) => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        type: form.job_type || form.type,
        requirements: form.requirements
          ? form.requirements.split('\n').map(r => r.trim()).filter(Boolean)
          : [],
        skills_required: form.skills_required
          ? form.skills_required.split(',').map(s => s.trim()).filter(Boolean)
          : [],
      };
      if (asDraft) payload.status = 'draft';
      await jobsAPI.update(id, payload);
      showToast(asDraft ? 'Saved as draft' : 'Job updated!', 'success');
      navigate('/recruiter/my-jobs');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async () => {
    try {
      await jobsAPI.close(id);
      showToast('Job closed successfully', 'info');
      navigate('/recruiter/my-jobs');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await jobsAPI.delete(id);
      showToast('Job deleted', 'info');
      navigate('/recruiter/my-jobs');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const f = (field) => ({ value: form[field], onChange: (e) => setForm({ ...form, [field]: e.target.value }) });

  if (loading) {
    return <div className="flex justify-center items-center min-h-96"><Loader2 className="animate-spin text-primary-600" size={40} /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Briefcase className="text-primary-600" size={28} />Edit Job
      </h1>

      <div className="card p-6 space-y-5">
        {/* Title */}
        <div>
          <label className="form-label">Job Title *</label>
          <input className="input-field" {...f('title')} placeholder="e.g. Senior React Developer" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Job Type</label>
            <select className="input-field" {...f('job_type')}>
              {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Experience Level</label>
            <select className="input-field" {...f('experience_level')}>
              {EXP_LEVELS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label flex items-center gap-1"><MapPin size={14} />Location</label>
            <input className="input-field" {...f('location')} placeholder="e.g. New York or Remote" />
          </div>
          <div>
            <label className="form-label">Category</label>
            <input className="input-field" {...f('category')} placeholder="e.g. Technology" />
          </div>
          <div>
            <label className="form-label flex items-center gap-1"><DollarSign size={14} />Min Salary</label>
            <input type="number" className="input-field" {...f('salary_min')} placeholder="e.g. 50000" />
          </div>
          <div>
            <label className="form-label flex items-center gap-1"><DollarSign size={14} />Max Salary</label>
            <input type="number" className="input-field" {...f('salary_max')} placeholder="e.g. 80000" />
          </div>
          <div>
            <label className="form-label">Expires After (days)</label>
            <select className="input-field" {...f('expires_after')}>
              {EXPIRES.map((d) => <option key={d} value={d}>{d} days</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3 pt-6">
            <input type="checkbox" id="featured" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="w-4 h-4 accent-primary-600" />
            <label htmlFor="featured" className="text-sm font-medium text-gray-700">Featured listing</label>
          </div>
        </div>

        <div>
          <label className="form-label">Skills Required <span className="text-gray-400 font-normal">(comma-separated)</span></label>
          <input className="input-field" {...f('skills_required')} placeholder="React, Node.js, PostgreSQL" />
        </div>

        <div>
          <label className="form-label flex items-center gap-1"><FileText size={14} />Description *</label>
          <textarea className="input-field h-40" {...f('description')} placeholder="Describe the role, responsibilities, and company..." />
        </div>

        <div>
          <label className="form-label">Requirements</label>
          <textarea className="input-field h-32" {...f('requirements')} placeholder="List qualifications, experience, and must-haves..." />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
          <button onClick={() => handleSave(false)} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Changes
          </button>
          <button onClick={() => handleSave(true)} disabled={saving} className="btn-outline flex items-center gap-2">
            <FileText size={16} />Save as Draft
          </button>
          {form.status === 'active' && (
            <button onClick={() => setShowCloseConfirm(true)} className="flex items-center gap-2 px-4 py-2 border border-yellow-300 text-yellow-700 bg-yellow-50 rounded-xl hover:bg-yellow-100 transition-colors text-sm font-medium">
              <XCircle size={16} />Close Job
            </button>
          )}
          <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium ml-auto">
            <Trash2 size={16} />Delete
          </button>
        </div>
      </div>

      {/* Close Confirm Modal */}
      {showCloseConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <AlertTriangle className="text-yellow-500 mx-auto mb-3" size={40} />
            <h3 className="text-lg font-semibold text-center mb-2">Close this job?</h3>
            <p className="text-gray-500 text-sm text-center mb-6">No new applications will be accepted. Existing applications will remain.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowCloseConfirm(false)} className="btn-outline flex-1">Cancel</button>
              <button onClick={() => { setShowCloseConfirm(false); handleClose(); }} className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded-xl font-medium hover:bg-yellow-600">Close Job</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <AlertTriangle className="text-red-500 mx-auto mb-3" size={40} />
            <h3 className="text-lg font-semibold text-center mb-2">Delete this job?</h3>
            <p className="text-gray-500 text-sm text-center mb-6">This action cannot be undone. All applications to this job will also be removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn-outline flex-1">Cancel</button>
              <button onClick={() => { setShowDeleteConfirm(false); handleDelete(); }} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditJob;
