import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { getNotifications } from '../services/api';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  Bell,
  CheckCheck,
  Trash2,
  Check,
  MessageSquare,
  Tag,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  Clock,
  Sparkles,
  ArrowRight,
  Filter,
  Inbox
} from 'lucide-react';

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

function NotificationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteItem,
    clearAll,
    refreshNotifications
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/notifications');
      return;
    }

    const loadNotifications = async () => {
      try {
        setLoading(true);
        const params = { page, limit: 15 };
        if (activeFilter === 'unread') {
          params.read = 'false';
        } else if (activeFilter !== 'all') {
          params.type = activeFilter;
        }

        const res = await getNotifications(params);
        setNotifications(res.data || []);
        setTotalPages(res.totalPages || 1);
      } catch (err) {
        console.error('Failed to load notifications:', err);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [user, navigate, activeFilter, page]);

  const handleMarkOne = async (id, e) => {
    e.stopPropagation();
    await markAsRead(id);
    setNotifications(prev =>
      prev.map(n => (n._id === id ? { ...n, read: true } : n))
    );
  };

  const handleDeleteOne = async (id, e) => {
    e.stopPropagation();
    await deleteItem(id);
    setNotifications(prev => prev.filter(n => n._id !== id));
  };

  const handleMarkAll = async () => {
    await markAllAsRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all your notifications?')) {
      await clearAll();
      setNotifications([]);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'inquiry_new':
      case 'inquiry_reply':
      case 'inquiry_status':
        return <MessageSquare className="w-5 h-5 text-forest-700" />;
      case 'listing_update':
      case 'listing_approved':
        return <Tag className="w-5 h-5 text-gold-600" />;
      case 'listing_rejected':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'system':
      default:
        return <Bell className="w-5 h-5 text-emerald-700" />;
    }
  };

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-forest-50 border border-forest-100 text-forest-800 flex items-center justify-center shadow-inner">
              <Bell className="w-7 h-7 text-forest-700" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight">
                  Notification Center
                </h1>
                {unreadCount > 0 && (
                  <span className="bg-gold-500 text-white font-black text-xs px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Real-time updates on buyer inquiries, farmer responses, and livestock status
              </p>
            </div>
          </div>

          {/* Bulk Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAll}
                className="px-4 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCheck className="w-4 h-4 text-forest-700" />
                <span>Mark All Read</span>
              </button>
            )}

            {notifications.length > 0 && (
              <button
                onClick={handleClearAll}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                title="Clear all notifications"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white rounded-2xl border border-gray-200 shadow-sm">
          {[
            { id: 'all', label: 'All Notifications' },
            { id: 'unread', label: 'Unread' },
            { id: 'inquiry', label: 'Inquiries & Offers' },
            { id: 'listing', label: 'Listings' },
            { id: 'system', label: 'System' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveFilter(tab.id);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold capitalize transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-forest-700 text-white shadow-md'
                  : 'text-gray-600 hover:text-forest-900 hover:bg-gray-100'
              }`}
            >
              {tab.label}
              {tab.id === 'unread' && unreadCount > 0 && (
                <span className="ml-1.5 bg-gold-400 text-forest-900 px-1.5 py-0.2 rounded-full text-[10px] font-black">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#e5ece7] shadow-sm space-y-3">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Syncing notifications...</p>
            </div>
          ) : notifications.length > 0 ? (
            <div className="space-y-3">
              {notifications.map((notif) => {
                const targetLink = notif.link || (notif.animal ? `/animal/${notif.animal._id || notif.animal}` : null);

                return (
                  <div
                    key={notif._id}
                    onClick={() => {
                      if (!notif.read) markAsRead(notif._id);
                      if (targetLink) navigate(targetLink);
                    }}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      notif.read
                        ? 'bg-white border-gray-100 hover:border-gray-300 hover:bg-gray-50/50'
                        : 'bg-emerald-50/30 border-emerald-200/80 hover:border-emerald-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      {/* Category Icon Badge */}
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border ${
                          notif.read
                            ? 'bg-gray-50 border-gray-200 text-gray-500'
                            : 'bg-white border-emerald-200 text-forest-800'
                        }`}
                      >
                        {getNotificationIcon(notif.type)}
                      </div>

                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4
                            className={`text-sm tracking-tight ${
                              notif.read ? 'font-semibold text-gray-800' : 'font-extrabold text-forest-950'
                            }`}
                          >
                            {notif.title}
                          </h4>
                          {!notif.read && (
                            <span className="w-2 h-2 rounded-full bg-gold-500 flex-shrink-0 animate-ping" />
                          )}
                          <span className="text-[11px] text-gray-400 font-medium ml-auto flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-300" />
                            {formatRelativeTime(notif.createdAt)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                          {notif.message}
                        </p>

                        {notif.animal && (
                          <div className="pt-1 flex items-center gap-2 text-[11px] font-bold text-forest-700">
                            <span>Animal: {notif.animal.name || notif.animal.title || 'Livestock'}</span>
                            {notif.animal.price && (
                              <span className="text-gray-500">• ₹{notif.animal.price?.toLocaleString('en-IN')}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions on Item */}
                    <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0 pt-2 sm:pt-0">
                      {!notif.read && (
                        <button
                          onClick={(e) => handleMarkOne(notif._id, e)}
                          className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                          title="Mark as read"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="hidden sm:inline">Mark Read</span>
                        </button>
                      )}

                      {targetLink && (
                        <span className="p-2 text-forest-700 hover:text-forest-900" title="Go to details">
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      )}

                      <button
                        onClick={(e) => handleDeleteOne(notif._id, e)}
                        className="p-1.5 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Dismiss"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-forest-50 text-forest-700 mx-auto flex items-center justify-center shadow-inner">
                <Inbox className="w-8 h-8 text-forest-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900 font-serif">No notifications found</h3>
                <p className="text-gray-500 text-xs max-w-sm mx-auto">
                  {activeFilter === 'unread'
                    ? 'You have caught up with all your inquiries and updates!'
                    : 'When buyers inquire on your listings or farmers reply to your offers, they will appear here.'}
                </p>
              </div>
              <div className="pt-2">
                <Link
                  to="/buy-animals"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-xl text-xs shadow-md transition-all"
                >
                  <span>Explore Cattle &amp; Buffaloes</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
                </Link>
              </div>
            </div>
          )}

          {/* Pagination Controls if > 1 page */}
          {totalPages > 1 && (
            <div className="pt-4 flex items-center justify-between border-t border-gray-100 text-xs">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-4 py-2 border rounded-xl font-bold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="font-semibold text-gray-500">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-4 py-2 border rounded-xl font-bold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default NotificationsPage;
