import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile, changeUserPassword } from '../services/api';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  Clock,
  Sparkles
} from 'lucide-react';

function BuyerProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    location: user?.location || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ text: '', type: 'success' });
  const [passwordMsg, setPasswordMsg] = useState({ text: '', type: 'success' });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setProfileLoading(true);
      setProfileMsg({ text: '', type: 'success' });
      const updated = await updateUserProfile(profileForm);
      updateUser(updated);
      setProfileMsg({ text: 'Personal information updated successfully!', type: 'success' });
      setTimeout(() => setProfileMsg({ text: '', type: 'success' }), 3500);
    } catch (err) {
      setProfileMsg({ text: err.message || 'Failed to update profile.', type: 'error' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      setPasswordMsg({ text: 'New password must be at least 6 characters long.', type: 'error' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ text: 'New passwords do not match.', type: 'error' });
      return;
    }

    try {
      setPasswordLoading(true);
      setPasswordMsg({ text: '', type: 'success' });
      await changeUserPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordMsg({ text: 'Password changed successfully!', type: 'success' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPasswordMsg({ text: '', type: 'success' }), 3500);
    } catch (err) {
      setPasswordMsg({ text: err.message || 'Failed to change password. Verify your current password.', type: 'error' });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Breadcrumb Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e5ece7]">
          <Link
            to="/buyer/dashboard"
            className="inline-flex items-center gap-2 text-sm font-bold text-forest-700 hover:text-forest-900 group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Buyer Dashboard</span>
          </Link>

          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Buyer Account Settings
          </span>
        </div>

        {/* Overview Header Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-emerald-700 text-white font-serif font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-emerald-900/15 border-2 border-emerald-600 flex-shrink-0">
              {user?.fullName?.charAt(0) || 'B'}
            </div>
            
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight">
                  {user?.fullName}
                </h1>
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Livestock Buyer</span>
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                {user?.email} • {user?.mobile} • Member since {new Date(user?.createdAt || Date.now()).getFullYear()}
              </p>
            </div>
          </div>

          <Link
            to="/buy-animals"
            className="px-5 py-2.5 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-sm transition-all"
          >
            Explore Animals
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Personal Information Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-bold font-serif text-forest-900">Personal Information</h2>
              <p className="text-xs text-gray-500 mt-0.5">Manage your registered name, phone, and delivery address</p>
            </div>

            {profileMsg.text && (
              <div className={`p-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 ${
                profileMsg.type === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}>
                {profileMsg.type === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Mobile Number (For Seller Inquiries)
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={profileForm.mobile}
                    onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Primary Location / District / State
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Ludhiana, Punjab"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-gray-900 font-semibold focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="w-full py-3.5 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black rounded-2xl text-sm transition-all shadow-md shadow-forest-900/15 cursor-pointer disabled:opacity-50 mt-2"
              >
                {profileLoading ? 'Saving Profile...' : 'Save Personal Details'}
              </button>
            </form>
          </div>

          {/* RIGHT: Change Password Card (5 Cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-bold font-serif text-forest-900">Security &amp; Password</h2>
              <p className="text-xs text-gray-500 mt-0.5">Ensure your PashuBazaar account remains secure</p>
            </div>

            {passwordMsg.text && (
              <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                passwordMsg.type === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}>
                {passwordMsg.type === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  New Password (Min 6 chars)
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                </div>
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full py-3 bg-gray-800 hover:bg-black text-white font-bold rounded-2xl text-xs sm:text-sm transition-all shadow-sm cursor-pointer disabled:opacity-50 mt-1"
              >
                {passwordLoading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>

            <div className="pt-4 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck className="w-4 h-4 text-forest-600 flex-shrink-0" />
              <span>Passwords are encrypted with bcrypt before storing.</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default BuyerProfilePage;
