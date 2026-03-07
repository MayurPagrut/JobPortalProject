import React, { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Briefcase, SlidersHorizontal, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import JobCard from '../../components/JobCard';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { jobsAPI } from '../../utils/api';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'];
const EXPERIENCE_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];
const POSTED_WITHIN_OPTIONS = [
  { label: 'Any time', value: '' },
  { label: 'Last 24 hours', value: '1' },
  { label: 'Last 7 days', value: '7' },
  { label: 'Last 30 days', value: '30' },
];
const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Oldest first', value: 'oldest' },
  { label: 'Most applicants', value: 'most_applicants' },
];

const JobsListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters from URL params
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [selectedTypes, setSelectedTypes] = useState(() => {
    const t = searchParams.get('type'); return t ? t.split(',') : [];
  });
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get('experience_level') || '');
  const [salaryMin, setSalaryMin] = useState(searchParams.get('salary_min') || '');
  const [salaryMax, setSalaryMax] = useState(searchParams.get('salary_max') || '');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState(() => {
    const s = searchParams.get('skills'); return s ? s.split(',') : [];
  });
  const [postedWithin, setPostedWithin] = useState(searchParams.get('posted_within') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [showFilters, setShowFilters] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalJobs: 0, totalPages: 1 });

  const page = parseInt(searchParams.get('page') || '1');

  const buildParams = useCallback((pg = page) => {
    const params = { status: 'active', sort: sortBy, page: pg, limit: 12 };
    if (searchTerm) params.search = searchTerm;
    if (location) params.location = location;
    if (selectedTypes.length) params.type = selectedTypes.join(',');
    if (experienceLevel) params.experience_level = experienceLevel;
    if (salaryMin) params.salary_min = salaryMin;
    if (salaryMax) params.salary_max = salaryMax;
    if (skills.length) params.skills = skills.join(',');
    if (postedWithin) params.posted_within = postedWithin;
    return params;
  }, [searchTerm, location, selectedTypes, experienceLevel, salaryMin, salaryMax, skills, postedWithin, sortBy, page]);

  const fetchJobs = useCallback(async (pg = page) => {
    setLoading(true);
    setError(null);
    try {
      const data = await jobsAPI.getAll(buildParams(pg));
      setJobs(data.jobs || []);
      setPagination({
        page: data.pagination?.currentPage || pg,
        totalJobs: data.pagination?.totalJobs || 0,
        totalPages: data.pagination?.totalPages || 1,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [buildParams, page]);

  useEffect(() => { fetchJobs(page); }, [page, sortBy]);

  const applyFilters = () => {
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (location) params.location = location;
    if (selectedTypes.length) params.type = selectedTypes.join(',');
    if (experienceLevel) params.experience_level = experienceLevel;
    if (salaryMin) params.salary_min = salaryMin;
    if (salaryMax) params.salary_max = salaryMax;
    if (skills.length) params.skills = skills.join(',');
    if (postedWithin) params.posted_within = postedWithin;
    params.sort = sortBy;
    params.page = '1';
    setSearchParams(params);
    fetchJobs(1);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setSearchTerm(''); setLocation(''); setSelectedTypes([]); setExperienceLevel('');
    setSalaryMin(''); setSalaryMax(''); setSkills([]); setPostedWithin(''); setSortBy('newest');
    setSearchParams({ page: '1' });
    fetchJobs(1);
  };

  const toggleType = (type) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const addSkill = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && skillInput.trim()) {
      e.preventDefault();
      const s = skillInput.trim().replace(/,$/, '');
      if (s && !skills.includes(s)) setSkills(prev => [...prev, s]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => setSkills(prev => prev.filter(s => s !== skill));

  const goToPage = (pg) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = String(pg);
    setSearchParams(params);
  };

  const hasActiveFilters = selectedTypes.length || experienceLevel || salaryMin || salaryMax || skills.length || postedWithin;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Find Your Dream Job</h1>
          <p className="text-primary-100 mb-6">{pagination.totalJobs} opportunities available</p>
          <form onSubmit={e => { e.preventDefault(); applyFilters(); }} className="bg-white rounded-xl shadow-lg p-2 flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 py-2 bg-gray-50 rounded-lg">
              <Search className="text-gray-400 mr-3 flex-shrink-0" size={20} />
              <input type="text" placeholder="Job title or keyword" value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500" />
            </div>
            <div className="flex-1 flex items-center px-4 py-2 bg-gray-50 rounded-lg">
              <MapPin className="text-gray-400 mr-3 flex-shrink-0" size={20} />
              <input type="text" placeholder="Location" value={location}
                onChange={e => setLocation(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500" />
            </div>
            <button type="submit" className="btn-primary px-8 py-3 whitespace-nowrap">Search Jobs</button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 flex-shrink-0`}>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900">Filters</h3>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-sm text-primary-600 hover:underline">Clear all</button>
                )}
              </div>

              {/* Job Type */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Job Type</h4>
                <div className="space-y-2">
                  {JOB_TYPES.map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={selectedTypes.includes(type)}
                        onChange={() => toggleType(type)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                      <span className="text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Experience Level */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Experience Level</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="exp" value="" checked={!experienceLevel}
                      onChange={() => setExperienceLevel('')}
                      className="border-gray-300 text-primary-600 focus:ring-primary-500" />
                    <span className="text-sm text-gray-700">Any</span>
                  </label>
                  {EXPERIENCE_LEVELS.map(exp => (
                    <label key={exp} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="exp" value={exp} checked={experienceLevel === exp}
                        onChange={() => setExperienceLevel(exp)}
                        className="border-gray-300 text-primary-600 focus:ring-primary-500" />
                      <span className="text-sm text-gray-700">{exp}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Salary Range */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Salary Range</h4>
                <div className="flex gap-2">
                  <input type="number" placeholder="Min" value={salaryMin}
                    onChange={e => setSalaryMin(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <input type="number" placeholder="Max" value={salaryMax}
                    onChange={e => setSalaryMax(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>

              {/* Skills */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Skills</h4>
                <input type="text" placeholder="Add skill, press Enter" value={skillInput}
                  onChange={e => setSkillInput(e.target.value)} onKeyDown={addSkill}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mb-2" />
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map(s => (
                      <span key={s} className="flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2 py-0.5 rounded-full">
                        {s}
                        <button onClick={() => removeSkill(s)}><X size={10} /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Posted Within */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Posted Within</h4>
                <div className="space-y-2">
                  {POSTED_WITHIN_OPTIONS.map(opt => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="posted" value={opt.value} checked={postedWithin === opt.value}
                        onChange={() => setPostedWithin(opt.value)}
                        className="border-gray-300 text-primary-600 focus:ring-primary-500" />
                      <span className="text-sm text-gray-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={applyFilters} className="w-full btn-primary py-2.5 text-sm">Apply Filters</button>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-5 gap-3">
              <div className="flex items-center gap-3">
                <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                  <SlidersHorizontal size={16} /> Filters {hasActiveFilters && <span className="bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{[...selectedTypes, experienceLevel, salaryMin, salaryMax, ...skills, postedWithin].filter(Boolean).length}</span>}
                </button>
                <p className="text-sm text-gray-600">{loading ? '...' : `${pagination.totalJobs} jobs found`}</p>
              </div>
              <select value={sortBy} onChange={e => { setSortBy(e.target.value); const p = Object.fromEntries(searchParams.entries()); p.sort = e.target.value; p.page = '1'; setSearchParams(p); }}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <LoadingSkeleton type="job" count={6} />
              </div>
            )}

            {error && !loading && (
              <div className="text-center py-12">
                <p className="text-red-600 mb-4">{error}</p>
                <button onClick={() => fetchJobs(page)} className="btn-primary">Try Again</button>
              </div>
            )}

            {!loading && !error && jobs.length > 0 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {jobs.map(job => <JobCard key={job.id} job={job} />)}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-8">
                    <button onClick={() => goToPage(page - 1)} disabled={page <= 1}
                      className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                      <ChevronLeft size={16} /> Previous
                    </button>
                    <span className="text-sm text-gray-600">Page {page} of {pagination.totalPages}</span>
                    <button onClick={() => goToPage(page + 1)} disabled={page >= pagination.totalPages}
                      className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                      Next <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}

            {!loading && !error && jobs.length === 0 && (
              <div className="text-center py-16">
                <Briefcase className="mx-auto text-gray-300 mb-4" size={56} />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
                <button onClick={clearFilters} className="btn-outline">Clear Filters</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobsListing;
