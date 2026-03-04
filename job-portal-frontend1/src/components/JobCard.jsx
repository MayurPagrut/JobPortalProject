import React from 'react';
import { MapPin, Briefcase, DollarSign, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const JobCard = ({ job, showApplicants = false }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/jobs/${job.id}`);
  };

  const handleViewApplicants = () => {
    navigate(`/recruiter/applicants/${job.id}`);
  };

  const postedDate = job.created_at || job.postedDate;
  const applicantsCount = job.applicants_count ?? job.total_applications ?? job.applicants ?? 0;

  return (
    <div className="card group cursor-pointer" onClick={handleViewDetails}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
            {job.title}
          </h3>
          <p className="text-lg text-gray-600 mt-1">{job.company}</p>
        </div>
        {job.salary && (
          <div className="flex items-center text-primary-600 font-semibold">
            <DollarSign size={18} />
            <span className="ml-1">{job.salary}</span>
          </div>
        )}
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
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {job.description}
        </p>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        {showApplicants ? (
          <>
            <span className="text-sm text-gray-600">
              {applicantsCount} applicant{applicantsCount !== 1 ? 's' : ''}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleViewApplicants();
              }}
              className="text-primary-600 font-medium text-sm hover:text-primary-700"
            >
              View Applicants →
            </button>
          </>
        ) : (
          <>
            {postedDate && (
              <span className="text-xs text-gray-500">
                {new Date(postedDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleViewDetails();
              }}
              className="text-primary-600 font-medium text-sm hover:text-primary-700"
            >
              View Details →
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default JobCard;