import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Home, Search, ArrowLeft } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
    <div className="text-center max-w-md">
      <div className="text-8xl font-extrabold text-primary-600 mb-4">404</div>
      <div className="w-20 h-1 bg-primary-200 mx-auto mb-8 rounded-full" />
      <Briefcase size={48} className="mx-auto text-gray-400 mb-4" />
      <h1 className="text-2xl font-bold text-gray-900 mb-3">Page not found</h1>
      <p className="text-gray-500 mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center justify-center gap-2 btn-outline"
        >
          <ArrowLeft size={18} />
          Go Back
        </button>
        <Link to="/" className="inline-flex items-center justify-center gap-2 btn-primary">
          <Home size={18} />
          Home
        </Link>
        <Link to="/jobs" className="inline-flex items-center justify-center gap-2 btn-outline">
          <Search size={18} />
          Browse Jobs
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
