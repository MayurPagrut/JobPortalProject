import React from 'react';
import { Download, Mail, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge';

const ApplicantCard = ({ applicant, onStatusChange }) => {
  const handleDownloadResume = () => {
    // TODO: Implement actual resume download
    // window.open(applicant.resumeUrl, '_blank');
    console.log('Download resume for:', applicant.name);
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 font-semibold text-lg">
              {applicant.name.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {applicant.name}
            </h3>
            <div className="flex items-center text-gray-600 text-sm mt-1">
              <Mail size={14} className="mr-1.5" />
              {applicant.email}
            </div>
          </div>
        </div>
        <StatusBadge status={applicant.status} />
      </div>

      <div className="flex items-center text-gray-600 text-sm mb-4">
        <Calendar size={14} className="mr-1.5" />
        Applied on {new Date(applicant.appliedDate).toLocaleDateString()}
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <button
          onClick={handleDownloadResume}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          <Download size={16} />
          Download Resume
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
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicantCard;