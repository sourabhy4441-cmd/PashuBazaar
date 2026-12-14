import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBuyerInquiries, getFavorites, replyToInquiry, updateInquiryStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  MessageSquare,
  Heart,
  Search,
  MapPin,
  Phone,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  User,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  Tag,
  Scale,
  Send
} from 'lucide-react';

function BuyerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { favorites: contextFavorites, toggleFavorite } = useFavorites();

  const [inquiries, setInquiries] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [replyTextMap, setReplyTextMap] = useState({});
  const [replySendingId, setReplySendingId] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/buyer/dashboard');
      return;
    }

    const loadBuyerData = async () => {
      try {
        setLoading(true);
        const [inqData, favData] = await Promise.all([
          getBuyerInquiries().catch(() => []),
          getFavorites().catch(() => [])
        ]);
        setInquiries(inqData || []);
        setFavorites(favData || []);
      } catch (err) {
        console.error('Failed to load buyer data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadBuyerData();
  }, [user, navigate]);

  const handleSendBuyerReply = async (inquiryId) => {
    const text = (replyTextMap[inquiryId] || '').trim();
    if (!text) return;
    try {
      setReplySendingId(inquiryId);
      const updated = await replyToInquiry(inquiryId, text);
      setInquiries((prev) =>
        prev.map((i) => (i._id === inquiryId ? updated : i))
      );
      setReplyTextMap((prev) => ({ ...prev, [inquiryId]: '' }));
    } catch (err) {
      console.error('Failed to send buyer reply:', err);
      alert(err.response?.data?.message || err.message || 'Failed to send reply');
    } finally {
      setReplySendingId(null);
    }
  };

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      setStatusUpdatingId(inquiryId);
      await updateInquiryStatus(inquiryId, newStatus);
      setInquiries((prev) =>
        prev.map((i) => (i._id === inquiryId ? { ...i, status: newStatus } : i))
      );
    } catch (err) {
      console.error('Failed to update status:', err);
      alert(err.response?.data?.message || err.message || 'Failed to update status');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const filteredInquiries = inquiries.filter((inq) => {
    if (inquiryFilter === 'all') return true;
    return (inq.status || 'pending').toLowerCase() === inquiryFilter.toLowerCase();
  });

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* 1. BUYER WELCOME HEADER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-emerald-700 text-white font-serif font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-emerald-900/15 border-2 border-emerald-600 flex-shrink-0">
              {user?.fullName?.charAt(0) || 'B'}
            </div>
            
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Buyer Activity Hub
                </span>
                <span className="text-xs text-gray-400">•</span>
                <span className="text-xs text-gray-500 font-semibold">Verified Member</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight">
                Namaste, {user?.fullName}
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 font-medium">
                Track your active inquiries, negotiate prices with breeders, and manage your saved cattle.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/buyer/profile"
              className="px-5 py-3 rounded-2xl border border-gray-200 bg-white hover:bg-forest-50 text-forest-800 font-bold text-sm transition-all shadow-sm flex items-center gap-2"
            >
              <User className="w-4 h-4 text-forest-600" />
              <span>Profile Settings</span>
            </Link>

            <Link
              to="/buy-animals"
              className="flex items-center gap-2 px-6 py-3 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black rounded-2xl transition-all shadow-md shadow-forest-900/15 text-sm"
            >
              <Search className="w-4 h-4 text-gold-400" />
              <span>Browse Livestock</span>
            </Link>
          </div>
        </div>

        {/* 2. BUYER OVERVIEW METRICS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Metric 1: Inquiries Sent */}
          <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Total Inquiries Sent</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-forest-900">{inquiries.length}</span>
              <div className="p-3 rounded-2xl bg-forest-50 text-forest-700">
                <MessageSquare className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[11px] text-gray-500">Inquiries and price offers sent to cattle sellers</p>
          </div>

          {/* Metric 2: Saved Animals */}
          <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Saved Cattle &amp; Goats</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-red-600">{favorites.length || contextFavorites?.length || 0}</span>
              <div className="p-3 rounded-2xl bg-red-50 text-red-500">
                <Heart className="w-6 h-6 fill-current" />
              </div>
            </div>
            <Link to="/favorites" className="text-[11px] font-bold text-forest-700 hover:text-forest-900 inline-block">
              View your wishlist animals &rarr;
            </Link>
          </div>

          {/* Metric 3: Active Negotiations */}
          <div className="bg-white rounded-3xl p-6 border border-[#e5ece7] shadow-sm space-y-2 hover:shadow-md transition-shadow">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Pending Responses</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-black text-gold-600">
                {inquiries.filter((i) => (i.status || 'pending').toLowerCase() === 'pending').length}
              </span>
              <div className="p-3 rounded-2xl bg-gold-50 text-gold-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[11px] text-gray-500">Awaiting farmer feedback or inspection dates</p>
          </div>
        </div>

        {/* 3. INQUIRIES & OFFERS SECTION */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-serif text-forest-900 tracking-tight">
                My Inquiries &amp; Offers
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Communication history with verified livestock owners
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 rounded-2xl text-xs font-bold text-gray-600">
              {['all', 'pending', 'responded', 'accepted', 'closed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setInquiryFilter(status)}
                  className={`px-3.5 py-2 rounded-xl capitalize transition-all cursor-pointer ${
                    inquiryFilter === status ? 'bg-white text-forest-800 shadow-sm font-black' : 'hover:text-gray-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-10 h-10 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-500 font-semibold text-sm">Loading your inquiries...</p>
            </div>
          ) : filteredInquiries.length > 0 ? (
            <div className="space-y-5">
              {filteredInquiries.map((inq) => {
                const replyText = replyTextMap[inq._id] || '';
                const hasReplies = inq.replies && inq.replies.length > 0;
                const isSending = replySendingId === inq._id;
                const isUpdatingStatus = statusUpdatingId === inq._id;

                return (
                  <div
                    key={inq._id}
                    className="p-5 sm:p-6 rounded-3xl border border-gray-200 bg-forest-50/20 space-y-4 hover:border-forest-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200/60 pb-3">
                      <div>
                        <span className="font-extrabold text-gray-900 text-sm sm:text-base">
                          Seller: {inq.seller?.fullName || 'Verified Farmer / Breeder'}
                        </span>
                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                          <span>Animal: <strong className="text-forest-800">{inq.animal?.name || inq.animal?.title || 'Livestock Listing'}</strong></span>
                          {inq.animal?.price && (
                            <span>• Listed at: <strong>₹{inq.animal.price?.toLocaleString('en-IN')}</strong></span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {inq.offerPrice > 0 && (
                          <span className="bg-gold-100 text-gold-900 font-black text-xs px-3 py-1 rounded-xl border border-gold-200 shadow-sm">
                            Your Offer: ₹{inq.offerPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span
                          className={`text-[11px] font-black uppercase px-3 py-1 rounded-full ${
                            inq.status === 'responded'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : inq.status === 'accepted'
                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                              : inq.status === 'closed'
                              ? 'bg-gray-200 text-gray-700'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {inq.status || 'Pending Response'}
                        </span>
                      </div>
                    </div>

                    {/* Animal Quick Badge */}
                    {inq.animal && (
                      <div className="flex items-center gap-3 p-2.5 bg-white rounded-2xl border border-gray-100">
                        <span className="text-xs font-bold text-gray-400 uppercase">Target Listing:</span>
                        <span className="text-xs font-bold text-forest-900">
                          {inq.animal.title || inq.animal.name || 'Livestock Listing'}
                        </span>
                        {inq.animal.breed && (
                          <span className="text-xs text-forest-700 font-semibold">• {inq.animal.breed}</span>
                        )}
                        {inq.animal.location?.district && (
                          <span className="text-xs text-gray-400">• {inq.animal.location.district}, {inq.animal.location.state}</span>
                        )}
                      </div>
                    )}

                    {/* Initial Inquiry Message */}
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                        Your Initial Message:
                      </span>
                      <p className="text-sm text-gray-800 leading-relaxed italic">
                        "{inq.content}"
                      </p>
                    </div>

                    {/* Conversation Replies Thread */}
                    {hasReplies && (
                      <div className="space-y-2.5 pl-3 sm:pl-4 border-l-2 border-forest-300">
                        <span className="text-xs font-bold text-forest-800 block">
                          Conversation Thread ({inq.replies.length} {inq.replies.length === 1 ? 'message' : 'messages'}):
                        </span>
                        {inq.replies.map((rep, rIdx) => (
                          <div
                            key={rIdx}
                            className={`p-3 rounded-2xl text-xs space-y-1 ${
                              rep.senderRole === 'seller'
                                ? 'bg-forest-50/80 border border-forest-200 text-forest-900 mr-4'
                                : 'bg-white border border-gray-200 text-gray-800 ml-4'
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold">
                              <span className="flex items-center gap-1.5">
                                <span>{rep.senderName || (rep.senderRole === 'seller' ? 'Seller (Farmer)' : 'You')}</span>
                                <span
                                  className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase ${
                                    rep.senderRole === 'seller'
                                      ? 'bg-forest-700 text-white'
                                      : 'bg-emerald-100 text-emerald-800'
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

                    {/* Inline Follow-up Reply Form */}
                    <div className="bg-white p-3 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        placeholder="Type follow-up to farmer (e.g. Can I visit this Sunday for milking trial?)..."
                        value={replyText}
                        onChange={(e) =>
                          setReplyTextMap((prev) => ({ ...prev, [inq._id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSendBuyerReply(inq._id);
                          }
                        }}
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                      />
                      <button
                        type="button"
                        disabled={!replyText.trim() || isSending}
                        onClick={() => handleSendBuyerReply(inq._id)}
                        className="px-4 py-2 bg-forest-700 hover:bg-forest-800 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isSending ? 'Sending...' : 'Send Reply'}</span>
                      </button>
                    </div>

                    {/* Actions & Contact Row */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400">
                          Inquired on {new Date(inq.createdAt).toLocaleDateString()}
                        </span>
                        
                        {/* Status Change Selector for Buyer */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-gray-400 font-semibold">Status:</span>
                          <select
                            value={inq.status || 'pending'}
                            disabled={isUpdatingStatus}
                            onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                            className="bg-white border border-gray-300 text-gray-800 text-xs rounded-lg px-2 py-1 font-semibold focus:outline-none focus:ring-1 focus:ring-forest-600 cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="responded">Responded</option>
                            <option value="accepted">Accepted Deal</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {inq.animal?._id && (
                          <Link
                            to={`/animal/${inq.animal._id}`}
                            className="px-3.5 py-1.5 bg-white border border-gray-200 hover:bg-forest-50 text-forest-800 rounded-xl font-bold transition-colors flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>View Animal Page</span>
                          </Link>
                        )}

                        {inq.seller?.mobile && (
                          <>
                            <a
                              href={`tel:${inq.seller.mobile}`}
                              className="px-3.5 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-forest-50 text-gray-800 font-bold transition-colors flex items-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5 text-forest-600" />
                              <span>Call Farmer</span>
                            </a>

                            <a
                              href={`https://wa.me/91${inq.seller.mobile}?text=${encodeURIComponent(
                                `Namaste ${inq.seller.fullName || 'Farmer'}, I am following up on my PashuBazaar inquiry regarding the ${inq.animal?.name || inq.animal?.title || 'cattle'}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors flex items-center gap-1.5"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-forest-50 text-forest-700 mx-auto flex items-center justify-center text-3xl font-bold">
                💬
              </div>
              <h3 className="text-xl font-bold text-gray-900">No inquiries found in this filter</h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto">
                Explore the marketplace to find high-yielding dairy cows, Murrah buffaloes, and breeding goats. Send direct offers to verified farmers.
              </p>
              <div className="pt-2">
                <Link
                  to="/buy-animals"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-forest-700 text-white font-bold rounded-2xl text-sm shadow-md"
                >
                  <Search className="w-4 h-4 text-gold-400" />
                  <span>Browse Animals for Sale</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* 4. SAVED / FAVORITE ANIMALS SHELF */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-serif text-forest-900 tracking-tight">
                Saved Livestock ({favorites.length || contextFavorites?.length || 0})
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Quick access to livestock you marked as favorite</p>
            </div>

            <Link
              to="/favorites"
              className="text-xs font-bold text-forest-700 hover:text-gold-600 flex items-center gap-1 transition-colors"
            >
              <span>View Full Wishlist</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {favorites.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.slice(0, 3).map((item) => {
                const animal = item.animal || item;
                if (!animal || !animal._id) return null;
                return (
                  <div
                    key={animal._id}
                    className="bg-white rounded-2xl overflow-hidden border border-[#e5ece7] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div className="relative h-44 bg-gray-100 overflow-hidden">
                      <img
                        src={resolveImageUrl(animal.images?.[0], animal.category)}
                        alt={animal.title || animal.name}
                        onError={(e) => handleImageError(e, animal.category)}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute top-3 left-3 bg-forest-900/90 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
                        {animal.category}
                      </span>
                      <div className="absolute bottom-3 left-3">
                        <span className="bg-white/95 px-3 py-1 rounded-xl text-forest-900 font-black text-sm shadow-sm">
                          ₹{animal.price?.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                          <span className="font-extrabold text-forest-700">{animal.breed}</span>
                          <span>{animal.gender} • {animal.age} Yrs</span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-sm line-clamp-1 hover:text-forest-700">
                          <Link to={`/animal/${animal._id}`}>{animal.title || animal.name}</Link>
                        </h4>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-500 truncate max-w-[130px]">{animal.location?.state || 'India'}</span>
                        <Link
                          to={`/animal/${animal._id}`}
                          className="px-3 py-1.5 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-lg transition-colors"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-gray-500">
              No saved cattle or goats in your wishlist yet. Click the heart icon on any animal listing to save it.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default BuyerDashboardPage;
