import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Public Pages
import Home from './pages/public/Home';
import JobsListing from './pages/public/JobsListing';
import JobDetails from './pages/public/JobDetails';
import Companies from './pages/public/Companies';
import CompanyProfilePublic from './pages/public/CompanyProfile';

// Job Seeker Pages
import ApplyJob from './pages/jobseeker/ApplyJob';
import MyApplications from './pages/jobseeker/MyApplications';
import Profile from './pages/jobseeker/Profile';
import SavedJobs from './pages/jobseeker/SavedJobs';
import SeekerDashboard from './pages/jobseeker/Dashboard';
import JobAlerts from './pages/jobseeker/JobAlerts';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import PostJob from './pages/recruiter/PostJob';
import ApplicantsList from './pages/recruiter/ApplicantsList';
import EditJob from './pages/recruiter/EditJob';
import MyJobs from './pages/recruiter/MyJobs';
import CompanyProfileRecruiter from './pages/recruiter/CompanyProfile';

// Shared Pages
import Messages from './pages/shared/Messages';
import Notifications from './pages/shared/Notifications';

// Misc
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <ErrorBoundary>
            <div className="min-h-screen bg-gray-50">
              <Navbar />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/jobs" element={<JobsListing />} />
                <Route path="/jobs/:id" element={<JobDetails />} />
                <Route path="/companies" element={<Companies />} />
                <Route path="/companies/:companyName" element={<CompanyProfilePublic />} />

                {/* Job Seeker Protected Routes */}
                <Route path="/apply/:id" element={
                  <ProtectedRoute allowedRoles={['jobseeker']}><ApplyJob /></ProtectedRoute>
                } />
                <Route path="/my-applications" element={
                  <ProtectedRoute allowedRoles={['jobseeker']}><MyApplications /></ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute allowedRoles={['jobseeker']}><Profile /></ProtectedRoute>
                } />
                <Route path="/saved-jobs" element={
                  <ProtectedRoute allowedRoles={['jobseeker']}><SavedJobs /></ProtectedRoute>
                } />
                <Route path="/seeker/dashboard" element={
                  <ProtectedRoute allowedRoles={['jobseeker']}><SeekerDashboard /></ProtectedRoute>
                } />
                <Route path="/job-alerts" element={
                  <ProtectedRoute allowedRoles={['jobseeker']}><JobAlerts /></ProtectedRoute>
                } />

                {/* Recruiter Protected Routes */}
                <Route path="/recruiter/dashboard" element={
                  <ProtectedRoute allowedRoles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>
                } />
                <Route path="/recruiter/post-job" element={
                  <ProtectedRoute allowedRoles={['recruiter']}><PostJob /></ProtectedRoute>
                } />
                <Route path="/recruiter/applicants/:id" element={
                  <ProtectedRoute allowedRoles={['recruiter']}><ApplicantsList /></ProtectedRoute>
                } />
                <Route path="/recruiter/edit-job/:id" element={
                  <ProtectedRoute allowedRoles={['recruiter']}><EditJob /></ProtectedRoute>
                } />
                <Route path="/recruiter/my-jobs" element={
                  <ProtectedRoute allowedRoles={['recruiter']}><MyJobs /></ProtectedRoute>
                } />
                <Route path="/recruiter/company-profile" element={
                  <ProtectedRoute allowedRoles={['recruiter']}><CompanyProfileRecruiter /></ProtectedRoute>
                } />

                {/* Shared Protected Routes */}
                <Route path="/messages" element={
                  <ProtectedRoute allowedRoles={['jobseeker', 'recruiter']}><Messages /></ProtectedRoute>
                } />
                <Route path="/notifications" element={
                  <ProtectedRoute allowedRoles={['jobseeker', 'recruiter']}><Notifications /></ProtectedRoute>
                } />

                {/* Catch all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </ErrorBoundary>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
