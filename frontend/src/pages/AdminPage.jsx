import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  getAdminStats,
  getAdminUsers,
  getAdminUserDetails,
  toggleUserBlock,
  toggleSellerVerification,
  getAdminAnimals,
  getAdminAnimalDetails,
  updateListingStatus,
  deleteAdminAnimal,
  getAdminReports,
  updateReportStatus,
  deleteAdminReport,
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  toggleAdminCategory,
  deleteAdminCategory,
  getAdminLogs
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  Shield,
  Users,
  Tag,
  CheckCircle,
  Clock,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Ban,
  Check,
  X,
  ExternalLink,
  Search,
  LayoutDashboard,
  FileText,
  Layers,
  History,
  TrendingUp,
  MapPin,
  IndianRupee,
  Eye,
  Trash2,
  Plus,
  Edit2,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Filter,
  MessageSquare,
  AlertCircle
} from 'lucide-react';

function AdminPage() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  // Navigation & View State
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'listings' | 'users' | 'reports' | 'categories' | 'logs'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [bannerMsg, setBannerMsg] = useState(null);

  // Data States
  const [stats, setStats] = useState(null);
  const [animals, setAnimals] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [logs, setLogs] = useState([]);

  // Listings Filters
  const [listingSearch, setListingSearch] = useState('');
  const [listingStatusFilter, setListingStatusFilter] = useState('all');
  const [listingCategoryFilter, setListingCategoryFilter] = useState('all');

  // Users Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');

  // Reports Filters
  const [reportStatusFilter, setReportStatusFilter] = useState('all');

  // Modals
  const [inspectAnimal, setInspectAnimal] = useState(null);
  const [rejectModalAnimal, setRejectModalAnimal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Incomplete vaccination or health documentation');

  const [suspendModalUser, setSuspendModalUser] = useState(null);
  const [suspendReason, setSuspendReason] = useState('Violation of marketplace policies');

  const [categoryModal, setCategoryModal] = useState({ open: false, editing: null, name: '', hindiName: '', description: '', icon: '🐄', order: 0 });

  // Initial Data Fetch
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, animalsRes, usersRes, reportsRes, catsRes, logsRes] = await Promise.all([
        getAdminStats().catch(() => null),
        getAdminAnimals({ limit: 100 }).catch(() => ({ data: [] })),
        getAdminUsers({ limit: 100 }).catch(() => ({ data: [] })),
        getAdminReports({ limit: 100 }).catch(() => ({ data: [] })),
        getAdminCategories().catch(() => []),
        getAdminLogs({ limit: 50 }).catch(() => ({ data: [] }))
      ]);

      setStats(statsData || {});
      setAnimals(animalsRes?.data || []);
      setUsers(usersRes?.data || []);
      setReports(reportsRes?.data || []);
      setCategories(catsRes || []);
      setLogs(logsRes?.data || []);
    } catch (err) {
      console.error('Failed to load admin console data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login?redirect=/admin');
      return;
    }
    loadDashboardData();
  }, [user, navigate]);

  const showBanner = (text, type = 'success') => {
    setBannerMsg({ text, type });
    setTimeout(() => setBannerMsg(null), 4000);
  };

  // Action Helper with Feedback
  const executeAction = async (actionFn, successMsg) => {
    try {
      setActionLoading(true);
      await actionFn();
      if (successMsg) showBanner(successMsg, 'success');
      await loadDashboardData();
    } catch (err) {
      showBanner(err.response?.data?.message || err.message || 'Operation failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Moderation Actions
  const handleApproveListing = async (id, name) => {
    await executeAction(
      () => updateListingStatus(id, 'active'),
      `Listing "${name}" approved successfully.`
    );
  };

  const handleConfirmReject = async () => {
    if (!rejectModalAnimal) return;
    await executeAction(
      () => updateListingStatus(rejectModalAnimal._id, 'rejected', rejectionReason),
      `Listing "${rejectModalAnimal.title || rejectModalAnimal.name}" marked as rejected.`
    );
    setRejectModalAnimal(null);
  };

  const handleDeleteListing = async (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete "${name}"? This action cannot be undone.`)) {
      await executeAction(
        () => deleteAdminAnimal(id),
        `Listing "${name}" deleted from marketplace.`
      );
    }
  };

  // User Actions
  const handleConfirmSuspend = async () => {
    if (!suspendModalUser) return;
    await executeAction(
      () => toggleUserBlock(suspendModalUser._id, suspendReason),
      `User "${suspendModalUser.fullName}" suspension state updated.`
    );
    setSuspendModalUser(null);
  };

  const handleToggleVerification = async (id, name) => {
    await executeAction(
      () => toggleSellerVerification(id),
      `Seller verification updated for ${name}.`
    );
  };

  // Category Actions
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!categoryModal.name.trim()) return;

    if (categoryModal.editing) {
      await executeAction(
        () => updateAdminCategory(categoryModal.editing._id, {
          name: categoryModal.name,
          hindiName: categoryModal.hindiName,
          description: categoryModal.description,
          icon: categoryModal.icon,
          order: categoryModal.order
        }),
        `Category "${categoryModal.name}" updated successfully.`
      );
    } else {
      await executeAction(
        () => createAdminCategory({
          name: categoryModal.name,
          hindiName: categoryModal.hindiName,
          description: categoryModal.description,
          icon: categoryModal.icon,
          order: categoryModal.order
        }),
        `Category "${categoryModal.name}" created successfully.`
      );
    }
    setCategoryModal({ open: false, editing: null, name: '', hindiName: '', description: '', icon: '🐄', order: 0 });
  };

  const handleToggleCategory = async (id, name) => {
    await executeAction(
      () => toggleAdminCategory(id),
      `Category "${name}" visibility toggled.`
    );
  };

  const handleDeleteCategory = async (id, name) => {
    if (window.confirm(`Delete category "${name}"? Only categories with zero animals can be deleted.`)) {
      await executeAction(
        () => deleteAdminCategory(id),
        `Category "${name}" deleted.`
      );
    }
  };

  // Report Actions
  const handleReportStatus = async (id, status) => {
    await executeAction(
      () => updateReportStatus(id, status),
      `Report status changed to ${status}.`
    );
  };

  const handleDeleteReport = async (id) => {
    await executeAction(
      () => deleteAdminReport(id),
      'Report dismissed.'
    );
  };

  // Filtered Lists
  const pendingAnimalsCount = useMemo(() => {
    return animals.filter(a => a.status === 'pending' || !a.approved).length;
  }, [animals]);

  const filteredAnimals = useMemo(() => {
    return animals.filter((item) => {
      if (listingStatusFilter !== 'all') {
        if (listingStatusFilter === 'pending') {
          if (item.status !== 'pending' && item.approved) return false;
        } else if (item.status !== listingStatusFilter) {
          return false;
        }
      }
      if (listingCategoryFilter !== 'all') {
        if (item.category?.toLowerCase() !== listingCategoryFilter.toLowerCase()) return false;
      }
      if (listingSearch.trim()) {
        const q = listingSearch.toLowerCase();
        const matchesTitle = (item.title || item.name || '').toLowerCase().includes(q);
        const matchesBreed = (item.breed || '').toLowerCase().includes(q);
        const matchesSeller = (item.seller?.fullName || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesBreed && !matchesSeller) return false;
      }
      return true;
    });
  }, [animals, listingStatusFilter, listingCategoryFilter, listingSearch]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userStatusFilter === 'active' && u.isBlocked) return false;
      if (userStatusFilter === 'blocked' && !u.isBlocked) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        const matchesName = (u.fullName || '').toLowerCase().includes(q);
        const matchesEmail = (u.email || '').toLowerCase().includes(q);
        const matchesPhone = (u.mobile || '').includes(q);
        if (!matchesName && !matchesEmail && !matchesPhone) return false;
      }
      return true;
    });
  }, [users, userRoleFilter, userStatusFilter, userSearch]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (reportStatusFilter !== 'all' && r.status !== reportStatusFilter) return false;
      return true;
    });
  }, [reports, reportStatusFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h3 className="font-serif font-black text-xl text-forest-900">Loading PashuBazaar Admin Center</h3>
          <p className="text-xs text-gray-500 font-medium">Connecting to live database and security audit log</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f8f9f7] min-h-screen text-[#1a2e22]">
      {/* Feedback Toast */}
      {bannerMsg && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl border text-sm font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 ${
            bannerMsg.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {bannerMsg.type === 'error' ? <XCircle className="w-4 h-4 text-red-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          <span>{bannerMsg.text}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e5ece7] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-forest-800 text-gold-400 flex items-center justify-center shadow-md font-bold text-lg">
              🛡️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-black text-lg text-forest-950 tracking-tight">
                  Pashu<span className="text-gold-600">Bazaar</span> Command Center
                </span>
                <span className="bg-purple-100 text-purple-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-purple-200">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] text-gray-500 font-medium">Platform governance, animal moderation, and marketplace analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadDashboardData}
              disabled={actionLoading}
              className="px-3.5 py-2 bg-white hover:bg-forest-50 border border-gray-200 rounded-xl text-xs font-bold text-forest-800 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              title="Refresh live metrics"
            >
              <RotateCcw className={`w-3.5 h-3.5 text-forest-600 ${actionLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <Link
              to="/seller/dashboard"
              className="px-3 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-xl text-xs font-bold transition-colors hidden md:inline-block"
            >
              Seller View
            </Link>

            <Link
              to="/buyer/dashboard"
              className="px-3 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-xl text-xs font-bold transition-colors hidden md:inline-block"
            >
              Buyer View
            </Link>
          </div>
        </div>
      </header>

      {/* Main Admin Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-200">
          {[
            { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
            { id: 'listings', label: 'Listing Moderation', icon: Tag, badge: pendingAnimalsCount },
            { id: 'users', label: 'User Governance', icon: Users, count: users.length },
            { id: 'reports', label: 'Reports Review', icon: AlertTriangle, count: reports.filter(r => r.status === 'pending').length },
            { id: 'categories', label: 'Categories', icon: Layers, count: categories.length },
            { id: 'logs', label: 'Audit Trail', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-forest-700 text-white shadow-md shadow-forest-900/15'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-forest-50 hover:text-forest-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-gold-400' : 'text-gray-500'}`} />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="bg-amber-400 text-forest-950 text-[10px] px-1.5 py-0.2 rounded-full font-black animate-pulse">
                    {tab.badge}
                  </span>
                )}
                {tab.count !== undefined && !tab.badge && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: OVERVIEW & ANALYTICS ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Users */}
              <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Total Members</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-black text-forest-950">{stats?.users || users.length}</span>
                  <div className="p-2.5 bg-forest-50 rounded-2xl text-forest-700">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-gray-500 flex items-center gap-2 pt-1 border-t border-gray-100 font-semibold">
                  <span className="text-emerald-700">{stats?.userBreakdown?.sellers || 0} Sellers</span>
                  <span>•</span>
                  <span className="text-forest-800">{stats?.userBreakdown?.buyers || 0} Buyers</span>
                </div>
              </div>

              {/* Card 2: Active Published Cattle */}
              <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Active Listings</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-black text-emerald-700">{stats?.activeAnimals || 0}</span>
                  <div className="p-2.5 bg-emerald-50 rounded-2xl text-emerald-700">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-gray-500 flex items-center gap-2 pt-1 border-t border-gray-100 font-semibold">
                  <span className="text-amber-600">{stats?.pendingAnimals || pendingAnimalsCount} Pending review</span>
                  <span>•</span>
                  <span>{stats?.animalBreakdown?.sold || 0} Sold</span>
                </div>
              </div>

              {/* Card 3: Total Inquiries & Deals */}
              <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Buyer Inquiries</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-black text-forest-950">{stats?.inquiries?.total || 0}</span>
                  <div className="p-2.5 bg-forest-50 rounded-2xl text-forest-700">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-gray-500 flex items-center gap-2 pt-1 border-t border-gray-100 font-semibold">
                  <span className="text-indigo-700">{stats?.inquiries?.accepted || 0} Accepted Deals</span>
                  <span>•</span>
                  <span>High engagement</span>
                </div>
              </div>

              {/* Card 4: Catalog Valuation */}
              <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Marketplace Inventory</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl sm:text-3xl font-black text-forest-900">
                    ₹{((stats?.animalBreakdown?.totalValuation || 0) / 100000).toFixed(1)} Lakh
                  </span>
                  <div className="p-2.5 bg-gold-50 rounded-2xl text-gold-600">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-gray-500 pt-1 border-t border-gray-100 font-semibold">
                  Avg. Price: ₹{(stats?.animalBreakdown?.avgPrice || 0).toLocaleString('en-IN')} / animal
                </div>
              </div>
            </div>

            {/* Visual Distribution Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Breakdown */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="font-serif font-black text-lg text-forest-950">Livestock Category Breakdown</h3>
                    <p className="text-xs text-gray-500">Live listings distribution across animal species</p>
                  </div>
                  <span className="text-xs font-bold text-forest-700 bg-forest-50 px-3 py-1 rounded-full">
                    {animals.length} listings
                  </span>
                </div>

                <div className="space-y-4">
                  {(stats?.categoryDistribution || []).map((cat, idx) => {
                    const percentage = animals.length ? Math.round((cat.count / animals.length) * 100) : 0;
                    return (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-gray-800">{cat.category}</span>
                          <span className="text-gray-500">{cat.count} listings ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className="bg-forest-600 h-full rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Geographic Hubs */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="font-serif font-black text-lg text-forest-950">Top Cattle States &amp; Hubs</h3>
                    <p className="text-xs text-gray-500">Geographic origin of published livestock</p>
                  </div>
                  <span className="text-xs font-bold text-gold-700 bg-gold-50 px-3 py-1 rounded-full">
                    India Core Hubs
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(stats?.stateDistribution || []).map((st, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-forest-50/40 border border-forest-100/60 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-xs font-black text-forest-900 block">{st.state}</span>
                        <span className="text-[11px] text-gray-500">{st.count} cattle listed</span>
                      </div>
                      <MapPin className="w-4 h-4 text-forest-600" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                onClick={() => { setActiveTab('listings'); setListingStatusFilter('pending'); }}
                className="bg-white p-5 rounded-2xl border border-amber-200 hover:border-amber-400 bg-amber-50/20 transition-all cursor-pointer flex items-center justify-between shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">Moderation Queue</span>
                  <span className="text-lg font-black text-gray-900">{pendingAnimalsCount} listings awaiting review</span>
                </div>
                <ChevronRight className="w-5 h-5 text-amber-600" />
              </div>

              <div
                onClick={() => { setActiveTab('reports'); }}
                className="bg-white p-5 rounded-2xl border border-red-200 hover:border-red-400 bg-red-50/20 transition-all cursor-pointer flex items-center justify-between shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-red-800 uppercase tracking-wider block">Content Reports</span>
                  <span className="text-lg font-black text-gray-900">{reports.filter(r => r.status === 'pending').length} unreviewed flags</span>
                </div>
                <ChevronRight className="w-5 h-5 text-red-600" />
              </div>

              <div
                onClick={() => { setActiveTab('categories'); }}
                className="bg-white p-5 rounded-2xl border border-forest-200 hover:border-forest-400 bg-forest-50/20 transition-all cursor-pointer flex items-center justify-between shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-forest-800 uppercase tracking-wider block">Species Catalog</span>
                  <span className="text-lg font-black text-gray-900">{categories.length} active categories</span>
                </div>
                <ChevronRight className="w-5 h-5 text-forest-600" />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: LISTING MODERATION ================= */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold font-serif text-forest-950">Animal Listing Moderation Queue</h2>
                <p className="text-xs text-gray-500 mt-0.5">Approve genuine livestock listings, reject fraudulent posts with reasons, and view complete specs</p>
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 rounded-2xl text-xs font-bold text-gray-600">
                {['all', 'pending', 'active', 'rejected', 'sold', 'archived'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setListingStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-xl capitalize transition-all cursor-pointer ${
                      listingStatusFilter === status ? 'bg-white text-forest-800 shadow-sm font-black' : 'hover:text-gray-900'
                    }`}
                  >
                    {status}
                    {status === 'pending' && pendingAnimalsCount > 0 && (
                      <span className="ml-1 bg-amber-400 text-forest-950 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                        {pendingAnimalsCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search listings by breed, title, seller name..."
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <select
                value={listingCategoryFilter}
                onChange={(e) => setListingCategoryFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-forest-600 cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Listings Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/80 uppercase font-black text-gray-400 tracking-wider">
                    <th className="p-3.5">Livestock</th>
                    <th className="p-3.5">Category &amp; Breed</th>
                    <th className="p-3.5">Seller</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Moderator Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredAnimals.length > 0 ? (
                    filteredAnimals.map((item) => (
                      <tr key={item._id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="p-3.5 font-bold text-gray-900">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveImageUrl(item.images?.[0], item.category)}
                              alt={item.title || item.name}
                              onError={(e) => handleImageError(e, item.category)}
                              className="w-12 h-12 rounded-xl object-cover bg-gray-100 border border-gray-200"
                            />
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-sm text-gray-900 block line-clamp-1">{item.title || item.name}</span>
                              <span className="text-[11px] text-gray-400">Listed on {new Date(item.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <span className="font-extrabold text-forest-800 bg-forest-50 px-2.5 py-1 rounded-lg border border-forest-100">
                            {item.category} • {item.breed}
                          </span>
                        </td>

                        <td className="p-3.5 text-gray-700">
                          <div className="font-bold">{item.seller?.fullName || 'Seller'}</div>
                          <div className="text-[11px] text-gray-400">{item.seller?.mobile || 'No Phone'}</div>
                        </td>

                        <td className="p-3.5 font-black text-forest-900 text-sm">
                          ₹{item.price?.toLocaleString('en-IN')}
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                              item.status === 'active' && item.approved
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : item.status === 'rejected'
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : item.status === 'sold'
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {item.status === 'active' && item.approved ? 'Active' : item.status}
                          </span>
                        </td>

                        <td className="p-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {/* Inspect Details Button */}
                            <button
                              onClick={() => setInspectAnimal(item)}
                              className="p-2 bg-white border border-gray-200 hover:bg-forest-50 text-forest-700 rounded-xl font-bold transition-colors cursor-pointer"
                              title="Inspect complete specs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {/* Approve Button */}
                            {(!item.approved || item.status !== 'active') && (
                              <button
                                onClick={() => handleApproveListing(item._id, item.title || item.name)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1"
                                title="Approve and make live"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                            )}

                            {/* Reject Button */}
                            {item.status !== 'rejected' && (
                              <button
                                onClick={() => setRejectModalAnimal(item)}
                                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1"
                                title="Reject with reason"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            )}

                            {/* Delete Permanently Button */}
                            <button
                              onClick={() => handleDeleteListing(item._id, item.title || item.name)}
                              className="p-2 bg-white border border-gray-200 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-xl font-bold transition-colors cursor-pointer"
                              title="Delete listing permanently"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-400 font-medium">
                        No animal listings match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: USER GOVERNANCE ================= */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold font-serif text-forest-950">Marketplace User Accounts &amp; Governance</h2>
                <p className="text-xs text-gray-500 mt-0.5">Manage buyer and seller accounts, suspend fraudulent profiles, and grant breeder verification</p>
              </div>

              {/* Role Filter Pills */}
              <div className="flex gap-1.5 p-1 bg-gray-100 rounded-2xl text-xs font-bold text-gray-600">
                {['all', 'buyer', 'seller', 'admin'].map((role) => (
                  <button
                    key={role}
                    onClick={() => setUserRoleFilter(role)}
                    className={`px-3 py-1.5 rounded-xl capitalize transition-all cursor-pointer ${
                      userRoleFilter === role ? 'bg-white text-forest-800 shadow-sm font-black' : 'hover:text-gray-900'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Status Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search user by name, email, or mobile..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-forest-600 cursor-pointer"
              >
                <option value="all">All Account Statuses</option>
                <option value="active">Active Members</option>
                <option value="blocked">Suspended Accounts</option>
              </select>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/80 uppercase font-black text-gray-400 tracking-wider">
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Contact &amp; Location</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Breeder Verification</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Administrative Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="p-3.5 font-bold text-gray-900">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-forest-100 text-forest-800 font-bold flex items-center justify-center flex-shrink-0">
                              {(u.fullName || 'U').charAt(0)}
                            </div>
                            <div>
                              <span className="font-extrabold text-sm text-gray-900 block">{u.fullName}</span>
                              <span className="text-[10px] text-gray-400">Joined {new Date(u.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5 text-gray-700">
                          <div className="font-medium text-gray-800">{u.email}</div>
                          <div className="text-gray-400">{u.mobile} • {u.location || 'India'}</div>
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                              u.role === 'admin'
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : u.role === 'seller'
                                ? 'bg-forest-100 text-forest-800 border border-forest-200'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>

                        <td className="p-3.5">
                          {u.role === 'seller' ? (
                            <button
                              onClick={() => handleToggleVerification(u._id, u.fullName)}
                              className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                                u.isVerifiedSeller
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>{u.isVerifiedSeller ? 'Verified' : 'Verify'}</span>
                            </button>
                          ) : (
                            <span className="text-gray-400 text-[11px]">—</span>
                          )}
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                              u.isBlocked
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {u.isBlocked ? 'Suspended' : 'Active'}
                          </span>
                        </td>

                        <td className="p-3.5 text-right">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => {
                                if (u.isBlocked) {
                                  // Reactivate directly
                                  executeAction(
                                    () => toggleUserBlock(u._id, 'Account reactivated by administrator'),
                                    `Account reactivated for ${u.fullName}.`
                                  );
                                } else {
                                  setSuspendModalUser(u);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-xl font-bold transition-all text-xs cursor-pointer ${
                                u.isBlocked
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                              }`}
                            >
                              {u.isBlocked ? 'Reactivate' : 'Suspend Account'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-gray-400 font-medium">
                        No users found matching the search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 4: REPORTS REVIEW ================= */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold font-serif text-forest-950">Marketplace Reports &amp; Fraud Alerts</h2>
                <p className="text-xs text-gray-500 mt-0.5">Inspect user complaints regarding price fraud, inaccurate breed documentation, or animal welfare</p>
              </div>

              {/* Status Filter */}
              <div className="flex gap-1.5 p-1 bg-gray-100 rounded-2xl text-xs font-bold text-gray-600">
                {['all', 'pending', 'reviewed', 'resolved'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setReportStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-xl capitalize transition-all cursor-pointer ${
                      reportStatusFilter === status ? 'bg-white text-forest-800 shadow-sm font-black' : 'hover:text-gray-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {filteredReports.length > 0 ? (
              <div className="space-y-4">
                {filteredReports.map((rep) => (
                  <div key={rep._id} className="p-5 rounded-3xl border border-gray-200 bg-forest-50/20 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200/60 pb-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-red-700 bg-red-50 px-2.5 py-0.5 rounded-lg border border-red-200">
                            Flag: {rep.reason}
                          </span>
                          <span className="text-xs text-gray-400">• Filed {new Date(rep.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="text-xs text-gray-600 pt-1">
                          Reported by: <strong>{rep.reporter?.fullName || 'Buyer'}</strong> ({rep.reporter?.mobile || rep.reporter?.email})
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={rep.status}
                          onChange={(e) => handleReportStatus(rep._id, e.target.value)}
                          className="bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-forest-600 cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="resolved">Resolved</option>
                        </select>

                        <button
                          onClick={() => handleDeleteReport(rep._id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                          title="Dismiss report"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Animal Information Row */}
                    {rep.animal && (
                      <div className="flex items-center justify-between p-3 bg-white rounded-2xl border border-gray-100 text-xs">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-gray-400 uppercase text-[10px]">Flagged Animal:</span>
                          <span className="font-extrabold text-forest-900">{rep.animal.title || rep.animal.name}</span>
                          <span className="text-gray-500">• ₹{rep.animal.price?.toLocaleString('en-IN')}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            to={`/animal/${rep.animal._id}`}
                            className="px-2.5 py-1 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-lg font-bold flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>View Page</span>
                          </Link>

                          {rep.animal.status !== 'rejected' && (
                            <button
                              onClick={() => handleAction(() => updateListingStatus(rep.animal._id, 'rejected', `Reported: ${rep.reason}`))}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold"
                            >
                              Take Down Listing
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {rep.description && (
                      <div className="bg-white p-3.5 rounded-2xl border border-gray-100 text-xs text-gray-800 italic">
                        "{rep.description}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-gray-900 text-base">All clear! No reports in this filter</h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">Marketplace community members have reported no livestock policy violations.</p>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5: CATEGORY MANAGEMENT ================= */}
        {activeTab === 'categories' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold font-serif text-forest-950">Livestock Species &amp; Categories Catalog</h2>
                <p className="text-xs text-gray-500 mt-0.5">Configure available livestock types, Hindi nomenclature, and visibility across search and filters</p>
              </div>

              <button
                onClick={() => setCategoryModal({ open: true, editing: null, name: '', hindiName: '', description: '', icon: '🐄', order: categories.length + 1 })}
                className="px-4 py-2.5 bg-forest-700 hover:bg-forest-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 text-gold-400" />
                <span>Add Species Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((cat) => (
                <div key={cat._id} className="p-5 rounded-3xl border border-gray-200 bg-white hover:border-forest-300 transition-all space-y-3 shadow-sm flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{cat.icon || '🐄'}</span>
                        <div>
                          <h4 className="font-extrabold text-forest-950 text-base">{cat.name}</h4>
                          {cat.hindiName && <span className="text-xs text-gray-400 font-semibold">{cat.hindiName}</span>}
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          cat.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {cat.description || 'Verified Indian livestock category.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-600">
                      {cat.totalAnimals || 0} animals listed
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleCategory(cat._id, cat.name)}
                        className="px-2.5 py-1 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-bold border border-gray-200 cursor-pointer"
                        title="Toggle visibility"
                      >
                        {cat.isActive ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        onClick={() => setCategoryModal({
                          open: true,
                          editing: cat,
                          name: cat.name,
                          hindiName: cat.hindiName || '',
                          description: cat.description || '',
                          icon: cat.icon || '🐄',
                          order: cat.order || 0
                        })}
                        className="p-1.5 bg-gray-50 hover:bg-forest-50 text-forest-700 rounded-lg border border-gray-200 cursor-pointer"
                        title="Edit category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {(cat.totalAnimals === 0 || !cat.totalAnimals) && (
                        <button
                          onClick={() => handleDeleteCategory(cat._id, cat.name)}
                          className="p-1.5 bg-gray-50 hover:bg-red-50 text-red-600 rounded-lg border border-gray-200 cursor-pointer"
                          title="Delete category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 6: AUDIT TRAIL ================= */}
        {activeTab === 'logs' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold font-serif text-forest-950">Administrative Audit Trail</h2>
                <p className="text-xs text-gray-500 mt-0.5">Immutable chronological record of moderation interventions, user suspensions, and listing modifications</p>
              </div>

              <span className="text-xs font-bold text-forest-700 bg-forest-50 px-3 py-1 rounded-full">
                {logs.length} logged events
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/80 uppercase font-black text-gray-400 tracking-wider">
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Administrator</th>
                    <th className="p-3.5">Action</th>
                    <th className="p-3.5">Target</th>
                    <th className="p-3.5">Details &amp; Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.length > 0 ? (
                    logs.map((log) => (
                      <tr key={log._id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="p-3.5 text-gray-400 font-mono text-[11px] whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>

                        <td className="p-3.5 font-bold text-gray-900">
                          {log.adminName || log.admin?.fullName || 'Super Admin'}
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                              log.action?.includes('APPROVE') || log.action?.includes('VERIFY')
                                ? 'bg-emerald-100 text-emerald-800'
                                : log.action?.includes('REJECT') || log.action?.includes('BLOCK') || log.action?.includes('DELETE')
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>

                        <td className="p-3.5 font-semibold text-gray-800">
                          {log.targetType}: <span className="font-bold text-forest-900">{log.targetName || log.targetId}</span>
                        </td>

                        <td className="p-3.5 text-gray-600 max-w-xs truncate">
                          {log.details ? JSON.stringify(log.details) : '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-12 text-center text-gray-400 font-medium">
                        No administrative actions have been recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* ================= MODAL 1: INSPECT ANIMAL MODAL ================= */}
      {inspectAnimal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-forest-700 bg-forest-50 px-2 py-0.5 rounded-full">
                  Inspection Queue #{inspectAnimal._id.slice(-6)}
                </span>
                <h3 className="font-serif font-black text-xl text-forest-950">{inspectAnimal.title || inspectAnimal.name}</h3>
              </div>
              <button onClick={() => setInspectAnimal(null)} className="p-2 text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Image Preview */}
            <div className="h-60 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
              <img
                src={resolveImageUrl(inspectAnimal.images?.[0], inspectAnimal.category)}
                alt={inspectAnimal.title || inspectAnimal.name}
                onError={(e) => handleImageError(e, inspectAnimal.category)}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Core Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-forest-50/40 p-4 rounded-2xl border border-forest-100/60">
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Category</span>
                <span className="font-extrabold text-gray-900">{inspectAnimal.category}</span>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Breed</span>
                <span className="font-extrabold text-forest-800">{inspectAnimal.breed}</span>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Age &amp; Gender</span>
                <span className="font-bold text-gray-800">{inspectAnimal.age} Yrs • {inspectAnimal.gender}</span>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Price</span>
                <span className="font-black text-forest-900">₹{inspectAnimal.price?.toLocaleString('en-IN')}</span>
              </div>
              {inspectAnimal.milkProducing && (
                <>
                  <div>
                    <span className="text-gray-400 uppercase font-bold text-[10px] block">Daily Milk</span>
                    <span className="font-bold text-gray-800">{inspectAnimal.dailyMilkProduction} L / day</span>
                  </div>
                  <div>
                    <span className="text-gray-400 uppercase font-bold text-[10px] block">Lactation</span>
                    <span className="font-bold text-gray-800">{inspectAnimal.lactationNumber ? `${inspectAnimal.lactationNumber}nd` : '1st'}</span>
                  </div>
                </>
              )}
              <div className="col-span-2">
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Location</span>
                <span className="font-bold text-gray-800">{inspectAnimal.location?.district}, {inspectAnimal.location?.state}</span>
              </div>
            </div>

            {/* Seller Contact Details */}
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-1">
              <span className="font-bold text-gray-400 uppercase text-[10px]">Seller Profile:</span>
              <div className="font-extrabold text-gray-900 text-sm">{inspectAnimal.seller?.fullName || 'Seller'}</div>
              <div className="text-gray-600">Mobile: {inspectAnimal.seller?.mobile} • Email: {inspectAnimal.seller?.email}</div>
            </div>

            {/* Moderation Actions Footer */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setInspectAnimal(null)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 cursor-pointer"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  const a = inspectAnimal;
                  setInspectAnimal(null);
                  setRejectModalAnimal(a);
                }}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Reject Listing
              </button>

              <button
                type="button"
                onClick={() => {
                  const a = inspectAnimal;
                  setInspectAnimal(null);
                  handleApproveListing(a._id, a.title || a.name);
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                Approve Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: REJECT WITH REASON MODAL ================= */}
      {rejectModalAnimal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-serif font-black text-lg text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span>Reject Animal Listing</span>
              </h3>
              <button onClick={() => setRejectModalAnimal(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Please specify the rejection reason for <strong>"{rejectModalAnimal.title || rejectModalAnimal.name}"</strong>. The seller will receive a notification with this feedback.
            </p>

            <div className="space-y-3">
              {[
                'Incomplete vaccination or health documentation',
                'Unrealistic pricing or suspected fraud',
                'Low image quality or non-livestock photo',
                'Duplicate listing already posted',
                'Incorrect breed or age specifications'
              ].map((reasonOption) => (
                <label key={reasonOption} className="flex items-start gap-2.5 text-xs text-gray-800 cursor-pointer">
                  <input
                    type="radio"
                    name="rejectReason"
                    checked={rejectionReason === reasonOption}
                    onChange={() => setRejectionReason(reasonOption)}
                    className="mt-0.5 text-forest-700 focus:ring-forest-600"
                  />
                  <span>{reasonOption}</span>
                </label>
              ))}

              <div className="pt-2">
                <textarea
                  rows={2}
                  placeholder="Or enter a custom rejection explanation..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-forest-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setRejectModalAnimal(null)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: SUSPEND USER MODAL ================= */}
      {suspendModalUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-serif font-black text-lg text-gray-900 flex items-center gap-2">
                <Ban className="w-5 h-5 text-red-600" />
                <span>Suspend User Account</span>
              </h3>
              <button onClick={() => setSuspendModalUser(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Are you sure you want to suspend access for <strong>{suspendModalUser.fullName}</strong> ({suspendModalUser.email})? They will be unable to log in, post livestock, or contact breeders.
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-700 uppercase block">Reason for Suspension</label>
              <textarea
                rows={3}
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Explain the policy violation or reason..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-forest-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setSuspendModalUser(null)}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmSuspend}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Suspend Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 4: ADD/EDIT CATEGORY MODAL ================= */}
      {categoryModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveCategory} className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-serif font-black text-lg text-gray-900">
                {categoryModal.editing ? 'Edit Species Category' : 'Create Livestock Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModal({ open: false, editing: null, name: '', hindiName: '', description: '', icon: '🐄', order: 0 })}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-gray-700 block mb-1">Category Name (English)</label>
              <input
                type="text"
                required
                value={categoryModal.name}
                onChange={(e) => setCategoryModal({ ...categoryModal, name: e.target.value })}
                placeholder="e.g. Camel, Horse, Yak"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-gray-700 block mb-1">Hindi Name (हिंदी नाम)</label>
              <input
                type="text"
                value={categoryModal.hindiName}
                onChange={(e) => setCategoryModal({ ...categoryModal, hindiName: e.target.value })}
                placeholder="e.g. ऊँट, घोड़ा, याक"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-700 block mb-1">Emoji Icon</label>
                <input
                  type="text"
                  value={categoryModal.icon}
                  onChange={(e) => setCategoryModal({ ...categoryModal, icon: e.target.value })}
                  placeholder="🐄"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-center text-lg focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-gray-700 block mb-1">Display Order</label>
                <input
                  type="number"
                  value={categoryModal.order}
                  onChange={(e) => setCategoryModal({ ...categoryModal, order: e.target.value })}
                  placeholder="1"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-gray-700 block mb-1">Description</label>
              <textarea
                rows={2}
                value={categoryModal.description}
                onChange={(e) => setCategoryModal({ ...categoryModal, description: e.target.value })}
                placeholder="Short marketplace description of breeds under this species..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setCategoryModal({ open: false, editing: null, name: '', hindiName: '', description: '', icon: '🐄', order: 0 })}
                className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-forest-700 hover:bg-forest-800 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                {categoryModal.editing ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

export default AdminPage;
