import React, { useState } from 'react';
import { MapPin, Briefcase, DollarSign, Calendar, Bookmark, Edit, Users } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { savedJobsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const JobCard = ({ job, showApplicants = false, showRecruiterActions = false, isSaved: isSavedProp = false, onSaveToggle }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(isSavedProp);
  const [saving, setSaving] = useState(false);

  const handleViewDetails = () => navigate(`/jobs/${job.id}`);
  const handleViewApplicants = () => navigate(`/recruiter/applicants/${job.id}`);
  const handleEditJob = () => navigate(`/recruiter/edit-job/${job.id}`);

  const handleSaveToggle = async (e) => {
    e.stopPropagation();
    if (!user || user.role !== 'jobseeker') return;
    setSaving(true);
    try {
      if (isSaved) {
        await savedJobsAPI.unsave(job.id);
        setIsSaved(false);
      } else {
        await savedJobsAPI.save(job.id);
        setIsSaved(true);
      }
      if (onSaveToggle) onSaveToggle(job.id, !isSaved);
    } catch (err) {
      console.error('Save toggle failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const postedDate = job.created_at || job.postedDate;
  const applicantsCount = job.applicants_count ?? job.total_applications ?? job.applicants ?? 0;
  const companyName = job.company_name || job.company;

  return (
    <div className="card group cursor-pointer" onClick={handleViewDetails}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
            {job.title}
          </h3>
          <Link
            to={`/companies/${encodeURIComponent(companyName)}`}
            onClick={e => e.stopPropagation()}
            className="text-lg text-gray-600 mt-1 hover:text-primary-600 transition-colors"
          >
            {companyName}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {job.salary && (
            <div className="flex items-center text-primary-600 font-semibold">
              <DollarSign size={18} />
              <span className="ml-1">{job.salary}</span>
            </div>
          )}
          {user?.role === 'jobseeker' && (
            <button
              onClick={handleSaveToggle}
              disabled={saving}
              className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
              title={isSaved ? 'Unsave job' : 'Save job'}
            >
              {isSaved ? <Bookmark size={18} className="text-primary-600 fill-primary-600" /> : <Bookmark size={18} />}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex items-center text-gray-600">
          <MapPin size={16} className="mr-1.5" />
          <span className="text-sm">{job.location}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <Briefcase size={16} className="mr-1.5" />
          <span className="text-sm">{job.type}</span>
        </div>
        {postedDate && (
          <div className="flex items-center text-gray-600">
            <Calendar size={16} className="mr-1.5" />
            <span className="text-sm">
              Posted {new Date(postedDate).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {job.description && (
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{job.description}</p>
      )}

      {job.skills_required?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills_required.slice(0, 3).map((skill, i) => (
            <span key={i} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{skill}</span>
          ))}
          {job.skills_required.length > 3 && (
            <span className="text-xs text-gray-400">+{job.skills_required.length - 3} more</span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        {showRecruiterActions ? (
          <>
            <span className="text-sm text-gray-600">{applicantsCount} applicant{applicantsCount !== 1 ? 's' : ''}</span>
            <div className="flex gap-2">
              <button onClick={e => { e.stopPropagation(); handleEditJob(); }} className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary-600">
                <Edit size={14} /> Edit
              </button>
              <button onClick={e => { e.stopPropagation(); handleViewApplicants(); }} className="flex items-center gap-1 text-sm text-primary-600 font-medium hover:text-primary-700">
                <Users size={14} /> Applicants →
              </button>
            </div>
          </>
        ) : showApplicants ? (
          <>
            <span className="text-sm text-gray-600">{applicantsCount} applicant{applicantsCount !== 1 ? 's' : ''}</span>
            <button onClick={e => { e.stopPropagation(); handleViewApplicants(); }} className="text-primary-600 font-medium text-sm hover:text-primary-700">View Applicants →</button>
          </>
        ) : (
          <>
            {postedDate && (
              <span className="text-xs text-gray-500">
                {new Date(postedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            )}
            <button onClick={e => { e.stopPropagation(); handleViewDetails(); }} className="text-primary-600 font-medium text-sm hover:text-primary-700">View Details →</button>
          </>
        )}
      </div>
    </div>
  );
};

export default JobCard;