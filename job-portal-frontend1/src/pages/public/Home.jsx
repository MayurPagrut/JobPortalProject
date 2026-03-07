import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, Zap, CheckCircle, BarChart2, Code2, DollarSign,
  HeartPulse, TrendingUp, Palette, ShoppingCart, Cpu, BookOpen,
  ArrowRight, Briefcase, Users, Building2, Star,
} from 'lucide-react';

const CATEGORIES = [
  { label: 'Technology', icon: Code2, value: 'Technology' },
  { label: 'Finance', icon: DollarSign, value: 'Finance' },
  { label: 'Healthcare', icon: HeartPulse, value: 'Healthcare' },
  { label: 'Marketing', icon: TrendingUp, value: 'Marketing' },
  { label: 'Design', icon: Palette, value: 'Design' },
  { label: 'Sales', icon: ShoppingCart, value: 'Sales' },
  { label: 'Engineering', icon: Cpu, value: 'Engineering' },
  { label: 'Education', icon: BookOpen, value: 'Education' },
];

const FEATURES = [
  {
    icon: Search,
    title: 'Smart Search',
    desc: 'Find jobs matching your skills and preferences with our intelligent filtering system.',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Zap,
    title: 'Easy Apply',
    desc: 'Apply to multiple jobs in minutes with your saved resume and profile information.',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    icon: BarChart2,
    title: 'Track Applications',
    desc: 'Stay on top of every application with real-time status updates and notifications.',
    color: 'bg-green-100 text-green-600',
  },
];

const Home = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (category) => {
    navigate(`/jobs?category=${encodeURIComponent(category)}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
              Find Your{' '}
              <span className="text-yellow-300">Dream Job</span>
            </h1>
            <p className="text-xl text-primary-100 mb-10">
              Connect with top companies and discover thousands of opportunities that match your skills and ambitions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 font-semibold px-8 py-4 rounded-xl hover:bg-primary-50 transition-colors text-lg shadow-lg"
              >
                <Search size={20} />
                Browse Jobs
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-yellow-400 text-gray-900 font-semibold px-8 py-4 rounded-xl hover:bg-yellow-300 transition-colors text-lg shadow-lg"
              >
                Post a Job
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Briefcase className="text-primary-600" size={24} />
                <p className="text-3xl font-bold text-gray-900">10,000+</p>
              </div>
              <p className="text-gray-600">Open Jobs</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Building2 className="text-green-600" size={24} />
                <p className="text-3xl font-bold text-gray-900">5,000+</p>
              </div>
              <p className="text-gray-600">Companies</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Users className="text-purple-600" size={24} />
                <p className="text-3xl font-bold text-gray-900">50,000+</p>
              </div>
              <p className="text-gray-600">Candidates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose JobPortal?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Everything you need to find the perfect job or perfect candidate, all in one place.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center hover:shadow-md transition-shadow">
                <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                  <feature.icon size={32} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse by Category</h2>
            <p className="text-gray-600">Explore jobs in your field of expertise</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => handleCategoryClick(cat.value)}
                className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-100 hover:border-primary-300 hover:bg-primary-50 transition-all group"
              >
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors flex-shrink-0">
                  <cat.icon size={20} className="text-primary-600" />
                </div>
                <span className="font-medium text-gray-700 group-hover:text-primary-700">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-gray-600">Simple steps to get started</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Job Seekers */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                <Users className="text-primary-600" size={24} />
                For Job Seekers
              </h3>
              <div className="space-y-6">
                {[
                  { num: 1, title: 'Create Profile', desc: 'Sign up and build your professional profile with skills and experience.' },
                  { num: 2, title: 'Search Jobs', desc: 'Browse thousands of jobs and filter by location, type, and salary.' },
                  { num: 3, title: 'Apply & Track', desc: 'Apply with one click and track your application status in real time.' },
                ].map((step) => (
                  <div key={step.num} className="flex gap-4">
                    <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {step.num}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{step.title}</h4>
                      <p className="text-gray-600">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/register" className="mt-8 inline-flex items-center gap-2 btn-primary">
                Get Started <ArrowRight size={18} />
              </Link>
            </div>

            {/* Recruiters */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                <Building2 className="text-green-600" size={24} />
                For Recruiters
              </h3>
              <div className="space-y-6">
                {[
                  { num: 1, title: 'Post Job', desc: 'Create detailed job postings and reach thousands of qualified candidates.' },
                  { num: 2, title: 'Review Applicants', desc: 'Browse candidate profiles, resumes, and cover letters in one dashboard.' },
                  { num: 3, title: 'Hire', desc: 'Use our kanban pipeline to manage candidates through the hiring process.' },
                ].map((step) => (
                  <div key={step.num} className="flex gap-4">
                    <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {step.num}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{step.title}</h4>
                      <p className="text-gray-600">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/register" className="mt-8 inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors">
                Start Hiring <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Star className="mx-auto mb-4 text-yellow-300" size={40} />
          <h2 className="text-3xl font-bold mb-4">Ready to take the next step?</h2>
          <p className="text-primary-100 mb-8 text-lg">Join thousands of professionals who found their dream jobs through JobPortal.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-700 font-semibold px-8 py-3 rounded-xl hover:bg-primary-50 transition-colors">
              Create Free Account
            </Link>
            <Link to="/jobs" className="border-2 border-white text-white font-semibold px-8 py-3 rounded-xl hover:bg-primary-600 transition-colors">
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <Briefcase className="text-white" size={20} />
              </div>
              <span className="text-white text-xl font-bold">JobPortal</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <Link to="/jobs" className="hover:text-white transition-colors">Browse Jobs</Link>
              <Link to="/register" className="hover:text-white transition-colors">Post a Job</Link>
              <Link to="/login" className="hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="hover:text-white transition-colors">Register</Link>
              <Link to="/companies" className="hover:text-white transition-colors">Companies</Link>
            </div>
            <p className="text-sm">© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
