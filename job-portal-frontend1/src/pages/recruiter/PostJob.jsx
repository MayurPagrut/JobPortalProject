import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, CheckCircle, Loader2 } from 'lucide-react';
import { jobsAPI } from '../../utils/api';

const PostJob = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    company: '',
    title: '',
    description: '',
    location: '',
    type: 'Full-time',
    salary: '',
    requirements: '',
    skills_required: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        requirements: formData.requirements
          ? formData.requirements.split('\n').map(r => r.trim()).filter(Boolean)
          : [],
        skills_required: formData.skills_required
          ? formData.skills_required.split(',').map(s => s.trim()).filter(Boolean)
          : [],
      };
      await jobsAPI.create(payload);
      setSubmitted(true);
    } catch (err) {
      console.error('Error posting job:', err);
      setError(err.message);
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
            <button onClick={() => navigate('/recruiter/dashboard')} className="flex-1 btn-primary">View Dashboard</button>
            <button onClick={() => { setSubmitted(false); setFormData({ company: '', title: '', description: '', location: '', type: 'Full-time', salary: '', requirements: '', skills_required: '' }); }} className="flex-1 btn-outline">Post Another</button>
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

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">{error}</div>
          )}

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
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Type <span className="text-red-500">*</span></label>
                <select name="type" value={formData.type} onChange={handleChange} className="input-field">
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Salary Range</label>
              <input type="text" name="salary" value={formData.salary} onChange={handleChange} className="input-field" placeholder="$80k - $120k" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Requirements (one per line)</label>
              <textarea name="requirements" rows="4" value={formData.requirements} onChange={handleChange} className="input-field resize-none" placeholder="3+ years experience in React&#10;Strong knowledge of TypeScript&#10;Experience with REST APIs"></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skills Required (comma separated)</label>
              <input type="text" name="skills_required" value={formData.skills_required} onChange={handleChange} className="input-field" placeholder="React, Node.js, PostgreSQL, TypeScript" />
            </div>

            <div className="flex gap-4 pt-4">
              <button type="submit" disabled={submitting} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
                {submitting ? <><Loader2 className="animate-spin" size={20} /> Publishing...</> : 'Publish Job'}
              </button>
              <button type="button" onClick={() => navigate('/recruiter/dashboard')} className="flex-1 btn-outline py-3">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
