import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Search, MapPin, Users, Briefcase, Loader2 } from 'lucide-react';
import { companyAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const Companies = () => {
  const showToast = useToast();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await companyAPI.getAll(search ? { search } : {});
        setCompanies(data.companies || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-3 flex items-center justify-center gap-3">
          <Building2 className="text-primary-600" size={32} />
          Explore Companies
        </h1>
        <p className="text-gray-500">Discover great places to work</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mx-auto mb-8">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input-field pl-11 rounded-full"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies..."
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-primary-600" size={40} />
        </div>
      ) : companies.length === 0 ? (
        <div className="text-center py-20">
          <Building2 size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No companies found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <Link
              key={company.id}
              to={`/companies/${encodeURIComponent(company.company_name)}`}
              className="card p-6 hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start gap-4">
                {company.logo_url ? (
                  <img src={company.logo_url} alt="" className="w-14 h-14 rounded-xl object-cover border border-gray-200 flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Building2 size={24} className="text-primary-600" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors truncate">
                    {company.company_name}
                  </h3>
                  {company.industry && <p className="text-sm text-gray-500 truncate">{company.industry}</p>}
                  {company.tagline && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{company.tagline}</p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 mt-4 text-sm text-gray-500">
                {company.location && (
                  <span className="flex items-center gap-1"><MapPin size={13} />{company.location}</span>
                )}
                {company.company_size && (
                  <span className="flex items-center gap-1"><Users size={13} />{company.company_size}</span>
                )}
                {company.open_jobs_count > 0 && (
                  <span className="flex items-center gap-1 text-primary-600 font-medium ml-auto">
                    <Briefcase size={13} />{company.open_jobs_count} open jobs
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Companies;
