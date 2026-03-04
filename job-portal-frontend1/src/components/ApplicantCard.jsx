import React from 'react';
import { Download, Mail, Calendar, Phone, MapPin } from 'lucide-react';
import StatusBadge from './StatusBadge';

const API_BASE = 'http://localhost:3000';

const ApplicantCard = ({ applicant, onStatusChange }) => {
  const name = applicant.applicant_name || applicant.name || 'Unknown';
  const email = applicant.applicant_email || applicant.email || '';
  const phone = applicant.applicant_phone || applicant.phone || '';
  const location = applicant.applicant_location || '';
  const appliedDate = applicant.created_at || applicant.appliedDate;

  const handleDownloadResume = () => {
    if (applicant.resume_url) {
      window.open(`${API_BASE}${applicant.resume_url}`, '_blank');
    } else {
      alert('No resume uploaded for this applicant');
    }
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 font-semibold text-lg">
              {name.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {name}
            </h3>
            <div className="flex items-center text-gray-600 text-sm mt-1">
              <Mail size={14} className="mr-1.5" />
              {email}
            </div>
            {phone && (
              <div className="flex items-center text-gray-600 text-sm mt-1">
                <Phone size={14} className="mr-1.5" />
                {phone}
              </div>
            )}
            {location && (
              <div className="flex items-center text-gray-600 text-sm mt-1">
                <MapPin size={14} className="mr-1.5" />
                {location}
              </div>
            )}
          </div>
        </div>
        <StatusBadge status={applicant.status} />
      </div>

      {applicant.cover_letter && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700 line-clamp-3">{applicant.cover_letter}</p>
        </div>
      )}

      {applicant.skills && applicant.skills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {applicant.skills.map((skill, i) => (
            <span key={i} className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full">{skill}</span>
          ))}
        </div>
      )}

      <div className="flex items-center text-gray-600 text-sm mb-4">
        <Calendar size={14} className="mr-1.5" />
        Applied on {appliedDate ? new Date(appliedDate).toLocaleDateString() : 'N/A'}
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <button
          onClick={handleDownloadResume}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          <Download size={16} />
          {applicant.resume_url ? 'Download Resume' : 'No Resume'}
        </button>

        {onStatusChange && (
          <div className="ml-auto flex gap-2">
            {applicant.status === 'Applied' && (
              <>
                <button
                  onClick={() => onStatusChange(applicant.id, 'Shortlisted')}
                  className="px-4 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                >
                  Shortlist
                </button>
                <button
                  onClick={() => onStatusChange(applicant.id, 'Rejected')}
                  className="px-4 py-1.5 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                >
                  Reject
                </button>
              </>
            )}
            {applicant.status === 'Shortlisted' && (
              <>
                <button
                  onClick={() => onStatusChange(applicant.id, 'Accepted')}
                  className="px-4 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                >
                  Accept
                </button>
                <button
                  onClick={() => onStatusChange(applicant.id, 'Rejected')}
                  className="px-4 py-1.5 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                >
                  Reject
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicantCard;