import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';
import { useNotifications } from '../context/NotificationContext';
import {
  Heart,
  Scale,
  PlusCircle,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  LayoutDashboard,
  Search,
  Bell,
  CheckCheck,
  MessageSquare,
  Tag,
  ArrowRight
} from 'lucide-react';

function Navbar() {
  const navigate = useNavigate();
  const { user, logout, isAdmin, isSeller } = useAuth();
  const { favorites } = useFavorites();
  const { compareCount } = useCompare();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const notifRef = useRef(null);
  const userRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e5ece7] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-forest-700 text-white shadow-md shadow-forest-900/10 group-hover:bg-forest-800 transition-colors">
              <span className="text-2xl">🐄</span>
            </span>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-forest-700 font-serif leading-none">
                Pashu<span className="text-gold-500 font-sans">Bazaar</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-forest-500 uppercase mt-0.5">
                India's Livestock Market
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? 'text-forest-700 bg-forest-50 font-bold' : 'text-gray-700 hover:text-forest-700 hover:bg-gray-50'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/buy-animals"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? 'text-forest-700 bg-forest-50 font-bold' : 'text-gray-700 hover:text-forest-700 hover:bg-gray-50'
                }`
              }
            >
              Browse Animals
            </NavLink>
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? 'text-forest-700 bg-forest-50 font-bold' : 'text-gray-700 hover:text-forest-700 hover:bg-gray-50'
                }`
              }
            >
              Categories
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? 'text-forest-700 bg-forest-50 font-bold' : 'text-gray-700 hover:text-forest-700 hover:bg-gray-50'
                }`
              }
            >
              How It Works
            </NavLink>
          </nav>

          {/* Action Buttons: Compare, Favorites, Sell, Auth */}
          <div className="hidden md:flex items-center gap-3">
            {/* Compare Tool */}
            <Link
              to="/compare"
              className="relative p-2.5 rounded-full text-gray-600 hover:text-forest-700 hover:bg-forest-50 transition-colors"
              title="Compare Animals"
            >
              <Scale className="w-5 h-5" />
              {compareCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {compareCount}
                </span>
              )}
            </Link>

            {/* Saved Favorites */}
            <Link
              to="/favorites"
              className="relative p-2.5 rounded-full text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Saved Animals"
            >
              <Heart className="w-5 h-5" />
              {favorites?.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {favorites.length}
                </span>
              )}
            </Link>

            {/* Notifications Bell & Dropdown */}
            {user && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="relative p-2.5 rounded-full text-gray-600 hover:text-forest-700 hover:bg-forest-50 transition-colors cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-gold-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-black text-sm text-forest-900">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="bg-gold-100 text-gold-900 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllAsRead()}
                          className="text-[11px] font-bold text-forest-700 hover:text-forest-900 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 5).map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => {
                              if (!notif.read) markAsRead(notif._id);
                              setNotifDropdownOpen(false);
                              if (notif.link) navigate(notif.link);
                            }}
                            className={`p-3.5 hover:bg-forest-50/50 transition-colors cursor-pointer flex items-start gap-3 ${
                              notif.read ? 'opacity-80' : 'bg-emerald-50/20'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                              {notif.type?.includes('inquiry') ? (
                                <MessageSquare className="w-4 h-4 text-forest-700" />
                              ) : (
                                <Bell className="w-4 h-4 text-gold-600" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0 space-y-0.5">
                              <div className="flex items-center justify-between">
                                <h5 className={`text-xs truncate ${notif.read ? 'font-semibold text-gray-800' : 'font-extrabold text-forest-950'}`}>
                                  {notif.title}
                                </h5>
                                {!notif.read && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-gold-500 flex-shrink-0 ml-1.5" />
                                )}
                              </div>
                              <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                                {notif.message}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-8 text-center text-xs text-gray-400">
                          No notifications yet
                        </div>
                      )}
                    </div>

                    <div className="border-t border-gray-100 p-2 text-center bg-gray-50/50 rounded-b-2xl">
                      <Link
                        to="/notifications"
                        onClick={() => setNotifDropdownOpen(false)}
                        className="text-xs font-bold text-forest-700 hover:text-gold-600 transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>View All in Notification Center</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Sell Animal Button */}
            <Link
              to="/sell-animal"
              className="flex items-center gap-1.5 px-4 py-2.5 bg-forest-700 hover:bg-forest-800 text-white text-sm font-bold rounded-xl shadow-sm shadow-forest-900/10 transition-all hover:shadow"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Sell Animal</span>
            </Link>

            {/* User Profile or Login */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-xl border border-gray-200 hover:border-forest-500 bg-white transition-all text-sm font-medium text-gray-800"
                >
                  <span className="w-8 h-8 rounded-lg bg-forest-100 text-forest-700 font-bold flex items-center justify-center">
                    {user.fullName?.charAt(0) || 'U'}
                  </span>
                  <span className="max-w-[100px] truncate">{user.fullName?.split(' ')[0]}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs text-gray-500 font-medium">Signed in as</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{user.fullName}</p>
                      <span className="inline-block mt-1 text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-forest-50 text-forest-700">
                        {user.role}
                      </span>
                    </div>

                    <Link
                      to={isSeller ? "/seller/dashboard" : "/buyer/dashboard"}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-forest-50 hover:text-forest-700 font-medium"
                    >
                      <LayoutDashboard className="w-4 h-4 text-forest-600" />
                      <span>{isSeller ? 'Seller Dashboard' : 'Buyer Dashboard'}</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-purple-700 hover:bg-purple-50 font-semibold"
                      >
                        <Shield className="w-4 h-4 text-purple-600" />
                        <span>Admin Console</span>
                      </Link>
                    )}

                    <Link
                      to={isSeller ? "/seller/profile" : "/buyer/profile"}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-forest-50 hover:text-forest-700 font-medium"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      <span>{isSeller ? 'Seller Profile' : 'Buyer Profile'}</span>
                    </Link>

                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-semibold text-forest-700 hover:text-forest-900 hover:bg-forest-50 rounded-lg transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-forest-700 hover:bg-forest-800 rounded-xl transition-all shadow-sm shadow-forest-900/10"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-1.5">
            {user && (
              <Link to="/notifications" className="p-2 text-gray-600 relative" title="Notifications">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-gold-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-black animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            )}
            <Link to="/compare" className="p-2 text-gray-600 relative" title="Compare">
              <Scale className="w-5 h-5" />
              {compareCount > 0 && (
                <span className="absolute top-1 right-1 bg-gold-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {compareCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-gray-700 hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <nav className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50"
            >
              Home
            </Link>
            <Link
              to="/buy-animals"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50"
            >
              Browse Animals
            </Link>
            <Link
              to="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50"
            >
              Categories
            </Link>
            <Link
              to="/compare"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50 flex items-center justify-between"
            >
              <span>Compare Animals</span>
              {compareCount > 0 && (
                <span className="bg-gold-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {compareCount}
                </span>
              )}
            </Link>
            <Link
              to="/favorites"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50 flex items-center justify-between"
            >
              <span>Saved Animals</span>
              {favorites?.length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {favorites.length}
                </span>
              )}
            </Link>
            <Link
              to="/sell-animal"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-base font-bold text-forest-700 bg-forest-50 flex items-center gap-2"
            >
              <PlusCircle className="w-5 h-5 text-forest-600" />
              <span>Sell an Animal</span>
            </Link>
            {user && (
              <Link
                to="/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-forest-700" />
                  <span>Notifications</span>
                </span>
                {unreadCount > 0 && (
                  <span className="bg-gold-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            {user && (
              <Link
                to={isSeller ? "/seller/dashboard" : "/buyer/dashboard"}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50"
              >
                {isSeller ? 'Seller Dashboard' : 'Buyer Dashboard'}
              </Link>
            )}
            {user && (
              <Link
                to={isSeller ? "/seller/profile" : "/buyer/profile"}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-semibold text-gray-800 hover:bg-forest-50"
              >
                {isSeller ? 'Seller Profile' : 'Buyer Profile'}
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-semibold text-purple-700 bg-purple-50"
              >
                Admin Console
              </Link>
            )}
          </nav>

          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-center"
              >
                Log Out ({user.fullName})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 text-center font-bold text-forest-700 border border-forest-600 rounded-xl"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 text-center font-bold text-white bg-forest-700 rounded-xl"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
