import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, FileText, Briefcase, Edit3, Save,
  X, Plus, Loader2, Upload, ExternalLink, Tags,
} from 'lucide-react';
import { usersAPI, uploadAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const Profile = () => {
  const showToast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({});
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await usersAPI.getProfile();
      setProfile(data.user);
      setForm({
        name: data.user.name || '',
        phone: data.user.phone || '',
        location: data.user.location || '',
        bio: data.user.bio || '',
        skills: data.user.skills || [],
        experience_years: data.user.experience_years || '',
        education: data.user.education || '',
        linkedin_url: data.user.linkedin_url || '',
        portfolio_url: data.user.portfolio_url || '',
        resume_url: data.user.resume_url || '',
        desired_role: data.user.desired_role || '',
        desired_salary: data.user.desired_salary || '',
      });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await usersAPI.updateProfile(form);
      showToast('Profile updated!', 'success');
      setEditing(false);
      fetchProfile();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = await uploadAPI.uploadResume(file);
      setForm((f) => ({ ...f, resume_url: data.fileUrl }));
      showToast('Resume uploaded!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill || form.skills.includes(skill)) return;
    setForm((f) => ({ ...f, skills: [...f.skills, skill] }));
    setSkillInput('');
  };

  const removeSkill = (s) => {
    setForm((f) => ({ ...f, skills: f.skills.filter((sk) => sk !== s) }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Loader2 className="animate-spin text-primary-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        {!editing ? (
          <button onClick={() => setEditing(true)} className="btn-primary flex items-center gap-2">
            <Edit3 size={16} />Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="btn-outline flex items-center gap-2">
              <X size={16} />Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Avatar & Basic Info */}
      <div className="card p-6 mb-6">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User size={36} className="text-primary-600" />
          </div>
          <div className="flex-1 space-y-4">
            {editing ? (
              <input
                className="input-field text-xl font-bold"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
              />
            ) : (
              <h2 className="text-2xl font-bold text-gray-900">{profile?.name}</h2>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Mail size={16} />
                <span className="text-sm">{profile?.email}</span>
              </div>
              {editing ? (
                <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
              ) : profile?.phone ? (
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone size={16} /><span className="text-sm">{profile.phone}</span>
                </div>
              ) : null}
              {editing ? (
                <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location (City, Country)" />
              ) : profile?.location ? (
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin size={16} /><span className="text-sm">{profile.location}</span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="card p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">About Me</h3>
        {editing ? (
          <textarea
            className="input-field h-28"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Write a short bio about yourself..."
          />
        ) : (
          <p className="text-gray-600">{profile?.bio || 'No bio added yet.'}</p>
        )}
      </div>

      {/* Skills */}
      <div className="card p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Tags size={20} />Skills
        </h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {(editing ? form.skills : profile?.skills || []).map((s) => (
            <span key={s} className="flex items-center gap-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
              {s}
              {editing && (
                <button onClick={() => removeSkill(s)} className="ml-1 text-primary-400 hover:text-red-500">
                  <X size={12} />
                </button>
              )}
            </span>
          ))}
          {(editing ? form.skills : profile?.skills || []).length === 0 && (
            <p className="text-gray-400 text-sm">No skills added yet.</p>
          )}
        </div>
        {editing && (
          <div className="flex gap-2">
            <input
              className="input-field flex-1"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Type a skill and press Enter"
            />
            <button onClick={addSkill} className="btn-outline flex items-center gap-1">
              <Plus size={16} />Add
            </button>
          </div>
        )}
      </div>

      {/* Professional Details */}
      <div className="card p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
            {editing ? (
              <input type="number" className="input-field" value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: e.target.value })} placeholder="e.g. 3" />
            ) : (
              <p className="text-gray-600">{profile?.experience_years ? `${profile.experience_years} years` : 'Not specified'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Desired Role</label>
            {editing ? (
              <input className="input-field" value={form.desired_role} onChange={(e) => setForm({ ...form, desired_role: e.target.value })} placeholder="e.g. Senior Frontend Developer" />
            ) : (
              <p className="text-gray-600">{profile?.desired_role || 'Not specified'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Education</label>
            {editing ? (
              <input className="input-field" value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} placeholder="e.g. B.S. Computer Science" />
            ) : (
              <p className="text-gray-600">{profile?.education || 'Not specified'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Desired Salary</label>
            {editing ? (
              <input className="input-field" value={form.desired_salary} onChange={(e) => setForm({ ...form, desired_salary: e.target.value })} placeholder="e.g. $80,000" />
            ) : (
              <p className="text-gray-600">{profile?.desired_salary || 'Not specified'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Links & Resume */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Links & Resume</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL</label>
            {editing ? (
              <input className="input-field" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/yourname" />
            ) : profile?.linkedin_url ? (
              <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline flex items-center gap-1 text-sm">
                {profile.linkedin_url} <ExternalLink size={14} />
              </a>
            ) : <p className="text-gray-400 text-sm">Not provided</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio URL</label>
            {editing ? (
              <input className="input-field" value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} placeholder="https://yourportfolio.com" />
            ) : profile?.portfolio_url ? (
              <a href={profile.portfolio_url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline flex items-center gap-1 text-sm">
                {profile.portfolio_url} <ExternalLink size={14} />
              </a>
            ) : <p className="text-gray-400 text-sm">Not provided</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Resume</label>
            {form.resume_url || profile?.resume_url ? (
              <div className="flex items-center gap-3">
                <a href={form.resume_url || profile?.resume_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary-600 hover:underline text-sm">
                  <FileText size={16} /> View Resume
                </a>
                {editing && (
                  <label className="cursor-pointer text-sm text-gray-600 hover:text-primary-600 flex items-center gap-1">
                    <Upload size={14} /> Replace
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
                  </label>
                )}
              </div>
            ) : editing ? (
              <label className="cursor-pointer flex items-center gap-2 border-2 border-dashed border-gray-300 rounded-xl p-4 text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors">
                {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                {uploading ? 'Uploading...' : 'Upload Resume (PDF, DOC, DOCX)'}
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} disabled={uploading} />
              </label>
            ) : (
              <p className="text-gray-400 text-sm">No resume uploaded</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
