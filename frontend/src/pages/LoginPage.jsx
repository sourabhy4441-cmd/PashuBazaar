import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  UserCheck,
  Phone
} from 'lucide-react';

function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      setError('Please provide your email/mobile and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const loggedUser = await login(formData.email.trim(), formData.password);
      // Smart redirect: if explicit redirect is set, use it. Otherwise, sellers go to /dashboard, others to home
      if (redirect) {
        navigate(redirect);
      } else if (loggedUser?.role === 'seller' || loggedUser?.role === 'admin') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid email/mobile or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (email, password) => {
    setFormData({ email, password });
    setError('');
  };

  return (
    <div className="bg-[#fdfbf7] min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-md w-full space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <span className="flex items-center justify-center w-12 h-12 rounded-2xl bg-forest-700 text-white shadow-md shadow-forest-900/15 group-hover:scale-105 transition-transform">
              <span className="text-2xl">🐄</span>
            </span>
            <span className="text-3xl font-black font-serif text-forest-900 tracking-tight">
              Pashu<span className="text-gold-500">Bazaar</span>
            </span>
          </Link>
          
          <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight mt-2">
            Welcome Back
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xs mx-auto">
            Sign in to manage your livestock listings, check buyer inquiries, and trade cattle safely.
          </p>
        </div>

        {/* Error Alert Banner */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email or Mobile */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1.5">
                Email Address or Mobile Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="email"
                  required
                  autoComplete="username"
                  placeholder="ramesh.yadav@example.com or 9876543210"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none transition-all placeholder:text-gray-400 placeholder:font-normal"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* Password with Show/Hide Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800">
                  Password
                </label>
                <span className="text-xs text-gray-400 font-medium">Min 6 characters</span>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-11 py-3 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none transition-all placeholder:text-gray-400"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black rounded-2xl text-sm transition-all shadow-md shadow-forest-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to PashuBazaar'}</span>
              <ArrowRight className="w-4 h-4 text-gold-400" />
            </button>
          </form>

          {/* Create Account Link */}
          <div className="pt-4 border-t border-gray-100 text-center space-y-2">
            <p className="text-xs text-gray-600 font-medium">
              New to PashuBazaar?{' '}
              <Link
                to={`/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                className="font-extrabold text-forest-700 hover:text-gold-600"
              >
                Create a Free Account
              </Link>
            </p>
          </div>

          {/* Quick Demo Credentials for Evaluation */}
          <div className="pt-3 border-t border-gray-100 space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              <span>Quick One-Click Test Accounts</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('ramesh.yadav@example.com', 'Seller@123')}
                className="p-2.5 rounded-2xl bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-100 text-center transition-colors cursor-pointer"
              >
                <span className="block text-xs font-black">Seller</span>
                <span className="block text-[10px] text-gray-500">Ramesh</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('suresh.patel@example.com', 'Buyer@123')}
                className="p-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-100 text-center transition-colors cursor-pointer"
              >
                <span className="block text-xs font-black">Buyer</span>
                <span className="block text-[10px] text-gray-500">Suresh</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@pashubazaar.in', 'Admin@12345')}
                className="p-2.5 rounded-2xl bg-gold-50 hover:bg-gold-100 text-gold-900 border border-gold-200 text-center transition-colors cursor-pointer"
              >
                <span className="block text-xs font-black">Admin</span>
                <span className="block text-[10px] text-gray-500">Desk</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security Micro-footer */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <ShieldCheck className="w-4 h-4 text-forest-600" />
          <span>Encrypted JWT Sessions • Zero Brokerage Marketplace</span>
        </div>

      </div>
    </div>
  );
}

export default LoginPage;
