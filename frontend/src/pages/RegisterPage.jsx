import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Tag
} from 'lucide-react';

function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    location: '',
    password: '',
    confirmPassword: '',
    role: 'buyer'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validations
    if (!formData.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!formData.email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }

    const cleanMobile = formData.mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const newUser = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        mobile: cleanMobile,
        location: formData.location.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: formData.role
      });

      // Role-based redirect
      if (redirect) {
        navigate(redirect);
      } else if (newUser?.role === 'seller') {
        navigate('/dashboard');
      } else {
        navigate('/buy-animals');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. An account with this email or mobile may already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#fdfbf7] min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-xl w-full space-y-6">
        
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
            Create Your Free Account
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            Join India's premier digital livestock marketplace. 100% free for individual farmers and dairy buyers.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* 1. Account Role Selector */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-2">
                Select Your Purpose
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* Buyer Option */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'buyer' })}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    formData.role === 'buyer'
                      ? 'border-forest-700 bg-forest-50/70 ring-2 ring-forest-700 shadow-sm'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <ShoppingBag className={`w-5 h-5 ${formData.role === 'buyer' ? 'text-forest-700' : 'text-gray-400'}`} />
                    {formData.role === 'buyer' && (
                      <span className="w-2 h-2 rounded-full bg-forest-700" />
                    )}
                  </div>
                  <div className="mt-2">
                    <span className="block font-black text-sm text-gray-900">Buy Livestock</span>
                    <span className="block text-[11px] text-gray-500 leading-tight mt-0.5">
                      Dairy cows, Murrah buffaloes, goats
                    </span>
                  </div>
                </button>

                {/* Seller Option */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'seller' })}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    formData.role === 'seller'
                      ? 'border-gold-500 bg-gold-50/70 ring-2 ring-gold-500 shadow-sm'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Tag className={`w-5 h-5 ${formData.role === 'seller' ? 'text-gold-600' : 'text-gray-400'}`} />
                    {formData.role === 'seller' && (
                      <span className="w-2 h-2 rounded-full bg-gold-600" />
                    )}
                  </div>
                  <div className="mt-2">
                    <span className="block font-black text-sm text-gray-900">Sell Livestock</span>
                    <span className="block text-[11px] text-gray-500 leading-tight mt-0.5">
                      Farmer, breeder, or dairy producer
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Personal Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="e.g. Ramesh Yadav"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Mobile Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    name="mobile"
                    required
                    maxLength={10}
                    placeholder="10-digit phone"
                    value={formData.mobile}
                    onChange={handleChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="ramesh@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Location (State / Village)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="location"
                    placeholder="e.g. Rohtak, Haryana"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>
            </div>

            {/* 3. Password Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Password (Min 6 chars)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Terms notice */}
            <p className="text-[11px] text-gray-500 leading-relaxed">
              By creating an account, you agree to PashuBazaar's community trust guidelines: transparent animal disclosures, physical inspection before payments, and respectful breeder trading.
            </p>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black rounded-2xl text-sm transition-all shadow-md shadow-forest-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Creating Your Account...' : `Register as ${formData.role === 'seller' ? 'Seller / Breeder' : 'Livestock Buyer'}`}</span>
              <ArrowRight className="w-4 h-4 text-gold-400" />
            </button>
          </form>

          {/* Login Link */}
          <div className="pt-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-600 font-medium">
              Already have an account?{' '}
              <Link
                to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                className="font-extrabold text-forest-700 hover:text-gold-600"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        {/* Benefits Micro-bar */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-500 pt-2">
          <div className="flex flex-col items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-forest-600" />
            <span className="font-semibold text-[11px]">100% Free Listing</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Sparkles className="w-4 h-4 text-gold-500" />
            <span className="font-semibold text-[11px]">Zero Brokerage</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-[11px]">Direct Phone/WhatsApp</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default RegisterPage;
