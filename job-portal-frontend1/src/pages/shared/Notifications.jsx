import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Loader2, CheckCircle } from 'lucide-react';
import { notificationsAPI } from '../../utils/api';
import { useToast } from '../../components/Toast';

const TYPE_ICONS = {
  application_received: '📨',
  status_changed: '🔔',
  new_message: '💬',
  job_alert: '🎯',
  default: '📌',
};

const Notifications = () => {
  const showToast = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await notificationsAPI.getAll();
        setNotifications(data.notifications || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const markRead = async (n) => {
    if (!n.is_read) {
      try {
        await notificationsAPI.markRead(n.id);
        setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, is_read: true } : x));
      } catch { /* ignore */ }
    }
    if (n.data?.jobId) navigate(`/jobs/${n.data.jobId}`);
  };

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      showToast('All marked as read', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const timeAgo = (d) => {
    const diff = Date.now() - new Date(d).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) return <div className="flex justify-center items-center min-h-96"><Loader2 className="animate-spin text-primary-600" size={40} /></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="text-primary-600" size={28} />
          Notifications
          {unreadCount > 0 && (
            <span className="ml-2 bg-primary-500 text-white text-sm px-2.5 py-0.5 rounded-full font-bold">{unreadCount}</span>
          )}
        </h1>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 btn-outline py-1.5">
            <CheckCheck size={16} />Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20">
          <Bell size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => markRead(n)}
              className={`w-full text-left rounded-2xl border p-4 transition-all hover:shadow-sm ${n.is_read
                ? 'bg-white border-gray-100'
                : 'bg-blue-50 border-blue-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl flex-shrink-0" role="img">
                  {TYPE_ICONS[n.type] || TYPE_ICONS.default}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-semibold text-sm ${n.is_read ? 'text-gray-900' : 'text-primary-900'}`}>{n.title}</p>
                    <span className="text-xs text-gray-400 flex-shrink-0">{timeAgo(n.created_at)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                </div>
                {!n.is_read && (
                  <div className="w-2.5 h-2.5 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
