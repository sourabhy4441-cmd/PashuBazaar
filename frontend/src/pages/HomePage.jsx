import SEO from '../components/SEO';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAnimals, getCategories } from '../services/api';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  Search,
  MapPin,
  Tag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  Scale,
  Sparkles,
  Award,
  Layers,
  Truck,
  PhoneCall,
  BadgeCheck,
  TrendingUp,
  Users,
  Compass,
  Star,
  Zap,
  HelpCircle
} from 'lucide-react';

const CATEGORY_META = [
  { name: 'Cow', hindi: 'गाय', breeds: 'Gir, Sahiwal, Rathi, HF', icon: '🐄', image: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80' },
  { name: 'Buffalo', hindi: 'भैंस', breeds: 'Murrah, Jaffarabadi, Nili-Ravi', icon: '🐃', image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80' },
  { name: 'Goat', hindi: 'बकरी', breeds: 'Jamnapari, Sirohi, Beetal, Boer', icon: '🐐', image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80' },
  { name: 'Sheep', hindi: 'भेड़', breeds: 'Nellore, Marwari, Deccani', icon: '🐑', image: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=600&q=80' },
  { name: 'Bull', hindi: 'सांड', breeds: 'Kankrej, Gir, Stud Bulls', icon: '🐂', image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80' },
  { name: 'Ox', hindi: 'बैल', breeds: 'Nagori, Hallikar, Khillari', icon: '🚜', image: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=600&q=80' }
];

const STATES = [
  'All Locations',
  'Haryana',
  'Punjab',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'Maharashtra',
  'Andhra Pradesh',
  'Karnataka'
];

const QUICK_FILTERS = [
  { label: '🐄 Gir Cows', params: 'category=Cow&breed=Gir' },
  { label: '🐃 Murrah Buffaloes', params: 'category=Buffalo&breed=Murrah' },
  { label: '🐐 Sirohi Goats', params: 'category=Goat&breed=Sirohi' },
  { label: '🌾 Dairy Under ₹60,000', params: 'maxPrice=60000' },
  { label: '📍 Haryana Livestock', params: 'state=Haryana' }
];

const TESTIMONIALS = [
  {
    name: 'Balwinder Singh',
    location: 'Karnal, Haryana',
    role: 'Dairy Farm Owner (28 Cattle)',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    text: 'Purchased two pure Murrah buffaloes through PashuBazaar. Being able to compare milk yield side-by-side and call the breeder directly saved me at least ₹25,000 in broker commission.',
    rating: 5,
    badge: 'Verified Buyer'
  },
  {
    name: 'Rajeshbhai Patel',
    location: 'Anand, Gujarat',
    role: 'Gir Cattle Breeder',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    text: 'Listing my pedigree Gir cows on PashuBazaar was seamless. Genuine dairy entrepreneurs from Rajasthan and Maharashtra contacted me directly. Sold 4 cows in two weeks.',
    rating: 5,
    badge: 'Verified Seller'
  },
  {
    name: 'Suresh Choudhary',
    location: 'Nagaur, Rajasthan',
    role: 'Goat Farmer & Trader',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    text: 'Best digital platform for rural animal trading in India. Transparent photos, health records, and no hidden deductions. Highly recommended for every livestock keeper.',
    rating: 5,
    badge: 'Verified Breeder'
  }
];

const FAQS = [
  {
    q: 'How does PashuBazaar ensure transparent animal trading?',
    a: 'PashuBazaar connects prospective buyers directly with animal owners and verified breeders across India. Listings include detailed milk yield figures, lactation cycles, vaccination status, and direct phone contact. No commission is deducted from transactions.'
  },
  {
    q: 'Can I compare multiple cows or buffaloes before inquiring?',
    a: 'Yes! Use the Compare icon on any listing card to add up to 4 animals. Our Side-by-Side comparison table lines up daily milk capacity, age, price, weight, breed, and vaccination details so you make an informed decision.'
  },
  {
    q: 'What should I verify before purchasing an animal?',
    a: 'We strongly recommend conducting an on-farm physical inspection. Check morning and evening milking in front of you for dairy stock, inspect dental age/teeth, verify FMD/HS vaccination history, and ensure veterinary health fitness before paying.'
  },
  {
    q: 'Is listing an animal on PashuBazaar free for farmers?',
    a: 'Yes, basic animal listings are 100% free for individual farmers and dairy producers. You can upload up to 8 photos, detail your location and pricing, and manage incoming buyer inquiries directly from your dashboard.'
  }
];

function HomePage() {
  const navigate = useNavigate();
  const [animals, setAnimals] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [categorySearch, setCategorySearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [maxPriceSearch, setMaxPriceSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCompare, isInCompare, removeFromCompare } = useCompare();

  useEffect(() => {
    // 1. Fetch recent animals from MongoDB
    const fetchRecentAnimals = async () => {
      try {
        setLoading(true);
        const data = await getAnimals({ limit: 6, sort: 'newest' });
        setAnimals(data.data || []);
      } catch (err) {
        console.error('Failed to load animals for homepage', err);
      } finally {
        setLoading(false);
      }
    };

    // 2. Fetch live category counts
    const fetchCategoryCounts = async () => {
      try {
        const catData = await getCategories();
        if (Array.isArray(catData)) {
          const map = {};
          catData.forEach(item => {
            if (item.name) map[item.name] = item.count;
          });
          setCategoryCounts(map);
        }
      } catch (err) {
        console.error('Failed to load category counts', err);
      }
    };

    fetchRecentAnimals();
    fetchCategoryCounts();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (categorySearch && categorySearch !== 'All Categories') query.append('category', categorySearch);
    if (locationSearch && locationSearch !== 'All Locations') query.append('state', locationSearch);
    if (maxPriceSearch) query.append('maxPrice', maxPriceSearch);
    navigate(`/buy-animals?${query.toString()}`);
  };

  return (
    <div className="bg-[#fdfbf7] min-h-screen text-[#1a2e22] selection:bg-forest-100 selection:text-forest-900">
      <SEO title="India's Premier Livestock & Cattle Marketplace" description="Buy and sell verified cows, buffaloes, goats and dairy cattle directly with dairy farmers across India. Free listings, verified profiles." />
      
      {/* 1. HERO SECTION */}
      <section className="relative text-white overflow-hidden bg-forest-900">
        {/* Ambient Glows & Background Layer */}
        <div className="absolute inset-0 z-0">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1800&q=80')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-900/95 to-forest-800/85" />
          {/* Decorative agricultural pattern elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-forest-500/15 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="max-w-3xl space-y-6">
            
            {/* Trust Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-forest-800/80 border border-emerald-400/25 backdrop-blur-md text-emerald-200 text-xs sm:text-sm font-semibold shadow-inner">
              <span className="flex h-2 w-2 rounded-full bg-gold-400 animate-pulse" />
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span>India's Trusted Digital Livestock Marketplace</span>
            </div>

            {/* Hero Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-serif tracking-tight text-white leading-[1.12]">
              Buy &amp; Sell Quality Livestock.{' '}
              <span className="text-gold-400 block sm:inline">Direct From Farmers.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-emerald-100/90 max-w-2xl leading-relaxed">
              Discover verified dairy cows, high-yield Murrah buffaloes, breeding goats, sheep, and working oxen. Zero broker commission, direct phone contact, and full lactation history.
            </p>
          </div>

          {/* Search Card Container */}
          <div className="mt-10 max-w-5xl bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-7 shadow-2xl border border-white/20 text-gray-800">
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Category Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-forest-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-gold-600" />
                  <span>Category</span>
                </label>
                <select
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full bg-forest-50/50 border border-gray-200 rounded-2xl px-4 py-3 text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none transition-all cursor-pointer"
                >
                  <option value="">All Categories (सभी)</option>
                  <option value="Cow">🐄 Cows / गाय (Gir, Sahiwal)</option>
                  <option value="Buffalo">🐃 Buffaloes / भैंस (Murrah)</option>
                  <option value="Goat">🐐 Goats / बकरी (Jamnapari)</option>
                  <option value="Sheep">🐑 Sheep / भेड़ (Nellore)</option>
                  <option value="Bull">🐂 Breeding Bulls / सांड</option>
                  <option value="Ox">🚜 Working Oxen / बैल</option>
                  <option value="Other">✨ Other / अन्य</option>
                </select>
              </div>

              {/* Location Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-forest-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gold-600" />
                  <span>State / Location</span>
                </label>
                <select
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  className="w-full bg-forest-50/50 border border-gray-200 rounded-2xl px-4 py-3 text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none transition-all cursor-pointer"
                >
                  {STATES.map((state) => (
                    <option key={state} value={state === 'All Locations' ? '' : state}>
                      {state === 'All Locations' ? '📍 All States (पूरा भारत)' : state}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-forest-700 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-gold-600" />
                  <span>Max Budget (₹)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 75,000"
                  value={maxPriceSearch}
                  onChange={(e) => setMaxPriceSearch(e.target.value)}
                  className="w-full bg-forest-50/50 border border-gray-200 rounded-2xl px-4 py-3 text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none transition-all"
                  min="0"
                />
              </div>

              {/* Search Submit */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black py-3 px-6 rounded-2xl transition-all shadow-lg shadow-forest-900/20 hover:shadow-xl flex items-center justify-center gap-2 group cursor-pointer text-sm"
                >
                  <Search className="w-4 h-4 text-gold-400 group-hover:scale-110 transition-transform" />
                  <span>Search Animals</span>
                </button>
              </div>
            </form>

            {/* Quick Filter Chips */}
            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-gold-500" />
                <span>Popular:</span>
              </span>
              {QUICK_FILTERS.map((qf, i) => (
                <Link
                  key={i}
                  to={`/buy-animals?${qf.params}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-100 transition-colors"
                >
                  {qf.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Value Proposition Micro-Banner */}
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 text-white/90">
            <div className="flex items-center gap-3 bg-forest-800/40 backdrop-blur-sm border border-emerald-500/10 px-4 py-3 rounded-2xl">
              <BadgeCheck className="w-6 h-6 text-gold-400 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-white">100% Direct</p>
                <p className="text-[11px] text-emerald-200/80">No Brokers or Intermediaries</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-forest-800/40 backdrop-blur-sm border border-emerald-500/10 px-4 py-3 rounded-2xl">
              <Scale className="w-6 h-6 text-gold-400 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-white">Smart Compare</p>
                <p className="text-[11px] text-emerald-200/80">Compare up to 4 Animals</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-forest-800/40 backdrop-blur-sm border border-emerald-500/10 px-4 py-3 rounded-2xl">
              <PhoneCall className="w-6 h-6 text-gold-400 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-white">Direct Contact</p>
                <p className="text-[11px] text-emerald-200/80">Call / WhatsApp Seller</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-forest-800/40 backdrop-blur-sm border border-emerald-500/10 px-4 py-3 rounded-2xl">
              <ShieldCheck className="w-6 h-6 text-gold-400 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-white">Zero Commission</p>
                <p className="text-[11px] text-emerald-200/80">Free for Indian Farmers</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. CATEGORIES OVERVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full mb-2 border border-forest-100">
              <Compass className="w-3.5 h-3.5 text-gold-600" />
              <span>Explore Breeds</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-serif text-forest-900 tracking-tight">
              Livestock Categories
            </h2>
            <p className="text-sm text-gray-500 mt-1 max-w-xl">
              Select an animal category to browse verified cattle, goats, buffaloes, and working animals in your region.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-sm font-bold text-forest-700 hover:text-forest-900 group bg-forest-50 hover:bg-forest-100 px-4 py-2 rounded-xl transition-all border border-forest-200/60"
          >
            <span>View All 7 Categories</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {CATEGORY_META.map((cat) => {
            const liveCount = categoryCounts[cat.name] ?? 0;
            return (
              <Link
                key={cat.name}
                to={`/buy-animals?category=${cat.name}`}
                className="group relative bg-white rounded-3xl p-4 border border-[#e5ece7] shadow-sm hover:shadow-xl hover:border-forest-500/40 transition-all duration-300 flex flex-col items-center text-center overflow-hidden hover:-translate-y-1.5"
              >
                {/* Top Badge showing live MongoDB count */}
                <span className="absolute top-3 right-3 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-forest-50 text-forest-800 border border-forest-200 group-hover:bg-forest-700 group-hover:text-white transition-colors">
                  {liveCount} {liveCount === 1 ? 'Listing' : 'Listings'}
                </span>

                {/* Circular Preview Container */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden mt-2 mb-4 relative bg-gray-100 shadow-md ring-4 ring-forest-50 group-hover:ring-gold-400/50 transition-all">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-115"
                    loading="lazy"
                  />
                  <span className="absolute bottom-1 right-1 text-base bg-white/95 rounded-full p-1 shadow-sm">
                    {cat.icon}
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-forest-700 transition-colors">
                  {cat.name}{' '}
                  <span className="text-xs text-gray-500 font-semibold block sm:inline">
                    ({cat.hindi})
                  </span>
                </h3>

                <p className="text-[11px] text-gray-500 mt-1 line-clamp-1 font-medium leading-tight">
                  {cat.breeds}
                </p>

                <div className="mt-3 w-full pt-3 border-t border-gray-100 flex items-center justify-center gap-1 text-xs font-bold text-forest-700 opacity-90 group-hover:opacity-100 group-hover:text-gold-600 transition-colors">
                  <span>Browse</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. RECENT & FEATURED ANIMALS FROM MONGODB */}
      <section className="bg-[#f7f5ed] py-16 sm:py-20 border-y border-[#e7e3d6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-gold-700 bg-gold-50 px-3 py-1 rounded-full mb-2 border border-gold-200">
                <Sparkles className="w-3.5 h-3.5 text-gold-600" />
                <span>Live Marketplace Listings</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black font-serif text-forest-900 tracking-tight">
                Recently Listed Animals
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Verified dairy cattle, breeding stock, and working animals posted directly by farmers.
              </p>
            </div>

            <Link
              to="/buy-animals"
              className="inline-flex items-center gap-2 text-sm font-bold text-forest-700 hover:text-forest-900 group bg-white hover:bg-forest-50 px-4 py-2.5 rounded-xl transition-all border border-gray-200 shadow-sm"
            >
              <span>Explore All Listings</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-forest-700" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-3xl p-4 h-96 animate-pulse border border-gray-200"></div>
              ))}
            </div>
          ) : animals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {animals.map((animal) => (
                <div
                  key={animal._id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#e5ece7] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 group"
                >
                  {/* Top Image Box */}
                  <div className="relative h-60 bg-gray-100 overflow-hidden">
                    <img
                      src={resolveImageUrl(animal.images?.[0], animal.category)}
                      alt={animal.title || animal.name}
                      onError={(e) => handleImageError(e, animal.category)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Gradient Overlay for badges & price */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                    {/* Category Pill */}
                    <span className="absolute top-3.5 left-3.5 bg-forest-900/90 backdrop-blur-md text-white text-[11px] font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {animal.category}
                    </span>

                    {/* Floating Actions: Favorite & Compare */}
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (isInCompare(animal._id)) {
                            removeFromCompare(animal._id);
                          } else {
                            addToCompare(animal);
                          }
                        }}
                        className={`p-2.5 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
                          isInCompare(animal._id)
                            ? 'bg-gold-500 text-white scale-105'
                            : 'bg-white/90 text-gray-700 hover:bg-gold-500 hover:text-white'
                        }`}
                        title={isInCompare(animal._id) ? 'Remove from comparison' : 'Compare side-by-side'}
                      >
                        <Scale className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => toggleFavorite(animal._id)}
                        className={`p-2.5 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
                          isFavorite(animal._id)
                            ? 'bg-red-500 text-white scale-105'
                            : 'bg-white/90 text-gray-700 hover:text-red-500 hover:bg-white'
                        }`}
                        title={isFavorite(animal._id) ? 'Saved' : 'Save animal'}
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>

                    {/* Price Banner */}
                    <div className="absolute bottom-3.5 left-3.5">
                      <span className="bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-2xl text-forest-900 font-black text-lg shadow-md inline-flex items-center gap-1.5">
                        <span>₹{animal.price?.toLocaleString('en-IN')}</span>
                        {animal.negotiable && (
                          <span className="text-[10px] font-bold text-forest-600 bg-forest-50 px-1.5 py-0.5 rounded-md uppercase">
                            Negotiable
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Breed & Age Meta */}
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                        <span className="font-extrabold text-forest-700 uppercase tracking-wider bg-forest-50 px-2.5 py-0.5 rounded-lg border border-forest-100">
                          {animal.breed}
                        </span>
                        <span className="font-semibold text-gray-600">
                          {animal.gender} • {animal.age} Yrs
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-gray-900 text-lg leading-snug line-clamp-1 group-hover:text-forest-700 transition-colors">
                        <Link to={`/animal/${animal._id}`}>{animal.title || animal.name}</Link>
                      </h3>

                      {/* Productivity / Health Specs */}
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-700 bg-forest-50/40 p-3 rounded-2xl border border-forest-100/60">
                        {animal.milkProducing ? (
                          <>
                            <div>
                              <span className="text-gray-400 block text-[10px] uppercase font-bold">Daily Milk Yield</span>
                              <span className="font-black text-forest-800 text-sm">{animal.dailyMilkProduction || 0} L / Day</span>
                            </div>
                            <div>
                              <span className="text-gray-400 block text-[10px] uppercase font-bold">Lactation Cycle</span>
                              <span className="font-bold text-gray-800 text-sm">{animal.lactationNumber ? `${animal.lactationNumber}nd Cycle` : '1st Cycle'}</span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <span className="text-gray-400 block text-[10px] uppercase font-bold">Animal Weight</span>
                              <span className="font-black text-gray-800 text-sm">{animal.weight ? `${animal.weight} kg` : 'Standard'}</span>
                            </div>
                            <div>
                              <span className="text-gray-400 block text-[10px] uppercase font-bold">Health Condition</span>
                              <span className="font-bold text-emerald-700 text-sm">{animal.healthStatus || 'Healthy & Active'}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Location & View Button */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 truncate">
                        <MapPin className="w-3.5 h-3.5 text-forest-600 flex-shrink-0" />
                        <span className="truncate font-medium">
                          {animal.location?.villageCity || animal.location?.district || 'India'}, {animal.location?.state || ''}
                        </span>
                      </div>

                      <Link
                        to={`/animal/${animal._id}`}
                        className="px-4 py-2 bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex-shrink-0"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-gray-200 p-8 shadow-sm">
              <p className="text-gray-600 font-semibold text-lg">No livestock currently listed in this section.</p>
              <Link to="/sell-animal" className="mt-4 inline-flex items-center gap-2 font-bold text-forest-700 bg-forest-50 px-5 py-2.5 rounded-xl hover:bg-forest-100 transition-colors">
                <span>Be the first to list an animal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW PASHUBAZAAR WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full mb-1 border border-forest-100">
            <Layers className="w-3.5 h-3.5 text-gold-600" />
            <span>Simple 4-Step Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-serif text-forest-900 tracking-tight">
            How PashuBazaar Works
          </h2>
          <p className="text-gray-600 text-sm sm:text-base">
            Transparent, safe, and farmer-friendly steps to buy and sell livestock without intermediaries.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          
          <div className="bg-white p-7 rounded-3xl border border-[#e5ece7] shadow-sm relative hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-forest-50 text-forest-800 font-black text-2xl flex items-center justify-center mb-5 border border-forest-100 shadow-inner">
              1
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Search &amp; Filter</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Find cattle or livestock in your preferred district, state, breed, milk capacity, or budget range with precise filters.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-[#e5ece7] shadow-sm relative hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-gold-50 text-gold-700 font-black text-2xl flex items-center justify-center mb-5 border border-gold-100 shadow-inner">
              2
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Compare Animals</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Use our side-by-side comparison tool to evaluate milk yield, lactation cycle, age, price, and health records before calling.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-[#e5ece7] shadow-sm relative hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-forest-50 text-forest-800 font-black text-2xl flex items-center justify-center mb-5 border border-forest-100 shadow-inner">
              3
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Direct Farmer Call</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Connect directly with verified farmers on phone or WhatsApp. Negotiate rates transparently with zero commission deductions.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-[#e5ece7] shadow-sm relative hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-gold-50 text-gold-700 font-black text-2xl flex items-center justify-center mb-5 border border-gold-100 shadow-inner">
              4
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Inspect &amp; Handover</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Visit the seller's farm in person, verify consecutive morning &amp; evening milking sessions, and complete safe on-spot handover.
            </p>
          </div>

        </div>
      </section>

      {/* 5. TRUST, BIOSECURITY & VERIFICATION PROTOCOL */}
      <section className="bg-forest-900 text-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-forest-800 border border-gold-400/30 text-gold-400 text-xs font-bold tracking-wider uppercase">
                <ShieldCheck className="w-4 h-4" />
                <span>Buyer Trust &amp; Biosecurity</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black font-serif text-white tracking-tight leading-tight">
                Safe Livestock Trading Best Practices
              </h2>

              <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed">
                Animal health and biosecurity are critical for sustainable dairy and livestock operations. Follow our 3-point buyer safety protocol before making payments:
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5 bg-forest-800/40 p-4 rounded-2xl border border-forest-700/60">
                  <CheckCircle2 className="w-5 h-5 text-gold-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-200">
                    <strong className="text-white block font-bold mb-0.5">Witness 2 Consecutive Milking Sessions:</strong>
                    For dairy cows and buffaloes, visit the seller's farm to witness both morning and evening milking to confirm daily milk volume firsthand.
                  </p>
                </div>

                <div className="flex items-start gap-3.5 bg-forest-800/40 p-4 rounded-2xl border border-forest-700/60">
                  <CheckCircle2 className="w-5 h-5 text-gold-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-200">
                    <strong className="text-white block font-bold mb-0.5">Examine Dental Age &amp; Vaccination Card:</strong>
                    Confirm teeth eruption to verify exact age. Inspect FMD (Foot &amp; Mouth Disease), HS, and BQ vaccination documentation.
                  </p>
                </div>

                <div className="flex items-start gap-3.5 bg-forest-800/40 p-4 rounded-2xl border border-forest-700/60">
                  <CheckCircle2 className="w-5 h-5 text-gold-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-200">
                    <strong className="text-white block font-bold mb-0.5">Never Send Advance Online Deposits:</strong>
                    Avoid paying booking amounts before physical verification. Pay only upon inspection and loading into transport vehicles.
                  </p>
                </div>
              </div>
            </div>

            {/* Moderation & Report Box */}
            <div className="bg-forest-800/90 border border-forest-700 p-8 sm:p-10 rounded-3xl space-y-6 shadow-2xl backdrop-blur-md">
              <div className="w-14 h-14 rounded-2xl bg-gold-500/10 border border-gold-400/30 flex items-center justify-center text-gold-400 mb-2">
                <ShieldCheck className="w-7 h-7" />
              </div>

              <div>
                <h3 className="font-bold text-xl text-white">Community Moderation &amp; Verification</h3>
                <p className="text-xs text-gray-400 mt-1">Our livestock review desk monitors listings 24/7</p>
              </div>

              <p className="text-sm text-gray-300 leading-relaxed">
                Found an inaccurate price, suspicious seller, or duplicate listing? Click <strong>"Report Listing"</strong> on any animal page. Our team promptly audits reports and bans suspicious accounts to protect Indian farmers.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/buy-animals"
                  className="px-6 py-3 bg-gold-500 hover:bg-gold-600 active:scale-[0.98] text-forest-950 font-black rounded-xl text-sm transition-all shadow-md text-center"
                >
                  Explore Verified Listings
                </Link>
                <Link
                  to="/contact"
                  className="px-6 py-3 bg-forest-700 hover:bg-forest-600 text-white font-bold rounded-xl text-sm transition-colors text-center border border-forest-600"
                >
                  Contact Helpdesk
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. VOICE OF INDIAN FARMERS (COMMUNITY TESTIMONIALS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full mb-1 border border-forest-100">
            <Users className="w-3.5 h-3.5 text-gold-600" />
            <span>Farmer Community</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-serif text-forest-900 tracking-tight">
            Trusted by Farmers Across India
          </h2>
          <p className="text-gray-600 text-sm sm:text-base">
            Real stories from dairy farmers and pastoral livestock keepers who buy and sell on PashuBazaar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {TESTIMONIALS.map((t, idx) => (
            <div
              key={idx}
              className="bg-white p-7 sm:p-8 rounded-3xl border border-[#e5ece7] shadow-sm flex flex-col justify-between hover:shadow-lg transition-all"
            >
              <div className="space-y-4">
                {/* Rating Stars */}
                <div className="flex items-center gap-1 text-gold-500">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>

                <p className="text-gray-700 text-sm sm:text-base leading-relaxed italic">
                  "{t.text}"
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-3.5">
                <img
                  src={t.image}
                  alt={t.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-forest-100"
                  loading="lazy"
                />
                <div>
                  <h4 className="font-bold text-gray-900 text-sm leading-tight">{t.name}</h4>
                  <p className="text-xs text-forest-700 font-semibold">{t.role}</p>
                  <p className="text-[11px] text-gray-400">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full mb-1 border border-forest-100">
            <HelpCircle className="w-3.5 h-3.5 text-gold-600" />
            <span>Answers &amp; Clarifications</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-serif text-forest-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#e5ece7] shadow-sm overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 font-bold text-gray-900 hover:text-forest-700 cursor-pointer"
                >
                  <span className="text-base sm:text-lg">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-forest-700 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 text-sm sm:text-base text-gray-600 leading-relaxed border-t border-gray-100 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. HIGH-CONVERTING SELLER CTA BANNER */}
      <section className="bg-forest-800 text-white py-16 px-4 sm:px-6 lg:px-8 border-t border-forest-700 relative overflow-hidden">
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="space-y-3 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-700/80 border border-gold-400/30 text-gold-400 text-xs font-bold uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>For Farmers &amp; Breeders</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black font-serif tracking-tight text-white">
              Ready to Sell Your Livestock Online?
            </h2>
            <p className="text-emerald-100/90 text-sm sm:text-base max-w-xl">
              List your dairy cow, Murrah buffalo, breeding goat, or working bull for free. Connect with verified buyers across your state with zero commissions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 flex-shrink-0">
            <Link
              to="/sell-animal"
              className="px-8 py-4 bg-gold-500 hover:bg-gold-600 active:scale-[0.98] text-forest-950 font-black rounded-2xl text-base shadow-xl transition-all hover:shadow-2xl text-center"
            >
              List Your Animal Free
            </Link>
            <Link
              to="/buy-animals"
              className="px-8 py-4 bg-forest-700/80 hover:bg-forest-700 text-white font-bold rounded-2xl text-base transition-colors border border-emerald-500/30 text-center"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

export default HomePage;
