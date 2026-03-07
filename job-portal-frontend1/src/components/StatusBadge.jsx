import React from 'react';

const StatusBadge = ({ status }) => {
  const getStatusStyles = () => {
    switch (status?.toLowerCase()) {
      case 'applied': return 'bg-blue-100 text-blue-700';
      case 'screening': return 'bg-cyan-100 text-cyan-700';
      case 'shortlisted': return 'bg-green-100 text-green-700';
      case 'interview': return 'bg-purple-100 text-purple-700';
      case 'offer': return 'bg-yellow-100 text-yellow-800';
      case 'hired': return 'bg-emerald-100 text-emerald-700';
      case 'accepted': return 'bg-emerald-100 text-emerald-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'withdrawn': return 'bg-gray-100 text-gray-500';
      case 'active': return 'bg-green-100 text-green-700';
      case 'draft': return 'bg-yellow-100 text-yellow-700';
      case 'closed': return 'bg-gray-100 text-gray-600';
      case 'expired': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusStyles()}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
