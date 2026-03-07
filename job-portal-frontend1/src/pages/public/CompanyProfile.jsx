import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Building2, MapPin, Globe, Users, Briefcase, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { companyAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';
import JobCard from '../../components/JobCard';

const CompanyProfilePublic = () => {
  const { companyName } = useParams();
  const showToast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await companyAPI.getPublic(companyName);
        setData(res);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [companyName]);

  if (loading) return <div className="flex justify-center items-center min-h-96"><Loader2 className="animate-spin text-primary-600" size={40} /></div>;

  if (!data?.profile) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
      <h2 className="text-xl font-semibold text-gray-500">Company profile not found</h2>
      <Link to="/companies" className="mt-4 inline-block btn-outline">← Back to Companies</Link>
    </div>
  );

  const { profile, jobs = [] } = data;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/companies" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6 transition-colors text-sm">
        <ArrowLeft size={16} />All Companies
      </Link>

      {/* Header */}
      <div className="card p-8 mb-6">
        <div className="flex items-start gap-6">
          {profile.logo_url ? (
            <img src={profile.logo_url} alt="" className="w-24 h-24 rounded-2xl object-cover border border-gray-200 flex-shrink-0" />
          ) : (
            <div className="w-24 h-24 bg-primary-100 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Building2 size={40} className="text-primary-600" />
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{profile.company_name}</h1>
            {profile.tagline && <p className="text-gray-600 text-lg mb-3">{profile.tagline}</p>}
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              {profile.location && <span className="flex items-center gap-1.5"><MapPin size={15} />{profile.location}</span>}
              {profile.company_size && <span className="flex items-center gap-1.5"><Users size={15} />{profile.company_size} employees</span>}
              {profile.industry && <span className="flex items-center gap-1.5"><Briefcase size={15} />{profile.industry}</span>}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-600 hover:underline">
                  <Globe size={15} />{profile.website}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      {profile.description && (
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">About Us</h2>
          <p className="text-gray-600 whitespace-pre-line leading-relaxed">{profile.description}</p>
        </div>
      )}

      {/* Benefits */}
      {profile.benefits?.length > 0 && (
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Benefits & Perks</h2>
          <div className="flex flex-wrap gap-3">
            {profile.benefits.map((b) => (
              <span key={b} className="flex items-center gap-1.5 bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-medium">
                <CheckCircle size={15} />{b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Open Jobs */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Briefcase className="text-primary-600" size={22} />
          Open Positions ({jobs.length})
        </h2>
        {jobs.length === 0 ? (
          <div className="text-center py-12 text-gray-400 card">
            <Briefcase size={36} className="mx-auto mb-2" />
            <p>No open positions right now</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyProfilePublic;
