import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getSellerStats,
  getSellerListings,
  deleteAnimal,
  markAnimalAsSold,
  archiveAnimal,
  getSellerInquiries,
  updateInquiryStatus,
  replyToInquiry,
  requestSellerVerification
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  Tag,
  CheckCircle2,
  Clock,
  Award,
  MessageSquare,
  PlusCircle,
  Edit,
  Trash2,
  Archive,
  Phone,
  ShieldCheck,
  User,
  ExternalLink,
  Search,
  RotateCcw,
  MapPin,
  Eye,
  AlertCircle,
  Send,
  ChevronDown,
  ChevronUp,
  MessageCircle
} from 'lucide-react';

function SellerDashboardPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('listings');
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    pendingListings: 0,
    soldAnimals: 0,
    totalViews: 0,
    totalFavorites: 0
  });
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listingFilter, setListingFilter] = useState('all');
  const [listingSearch, setListingSearch] = useState('');
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [verifying, setVerifying] = useState(false);
  const [replyTextMap, setReplyTextMap] = useState({});
  const [replySendingId, setReplySendingId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, listingsData, inquiriesData] = await Promise.all([
        getSellerStats().catch(() => ({})),
        getSellerListings().catch(() => []),
        getSellerInquiries().catch(() => [])
      ]);
      setStats(statsData || {});
      setListings(listingsData || []);
      setInquiries(inquiriesData || []);
    } catch (err) {
      console.error('Failed to load seller dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/seller/dashboard');
      return;
    }
    loadData();
  }, [user, navigate]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete the listing "${name || 'this animal'}"?`)) return;
    try {
      await deleteAnimal(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
      const statsData = await getSellerStats().catch(() => ({}));
      setStats(statsData || {});
    } catch (err) {
      alert(err.message || 'Failed to delete listing.');
    }
  };

  const handleSold = async (id) => {
    try {
      await markAnimalAsSold(id);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to update animal status.');
    }
  };

  const handleArchive = async (id) => {
    try {
      await archiveAnimal(id);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to archive animal.');
    }
  };

  const handleUpdateInquiry = async (id, status) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) =>
        prev.map((inq) => (inq._id === id ? { ...inq, status } : inq))
      );
    } catch (err) {
      alert(err.message || 'Failed to update inquiry status.');
    }
  };

  const handleSendReply = async (id) => {
    const text = (replyTextMap[id] || '').trim();
    if (!text) return;
    try {
      setReplySendingId(id);
      const updated = await replyToInquiry(id, text);
      setInquiries((prev) =>
        prev.map((inq) => (inq._id === id ? updated : inq))
      );
      setReplyTextMap((prev) => ({ ...prev, [id]: '' }));
    } catch (err) {
      alert(err.message || 'Failed to send reply to inquiry.');
    } finally {
      setReplySendingId(null);
    }
  };

  const handleVerifyRequest = async () => {
    try {
      setVerifying(true);
      const res = await requestSellerVerification();
      if (res.data) updateUser(res.data);
      alert('Seller verification successfully activated for your account!');
    } catch (err) {
      alert(err.message || 'Verification request failed.');
    } finally {
      setVerifying(false);
    }
  };

  // Filter listings
  const filteredListings = listings.filter((item) => {
    const matchesStatus =
      listingFilter === 'all' ? true :
      listingFilter === 'active' ? (item.status === 'active' && item.approved) :
      listingFilter === 'pending' ? (item.status === 'pending' || !item.approved) :
      listingFilter === 'sold' ? item.status === 'sold' :
      listingFilter === 'archived' ? item.status === 'archived' : true;

    const matchesSearch = !listingSearch ? true :
      (item.title && item.title.toLowerCase().includes(listingSearch.toLowerCase())) ||
      (item.name && item.name.toLowerCase().includes(listingSearch.toLowerCase())) ||
      (item.breed && item.breed.toLowerCase().includes(listingSearch.toLowerCase())) ||
      (item.category && item.category.toLowerCase().includes(listingSearch.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  // Filter inquiries
  const filteredInquiries = inquiries.filter((inq) => {
    if (inquiryFilter === 'all') return true;
    return (inq.status || 'pending').toLowerCase() === inquiryFilter.toLowerCase();
  });

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* 1. SELLER WELCOME HEADER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-forest-700 text-white font-serif font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-forest-900/15 border-2 border-forest-600 flex-shrink-0">
              {user?.fullName?.charAt(0) || 'S'}
            </div>
            
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight">
                  {user?.fullName}
                </h1>
                
                {user?.isVerifiedSeller ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Verified Breeder</span>
                  </span>
                ) : (
                  <button
                    onClick={handleVerifyRequest}
                    disabled={verifying}
                    className="text-xs font-bold px-3 py-1 rounded-full bg-gold-100 hover:bg-gold-200 text-gold-900 transition-colors border border-gold-300 cursor-pointer"
                  >
                    {verifying ? 'Activating...' : 'Verify Seller Account'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 font-medium">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-forest-600" />
                  <span>{user?.location || 'India'}</span>
                </span>
                <span>•</span>
                <span>Mobile: <strong className="text-gray-800">{user?.mobile || 'Not set'}</strong></span>
                <span>•</span>
                <span>Seller since {new Date(user?.createdAt || Date.now()).getFullYear()}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/seller/profile"
              className="px-5 py-3 rounded-2xl border border-gray-200 bg-white hover:bg-forest-50 text-forest-800 font-bold text-sm transition-all shadow-sm flex items-center gap-2"
            >
              <User className="w-4 h-4 text-forest-600" />
              <span>Seller Profile</span>
            </Link>

            <Link
              to="/sell-animal"
              className="flex items-center gap-2 px-6 py-3.5 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black rounded-2xl transition-all shadow-md shadow-forest-900/15 text-sm sm:text-base flex-shrink-0"
            >
              <PlusCircle className="w-5 h-5 text-gold-400" />
              <span>List New Animal</span>
            </Link>
          </div>
        </div>

        {/* 2. SELLER OVERVIEW METRICS */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Total Listed</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900">{stats.totalListings || listings.length}</span>
              <div className="p-2 rounded-2xl bg-forest-50 text-forest-700">
                <Tag className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Active Stock</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-emerald-700">
                {stats.activeListings ?? listings.filter((l) => l.status === 'active' && l.approved).length}
              </span>
              <div className="p-2 rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Pending Review</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-amber-700">
                {stats.pendingListings ?? listings.filter((l) => l.status === 'pending' || !l.approved).length}
              </span>
              <div className="p-2 rounded-2xl bg-amber-50 text-amber-700">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Animals Sold</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-blue-700">
                {stats.soldAnimals ?? listings.filter((l) => l.status === 'sold').length}
              </span>
              <div className="p-2 rounded-2xl bg-blue-50 text-blue-700">
                <Award className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#e5ece7] shadow-sm space-y-2 col-span-2 lg:col-span-1 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Buyer Inquiries</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-gold-600">{inquiries.length}</span>
              <div className="p-2 rounded-2xl bg-gold-50 text-gold-600">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. TABS: MY LIVESTOCK VS BUYER INQUIRIES */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5ece7] pb-3">
          <button
            onClick={() => setActiveTab('listings')}
            className={`px-5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'listings'
                ? 'bg-forest-700 text-white shadow-md shadow-forest-900/15'
                : 'bg-white hover:bg-forest-50 text-gray-700 border border-gray-200'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>My Livestock Inventory ({listings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer flex items-center gap-2 relative ${
              activeTab === 'inquiries'
                ? 'bg-forest-700 text-white shadow-md shadow-forest-900/15'
                : 'bg-white hover:bg-forest-50 text-gray-700 border border-gray-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Buyer Inquiries ({inquiries.length})</span>
            {inquiries.some((i) => i.status === 'pending') && (
              <span className="w-2.5 h-2.5 rounded-full bg-gold-500 animate-pulse ml-1" />
            )}
          </button>
        </div>

        {/* 4. TAB 1: LIVESTOCK INVENTORY */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-gray-100/80 rounded-2xl text-xs font-bold text-gray-600">
                {['all', 'active', 'pending', 'sold', 'archived'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setListingFilter(status)}
                    className={`px-3.5 py-2 rounded-xl capitalize transition-all cursor-pointer ${
                      listingFilter === status
                        ? 'bg-white text-forest-800 shadow-sm font-black'
                        : 'hover:text-gray-900 hover:bg-white/50'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <input
                  type="text"
                  placeholder="Filter by breed, name..."
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                  className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-9 pr-3.5 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <div className="w-10 h-10 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-500 font-semibold text-sm">Loading your livestock listings...</p>
              </div>
            ) : filteredListings.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {filteredListings.map((item) => (
                  <div
                    key={item._id}
                    className="py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-forest-50/20 p-3 rounded-2xl transition-colors"
                  >
                    <div className="flex items-center gap-4 sm:gap-5">
                      <img
                        src={resolveImageUrl(item.images?.[0], item.category)}
                        alt={item.title || item.name}
                        onError={(e) => handleImageError(e, item.category)}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-gray-100 border border-gray-200 flex-shrink-0 shadow-sm"
                        loading="lazy"
                      />
                      
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-forest-800 bg-forest-50 px-2.5 py-0.5 rounded-lg border border-forest-100">
                            {item.category}
                          </span>
                          <span className="text-xs text-gray-500 font-semibold">{item.breed} • {item.age} Yrs • {item.gender}</span>
                          
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            item.status === 'active' && item.approved ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                            item.status === 'sold' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            item.status === 'pending' || !item.approved ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                            'bg-gray-200 text-gray-700'
                          }`}>
                            {item.status === 'active' && !item.approved ? 'Pending Review' : item.status}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-gray-900 text-base sm:text-lg leading-snug hover:text-forest-700">
                          <Link to={`/animal/${item._id}`} className="hover:text-forest-700 flex items-center gap-1.5">
                            <span>{item.title || item.name}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                          </Link>
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                          <span className="font-black text-forest-900 text-base">₹{item.price?.toLocaleString('en-IN')}</span>
                          <span>• Views: <strong className="text-gray-800">{item.views || 0}</strong></span>
                          {item.milkProducing && (
                            <span>• Milk: <strong className="text-forest-700">{item.dailyMilkProduction || 0} L/day</strong></span>
                          )}
                          <span>• Listed: {new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap self-end sm:self-center">
                      <Link
                        to={`/sell-animal?edit=${item._id}`}
                        className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-forest-50 text-gray-700 hover:text-forest-800 transition-colors shadow-sm"
                        title="Edit listing details"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>

                      {item.status !== 'sold' && (
                        <button
                          onClick={() => handleSold(item._id)}
                          className="px-3 py-2 rounded-xl border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 text-xs font-bold transition-colors cursor-pointer shadow-sm"
                        >
                          Mark Sold
                        </button>
                      )}

                      <button
                        onClick={() => handleArchive(item._id)}
                        className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer shadow-sm"
                        title={item.status === 'archived' ? 'Restore listing' : 'Archive listing'}
                      >
                        <Archive className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(item._id, item.title || item.name)}
                        className="p-2.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 transition-colors cursor-pointer shadow-sm"
                        title="Delete listing permanently"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-forest-50 text-forest-700 mx-auto flex items-center justify-center text-2xl font-bold">
                  🌾
                </div>
                <h3 className="text-xl font-bold text-gray-900">No livestock found</h3>
                <p className="text-gray-500 text-sm max-w-sm mx-auto">
                  {listingSearch
                    ? `No listings match "${listingSearch}".`
                    : 'You have not listed any animals matching this filter.'}
                </p>
                <div className="pt-2">
                  <Link
                    to="/sell-animal"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-forest-700 text-white font-bold rounded-2xl text-sm shadow-md"
                  >
                    <PlusCircle className="w-4 h-4 text-gold-400" />
                    <span>Post New Listing</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. TAB 2: INQUIRIES MANAGEMENT */}
        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-serif">Buyer Inquiries &amp; Offers</h2>
                <p className="text-xs text-gray-500 mt-0.5">Respond directly to farmers and dairy buyers</p>
              </div>

              <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 rounded-xl text-xs font-bold text-gray-600">
                {['all', 'pending', 'responded', 'accepted', 'closed'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setInquiryFilter(status)}
                    className={`px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                      inquiryFilter === status ? 'bg-white text-forest-800 shadow-sm font-black' : 'hover:text-gray-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {filteredInquiries.length > 0 ? (
              <div className="space-y-5">
                {filteredInquiries.map((inq) => {
                  const replyText = replyTextMap[inq._id] || '';
                  const hasReplies = inq.replies && inq.replies.length > 0;
                  const isSending = replySendingId === inq._id;

                  return (
                    <div
                      key={inq._id}
                      className="p-5 sm:p-6 rounded-3xl border border-gray-200 bg-forest-50/20 space-y-4 hover:border-forest-300 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200/60 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-forest-100 text-forest-800 font-bold flex items-center justify-center">
                            {(inq.buyer?.fullName || 'B').charAt(0)}
                          </div>
                          <div>
                            <span className="font-extrabold text-gray-900 text-sm block">
                              {inq.buyer?.fullName || 'Interested Buyer'}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">
                              Phone: <strong className="text-gray-800">{inq.phone || inq.buyer?.mobile || 'N/A'}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          {inq.offerPrice > 0 && (
                            <span className="bg-gold-100 text-gold-900 font-black text-xs px-3 py-1 rounded-xl border border-gold-200 shadow-sm">
                              Buyer Offer: ₹{inq.offerPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-black uppercase px-2.5 py-1 rounded-full ${
                              inq.status === 'responded'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : inq.status === 'accepted'
                                ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                : inq.status === 'closed'
                                ? 'bg-gray-200 text-gray-700'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {inq.status || 'Pending'}
                          </span>
                        </div>
                      </div>

                      {inq.animal && (
                        <div className="flex items-center gap-3 p-2.5 bg-white rounded-2xl border border-gray-100">
                          <span className="text-xs font-bold text-gray-400 uppercase">Listing:</span>
                          <span className="text-xs font-bold text-forest-900">
                            {inq.animal.title || inq.animal.name || 'Livestock Listing'}
                          </span>
                          {inq.animal.breed && (
                            <span className="text-xs text-forest-700 font-semibold">• {inq.animal.breed}</span>
                          )}
                          {inq.animal.price && (
                            <span className="text-xs text-gray-500">(Listed at ₹{inq.animal.price?.toLocaleString('en-IN')})</span>
                          )}
                        </div>
                      )}

                      {/* Initial Buyer Message */}
                      <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                          Buyer Message:
                        </span>
                        <p className="text-sm text-gray-800 leading-relaxed italic">
                          "{inq.content}"
                        </p>
                      </div>

                      {/* Conversation Replies Thread */}
                      {hasReplies && (
                        <div className="space-y-2.5 pl-3 sm:pl-4 border-l-2 border-forest-300">
                          <span className="text-xs font-bold text-forest-800 block">
                            Conversation Thread ({inq.replies.length} {inq.replies.length === 1 ? 'reply' : 'replies'}):
                          </span>
                          {inq.replies.map((rep, rIdx) => (
                            <div
                              key={rIdx}
                              className={`p-3 rounded-2xl text-xs space-y-1 ${
                                rep.senderRole === 'seller'
                                  ? 'bg-forest-50/80 border border-forest-200 text-forest-900 ml-4'
                                  : 'bg-white border border-gray-200 text-gray-800 mr-4'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="flex items-center gap-1.5">
                                  <span>{rep.senderName || (rep.senderRole === 'seller' ? 'You (Seller)' : 'Buyer')}</span>
                                  <span
                                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-black uppercase ${
                                      rep.senderRole === 'seller'
                                        ? 'bg-forest-700 text-white'
                                        : 'bg-gray-200 text-gray-700'
                                    }`}
                                  >
                                    {rep.senderRole}
                                  </span>
                                </span>
                                <span className="text-[10px] text-gray-400 font-normal">
                                  {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed">{rep.message}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Inline Reply Form */}
                      <div className="bg-white p-3 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          placeholder="Type response to buyer (e.g. Yes available, inspection welcome at farm)..."
                          value={replyText}
                          onChange={(e) =>
                            setReplyTextMap((prev) => ({ ...prev, [inq._id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSendReply(inq._id);
                            }
                          }}
                          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                        />
                        <button
                          type="button"
                          disabled={!replyText.trim() || isSending}
                          onClick={() => handleSendReply(inq._id)}
                          className="px-4 py-2 bg-forest-700 hover:bg-forest-800 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isSending ? 'Sending...' : 'Send Reply'}</span>
                        </button>
                      </div>

                      {/* Actions & Status Control Row */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 text-xs">
                        <span className="text-gray-400">
                          Received on {new Date(inq.createdAt).toLocaleDateString()}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {inq.phone && (
                            <>
                              <a
                                href={`tel:${inq.phone}`}
                                className="px-3 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-forest-50 text-gray-800 font-bold transition-colors flex items-center gap-1"
                              >
                                <Phone className="w-3.5 h-3.5 text-forest-600" />
                                <span>Call Buyer</span>
                              </a>

                              <a
                                href={`https://wa.me/91${inq.phone}?text=${encodeURIComponent(
                                  `Namaste ${inq.buyer?.fullName || ''}, thank you for your inquiry on PashuBazaar regarding the ${inq.animal?.title || inq.animal?.name || 'livestock'}.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors flex items-center gap-1"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </>
                          )}

                          <select
                            value={inq.status || 'pending'}
                            onChange={(e) => handleUpdateInquiry(inq._id, e.target.value)}
                            className="bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 cursor-pointer focus:ring-2 focus:ring-forest-600"
                          >
                            <option value="pending">Status: Pending</option>
                            <option value="responded">Status: Responded</option>
                            <option value="accepted">Status: Accepted Deal</option>
                            <option value="closed">Status: Closed</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 text-center text-gray-500 font-medium">
                No buyer inquiries in this filter.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default SellerDashboardPage;
