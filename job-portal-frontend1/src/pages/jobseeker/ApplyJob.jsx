import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Upload, FileText, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { jobsAPI, applicationsAPI, uploadAPI } from '../../utils/api';

const ApplyJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ resume: null, coverLetter: '' });
  const [submitted, setSubmitted] = useState(false);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const data = await jobsAPI.getById(id);
        setJob(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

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
        <h2 className="text-2xl font-bold">{error || 'Job not found'}</h2>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-600 mb-6">Your application for <strong>{job.title}</strong> at {job.company} has been submitted.</p>
          <div className="flex gap-3">
            <button onClick={() => navigate('/my-applications')} className="flex-1 btn-primary">View Applications</button>
            <button onClick={() => navigate('/jobs')} className="flex-1 btn-outline">Browse Jobs</button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Upload resume first if provided
      let resumeUrl = null;
      if (formData.resume) {
        const uploadResult = await uploadAPI.uploadResume(formData.resume);
        resumeUrl = uploadResult.fileUrl;
      }

      // Submit application
      await applicationsAPI.apply({
        job_id: parseInt(id),
        cover_letter: formData.coverLetter,
        resume_url: resumeUrl
      });

      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(`/jobs/${id}`)} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft size={20} className="mr-2" />Back to job details
        </button>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Apply for Position</h1>
          <p className="text-gray-600">{job.title} at {job.company}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Application Details</h2>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Resume / CV</label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-400">
              <input type="file" id="resume" accept=".pdf,.doc,.docx" onChange={(e) => {
                const file = e.target.files[0];
                if (file) { setFormData({...formData, resume: file}); setFileName(file.name); }
              }} className="hidden" />
              <label htmlFor="resume" className="cursor-pointer">
                {fileName ? (
                  <div className="flex items-center justify-center gap-2 text-primary-600">
                    <FileText size={24} /><span className="font-medium">{fileName}</span>
                  </div>
                ) : (
                  <><Upload className="mx-auto text-gray-400 mb-3" size={32} /><p className="text-gray-900 font-medium mb-1">Click to upload resume</p><p className="text-sm text-gray-500">PDF, DOC, or DOCX (optional)</p></>
                )}
              </label>
            </div>
          </div>
          <div className="mb-6">
            <label htmlFor="coverLetter" className="block text-sm font-medium text-gray-700 mb-2">Cover Letter <span className="text-red-500">*</span></label>
            <textarea id="coverLetter" rows="8" required minLength={50} value={formData.coverLetter} onChange={(e) => setFormData({...formData, coverLetter: e.target.value})} className="input-field resize-none" placeholder="Tell us why you're a great fit (min 50 characters)..."></textarea>
            <p className="text-sm text-gray-500 mt-1">{formData.coverLetter.length}/50 characters minimum</p>
          </div>
          <button type="submit" disabled={submitting} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
            {submitting ? (<><Loader2 className="animate-spin" size={20} /> Submitting...</>) : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplyJob;