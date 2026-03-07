import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Briefcase, LogOut, Menu, X, User, FileText, PlusCircle,
  Bookmark, MessageSquare, LayoutDashboard, Building2, Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationPanel from './NotificationPanel';
import { messagingAPI } from '../utils/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [msgUnread, setMsgUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchMsgCount = async () => {
      try {
        const data = await messagingAPI.getUnreadCount();
        setMsgUnread(data.unreadCount ?? 0);
      } catch { /* ignore */ }
    };
    fetchMsgCount();
    const interval = setInterval(fetchMsgCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const NavLink = ({ to, children, icon: Icon, onClick }) => (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        isActive(to)
          ? 'bg-primary-50 text-primary-700 font-medium'
          : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {Icon && <Icon size={18} />}
      {children}
    </Link>
  );

  const MsgLink = ({ onClick }) => (
    <Link
      to="/messages"
      onClick={onClick}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        isActive('/messages')
          ? 'bg-primary-50 text-primary-700 font-medium'
          : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      <span className="relative">
        <MessageSquare size={18} />
        {msgUnread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
            {msgUnread > 9 ? '9+' : msgUnread}
          </span>
        )}
      </span>
      Messages
    </Link>
  );

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <Briefcase className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold text-gray-900">JobPortal</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {!user ? (
              <>
                <NavLink to="/" icon={null}>Home</NavLink>
                <NavLink to="/jobs" icon={Briefcase}>Browse Jobs</NavLink>
                <NavLink to="/companies" icon={Building2}>Companies</NavLink>
                <NavLink to="/login">Sign In</NavLink>
                <Link to="/register" className="btn-primary ml-2">
                  Get Started
                </Link>
              </>
            ) : user.role === 'jobseeker' ? (
              <>
                <NavLink to="/jobs" icon={Briefcase}>Browse Jobs</NavLink>
                <NavLink to="/seeker/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
                <NavLink to="/my-applications" icon={FileText}>Applications</NavLink>
                <NavLink to="/saved-jobs" icon={Bookmark}>Saved</NavLink>
                <MsgLink />
                <div className="flex items-center gap-2 ml-3 pl-3 border-l border-gray-200">
                  <NotificationPanel />
                  <Link to="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <User size={16} className="text-primary-700" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-gray-600 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <NavLink to="/recruiter/dashboard" icon={Briefcase}>Dashboard</NavLink>
                <NavLink to="/recruiter/my-jobs" icon={FileText}>My Jobs</NavLink>
                <NavLink to="/recruiter/post-job" icon={PlusCircle}>Post Job</NavLink>
                <MsgLink />
                <div className="flex items-center gap-2 ml-3 pl-3 border-l border-gray-200">
                  <NotificationPanel />
                  <Link to="/recruiter/company-profile" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <User size={16} className="text-primary-700" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-gray-600 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            {!user ? (
              <div className="flex flex-col gap-2">
                <NavLink to="/" onClick={() => setMobileMenuOpen(false)}>Home</NavLink>
                <NavLink to="/jobs" icon={Briefcase} onClick={() => setMobileMenuOpen(false)}>Browse Jobs</NavLink>
                <NavLink to="/companies" icon={Building2} onClick={() => setMobileMenuOpen(false)}>Companies</NavLink>
                <NavLink to="/login" onClick={() => setMobileMenuOpen(false)}>Sign In</NavLink>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary mt-2">
                  Get Started
                </Link>
              </div>
            ) : user.role === 'jobseeker' ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg mb-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <User size={16} className="text-primary-700" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                </div>
                <NavLink to="/jobs" icon={Briefcase} onClick={() => setMobileMenuOpen(false)}>Browse Jobs</NavLink>
                <NavLink to="/seeker/dashboard" icon={LayoutDashboard} onClick={() => setMobileMenuOpen(false)}>Dashboard</NavLink>
                <NavLink to="/my-applications" icon={FileText} onClick={() => setMobileMenuOpen(false)}>My Applications</NavLink>
                <NavLink to="/saved-jobs" icon={Bookmark} onClick={() => setMobileMenuOpen(false)}>Saved Jobs</NavLink>
                <NavLink to="/profile" icon={User} onClick={() => setMobileMenuOpen(false)}>My Profile</NavLink>
                <MsgLink onClick={() => setMobileMenuOpen(false)} />
                <NavLink to="/notifications" icon={Bell} onClick={() => setMobileMenuOpen(false)}>Notifications</NavLink>
                <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-2">
                  <LogOut size={18} />Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg mb-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <User size={16} className="text-primary-700" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                </div>
                <NavLink to="/recruiter/dashboard" icon={Briefcase} onClick={() => setMobileMenuOpen(false)}>Dashboard</NavLink>
                <NavLink to="/recruiter/my-jobs" icon={FileText} onClick={() => setMobileMenuOpen(false)}>My Jobs</NavLink>
                <NavLink to="/recruiter/post-job" icon={PlusCircle} onClick={() => setMobileMenuOpen(false)}>Post Job</NavLink>
                <NavLink to="/recruiter/company-profile" icon={Building2} onClick={() => setMobileMenuOpen(false)}>Company Profile</NavLink>
                <MsgLink onClick={() => setMobileMenuOpen(false)} />
                <NavLink to="/notifications" icon={Bell} onClick={() => setMobileMenuOpen(false)}>Notifications</NavLink>
                <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-2">
                  <LogOut size={18} />Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
