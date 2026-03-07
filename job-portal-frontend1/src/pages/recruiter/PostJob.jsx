import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, CheckCircle, Loader2, FileText } from 'lucide-react';
import { jobsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const PostJob = () => {
  const navigate = useNavigate();
  const showToast = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    company: '', title: '', description: '', location: '',
    type: 'Full-time', salary: '', requirements: '', skills_required: '',
    experience_level: 'Mid Level', category: '',
    salary_min: '', salary_max: '', expires_after: '30', is_featured: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e, asDraft = false) => {
    e && e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        status: asDraft ? 'draft' : 'active',
        requirements: formData.requirements
          ? formData.requirements.split('\n').map((r) => r.trim()).filter(Boolean)
          : [],
        skills_required: formData.skills_required
          ? formData.skills_required.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      };
      await jobsAPI.create(payload);
      setSubmitted(true);
      showToast(asDraft ? 'Job saved as draft!' : 'Job posted successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Posted Successfully!</h2>
          <p className="text-gray-600 mb-6">Your job posting for <strong>{formData.title}</strong> is now live.</p>
          <div className="flex gap-3">
            <button onClick={() => navigate('/recruiter/my-jobs')} className="flex-1 btn-primary">View My Jobs</button>
            <button onClick={() => { setSubmitted(false); setFormData({ company: '', title: '', description: '', location: '', type: 'Full-time', salary: '', requirements: '', skills_required: '', experience_level: 'Mid Level', category: '', salary_min: '', salary_max: '', expires_after: '30', is_featured: false }); }} className="flex-1 btn-outline">Post Another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Briefcase className="text-primary-600" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Post a New Job</h1>
              <p className="text-gray-600">Fill in the details to create a job posting</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name <span className="text-red-500">*</span></label>
                <input type="text" name="company" value={formData.company} onChange={handleChange} required className="input-field" placeholder="Acme Inc" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title <span className="text-red-500">*</span></label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} required className="input-field" placeholder="Senior Developer" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Description <span className="text-red-500">*</span></label>
              <textarea name="description" rows="6" value={formData.description} onChange={handleChange} required className="input-field resize-none" placeholder="Describe the role, responsibilities, and requirements..."></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location <span className="text-red-500">*</span></label>
                <input type="text" name="location" value={formData.location} onChange={handleChange} required className="input-field" placeholder="San Francisco, CA" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                <select name="type" value={formData.type} onChange={handleChange} className="input-field">
                  {['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
                <select name="experience_level" value={formData.experience_level} onChange={handleChange} className="input-field">
                  {['Entry Level', 'Mid Level', 'Senior Level', 'Director', 'Executive'].map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <input type="text" name="category" value={formData.category} onChange={handleChange} className="input-field" placeholder="e.g. Technology" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Min Salary ($)</label>
                <input type="number" name="salary_min" value={formData.salary_min} onChange={handleChange} className="input-field" placeholder="50000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Salary ($)</label>
                <input type="number" name="salary_max" value={formData.salary_max} onChange={handleChange} className="input-field" placeholder="80000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expires After</label>
                <select name="expires_after" value={formData.expires_after} onChange={handleChange} className="input-field">
                  <option value="7">7 days</option>
                  <option value="14">14 days</option>
                  <option value="30">30 days</option>
                  <option value="60">60 days</option>
                </select>
              </div>
              <div className="flex items-center gap-3 pt-6">
                <input type="checkbox" id="is_featured" name="is_featured" checked={formData.is_featured} onChange={handleChange} className="w-4 h-4 accent-primary-600" />
                <label htmlFor="is_featured" className="text-sm font-medium text-gray-700">Featured listing</label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Requirements <span className="text-gray-400 font-normal">(one per line)</span></label>
              <textarea name="requirements" rows="4" value={formData.requirements} onChange={handleChange} className="input-field resize-none" placeholder="3+ years experience in React&#10;Strong knowledge of TypeScript"></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skills Required <span className="text-gray-400 font-normal">(comma separated)</span></label>
              <input type="text" name="skills_required" value={formData.skills_required} onChange={handleChange} className="input-field" placeholder="React, Node.js, PostgreSQL" />
            </div>

            <div className="flex gap-4 pt-4">
              <button type="submit" disabled={submitting} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
                {submitting ? <><Loader2 className="animate-spin" size={20} />Publishing...</> : 'Publish Job'}
              </button>
              <button type="button" disabled={submitting} onClick={() => handleSubmit(null, true)} className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors">
                <FileText size={18} />Save Draft
              </button>
              <button type="button" onClick={() => navigate('/recruiter/dashboard')} className="px-6 py-3 btn-outline">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
