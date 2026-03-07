import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Edit3, Save, X, Loader2, CheckCircle } from 'lucide-react';
import { jobAlertsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const FREQUENCIES = ['daily', 'weekly', 'instant'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'];

const defaultForm = { keywords: '', location: '', job_type: '', frequency: 'daily' };

const JobAlerts = () => {
  const showToast = useToast();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetch();
  }, []);

  const fetch = async () => {
    try {
      const data = await jobAlertsAPI.getAll();
      setAlerts(data.alerts || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.keywords.trim()) {
      showToast('Keywords are required', 'warning');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await jobAlertsAPI.update(editingId, form);
        showToast('Alert updated!', 'success');
      } else {
        await jobAlertsAPI.create(form);
        showToast('Alert created!', 'success');
      }
      setForm(defaultForm);
      setShowForm(false);
      setEditingId(null);
      fetch();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (alert) => {
    setForm({ keywords: alert.keywords, location: alert.location || '', job_type: alert.job_type || '', frequency: alert.frequency });
    setEditingId(alert.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await jobAlertsAPI.delete(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      showToast('Alert deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cancelForm = () => { setShowForm(false); setForm(defaultForm); setEditingId(null); };

  if (loading) {
    return <div className="flex justify-center items-center min-h-96"><Loader2 className="animate-spin text-primary-600" size={40} /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="text-primary-600" size={28} />
          Job Alerts
        </h1>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} />New Alert
          </button>
        )}
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <CheckCircle size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">Job alerts will notify you by email when new matching jobs are posted. Make sure your email is verified.</p>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-6 mb-6 border-2 border-primary-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">{editingId ? 'Edit Alert' : 'Create New Alert'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Keywords *</label>
              <input className="input-field" value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="e.g. React Developer, Python, Data Science" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. New York, Remote" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
              <select className="input-field" value={form.job_type} onChange={(e) => setForm({ ...form, job_type: e.target.value })}>
                <option value="">Any type</option>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
              <select className="input-field" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                {FREQUENCIES.map((f) => <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={cancelForm} className="btn-outline flex items-center gap-2"><X size={16} />Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {editingId ? 'Update Alert' : 'Create Alert'}
            </button>
          </div>
        </div>
      )}

      {/* Alerts List */}
      {alerts.length === 0 ? (
        <div className="text-center py-16">
          <Bell size={48} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-lg font-semibold text-gray-500 mb-1">No job alerts</h3>
          <p className="text-gray-400 text-sm">Create an alert to get notified about new matching jobs.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className="card p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900">{alert.keywords}</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {alert.location && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{alert.location}</span>}
                  {alert.job_type && <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">{alert.job_type}</span>}
                  <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full capitalize">{alert.frequency}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleEdit(alert)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-primary-600 transition-colors">
                  <Edit3 size={16} />
                </button>
                <button onClick={() => handleDelete(alert.id)} className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobAlerts;
