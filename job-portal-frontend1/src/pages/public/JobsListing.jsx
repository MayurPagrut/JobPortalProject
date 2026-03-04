import React, { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, SlidersHorizontal, Loader2 } from 'lucide-react';
import JobCard from '../../components/JobCard';
import { jobsAPI } from '../../utils/api';

const JobsListing = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalJobs, setTotalJobs] = useState(0);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { status: 'active' };
      if (searchTerm) params.search = searchTerm;
      if (location) params.location = location;
      if (jobType) params.type = jobType;

      const data = await jobsAPI.getAll(params);
      setJobs(data.jobs || []);
      setTotalJobs(data.pagination?.totalJobs || 0);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e?.preventDefault();
    fetchJobs();
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 100);
    return () => clearTimeout(timer);
  }, [jobType]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Find Your Dream Job</h1>
          <p className="text-xl text-primary-100 mb-8">
            Discover {totalJobs} opportunities waiting for you
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-lg p-2 flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 py-2 bg-gray-50 rounded-lg">
              <Search className="text-gray-400 mr-3" size={20} />
              <input
                type="text"
                placeholder="Job title or keyword"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500"
              />
            </div>
            <div className="flex-1 flex items-center px-4 py-2 bg-gray-50 rounded-lg">
              <MapPin className="text-gray-400 mr-3" size={20} />
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500"
              />
            </div>
            <button type="submit" className="btn-primary px-8 py-3 whitespace-nowrap">
              Search Jobs
            </button>
          </form>
        </div>
      </div>

      {/* Filters and Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {jobs.length} Jobs Found
            </h2>
            <p className="text-gray-600 mt-1">Based on your search criteria</p>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <SlidersHorizontal size={18} />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Filter Jobs</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                <select value={jobType} onChange={(e) => setJobType(e.target.value)} className="input-field">
                  <option value="">All Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <Loader2 className="mx-auto text-primary-600 mb-4 animate-spin" size={48} />
            <p className="text-gray-600">Loading jobs...</p>
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <button onClick={fetchJobs} className="btn-primary">Try Again</button>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {!loading && !error && jobs.length === 0 && (
          <div className="text-center py-12">
            <Briefcase className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-600">Try adjusting your search filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobsListing;