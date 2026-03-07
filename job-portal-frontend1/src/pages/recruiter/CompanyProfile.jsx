import React, { useState, useEffect } from 'react';
import { Building2, MapPin, Globe, Users, Save, Loader2, Edit3, X, Plus, Trash2 } from 'lucide-react';
import { companyAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

const RecruiterCompanyProfile = () => {
  const showToast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    company_name: '', tagline: '', description: '', website: '',
    location: '', company_size: '11-50', industry: '', logo_url: '',
    benefits: [],
  });
  const [benefitInput, setBenefitInput] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await companyAPI.getMyProfile();
        if (data.profile) {
          setProfile(data.profile);
          setForm({
            company_name: data.profile.company_name || '',
            tagline: data.profile.tagline || '',
            description: data.profile.description || '',
            website: data.profile.website || '',
            location: data.profile.location || '',
            company_size: data.profile.company_size || '11-50',
            industry: data.profile.industry || '',
            logo_url: data.profile.logo_url || '',
            benefits: data.profile.benefits || [],
          });
        } else {
          setEditing(true); // auto-open form if no profile yet
        }
      } catch {
        setEditing(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!form.company_name.trim()) { showToast('Company name is required', 'warning'); return; }
    setSaving(true);
    try {
      await companyAPI.saveProfile(form);
      showToast('Company profile saved!', 'success');
      setEditing(false);
      const data = await companyAPI.getMyProfile();
      setProfile(data.profile);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const addBenefit = () => {
    const b = benefitInput.trim();
    if (!b || form.benefits.includes(b)) return;
    setForm((f) => ({ ...f, benefits: [...f.benefits, b] }));
    setBenefitInput('');
  };

  const removeBenefit = (b) => setForm((f) => ({ ...f, benefits: f.benefits.filter((x) => x !== b) }));

  if (loading) return <div className="flex justify-center items-center min-h-96"><Loader2 className="animate-spin text-primary-600" size={40} /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Building2 className="text-primary-600" size={28} />Company Profile
        </h1>
        {!editing && profile && (
          <button onClick={() => setEditing(true)} className="btn-primary flex items-center gap-2">
            <Edit3 size={16} />Edit
          </button>
        )}
      </div>

      {!editing && profile ? (
        /* View Mode */
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-start gap-5">
              {profile.logo_url ? (
                <img src={profile.logo_url} alt="Logo" className="w-20 h-20 rounded-xl object-cover border border-gray-200" />
              ) : (
                <div className="w-20 h-20 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 size={36} className="text-primary-600" />
                </div>
              )}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{profile.company_name}</h2>
                {profile.tagline && <p className="text-gray-600 mt-1">{profile.tagline}</p>}
                <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
                  {profile.location && <span className="flex items-center gap-1"><MapPin size={14} />{profile.location}</span>}
                  {profile.company_size && <span className="flex items-center gap-1"><Users size={14} />{profile.company_size} employees</span>}
                  {profile.website && <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-600 hover:underline"><Globe size={14} />{profile.website}</a>}
                </div>
              </div>
            </div>
          </div>

          {profile.description && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-2">About</h3>
              <p className="text-gray-600 whitespace-pre-line">{profile.description}</p>
            </div>
          )}

          {profile.benefits?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Benefits & Perks</h3>
              <div className="flex flex-wrap gap-2">
                {profile.benefits.map((b) => (
                  <span key={b} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">✓ {b}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Edit Mode */
        <div className="card p-6 space-y-5">
          <div>
            <label className="form-label">Company Name *</label>
            <input className="input-field" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} placeholder="Acme Corp" />
          </div>
          <div>
            <label className="form-label">Tagline</label>
            <input className="input-field" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Short catchy description" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Industry</label>
              <input className="input-field" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Technology" />
            </div>
            <div>
              <label className="form-label">Company Size</label>
              <select className="input-field" value={form.company_size} onChange={(e) => setForm({ ...form, company_size: e.target.value })}>
                {COMPANY_SIZES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label flex items-center gap-1"><MapPin size={14} />Location</label>
              <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. San Francisco, CA" />
            </div>
            <div>
              <label className="form-label flex items-center gap-1"><Globe size={14} />Website</label>
              <input className="input-field" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://yourcompany.com" />
            </div>
          </div>
          <div>
            <label className="form-label">Logo URL</label>
            <input className="input-field" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label className="form-label">About</label>
            <textarea className="input-field h-32" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell candidates about your company culture, mission, and what makes you unique..." />
          </div>
          <div>
            <label className="form-label">Benefits & Perks</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {form.benefits.map((b) => (
                <span key={b} className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">
                  {b}
                  <button onClick={() => removeBenefit(b)} className="ml-1 text-green-400 hover:text-red-500"><X size={12} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input className="input-field flex-1" value={benefitInput} onChange={(e) => setBenefitInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())} placeholder="e.g. Remote Work, Health Insurance" />
              <button onClick={addBenefit} className="btn-outline flex items-center gap-1 flex-shrink-0"><Plus size={16} />Add</button>
            </div>
          </div>
          <div className="flex gap-2 pt-2 border-t border-gray-100">
            {profile && <button onClick={() => setEditing(false)} className="btn-outline flex items-center gap-2"><X size={16} />Cancel</button>}
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterCompanyProfile;
