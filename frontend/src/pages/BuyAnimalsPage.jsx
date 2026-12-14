import SEO from '../components/SEO';
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAnimals, getCategories } from '../services/api';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  Search,
  Filter,
  RotateCcw,
  Heart,
  Scale,
  MapPin,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  Tag,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';

const CATEGORIES = ['All Categories', 'Cow', 'Buffalo', 'Goat', 'Sheep', 'Bull', 'Ox', 'Other'];

const CATEGORY_ITEMS = [
  { name: 'All Categories', value: '', icon: '🌾' },
  { name: 'Cow', value: 'Cow', hindi: 'गाय', icon: '🐄' },
  { name: 'Buffalo', value: 'Buffalo', hindi: 'भैंस', icon: '🐃' },
  { name: 'Goat', value: 'Goat', hindi: 'बकरी', icon: '🐐' },
  { name: 'Sheep', value: 'Sheep', hindi: 'भेड़', icon: '🐑' },
  { name: 'Bull', value: 'Bull', hindi: 'सांड', icon: '🐂' },
  { name: 'Ox', value: 'Ox', hindi: 'बैल', icon: '🚜' },
  { name: 'Other', value: 'Other', hindi: 'अन्य', icon: '✨' }
];

const STATES = [
  'All States',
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

function BuyAnimalsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [categoryCounts, setCategoryCounts] = useState({});

  const isCategoriesTab = searchParams.get('tab') === 'categories';

  // State initialized from URL query parameters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    breed: searchParams.get('breed') || '',
    gender: searchParams.get('gender') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minAge: searchParams.get('minAge') || '',
    maxAge: searchParams.get('maxAge') || '',
    state: searchParams.get('state') || '',
    healthStatus: searchParams.get('healthStatus') || '',
    sort: searchParams.get('sort') || 'newest'
  });

  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCompare, isInCompare, removeFromCompare } = useCompare();

  // Load category counts from backend
  useEffect(() => {
    getCategories()
      .then((data) => {
        if (Array.isArray(data)) {
          const map = {};
          data.forEach((item) => {
            if (item.name) map[item.name] = item.count;
          });
          setCategoryCounts(map);
        }
      })
      .catch((err) => console.error('Failed to load category counts:', err));
  }, []);

  const loadAnimals = async (appliedFilters = filters, targetPage = 1) => {
    try {
      setLoading(true);
      setError('');

      const cleanCategory = appliedFilters.category && appliedFilters.category !== 'All Categories' && appliedFilters.category !== 'all'
        ? appliedFilters.category
        : undefined;

      const params = {
        page: targetPage,
        limit: 12,
        ...(cleanCategory ? { category: cleanCategory } : {}),
        ...(appliedFilters.breed ? { breed: appliedFilters.breed } : {}),
        ...(appliedFilters.gender && appliedFilters.gender !== 'All' && appliedFilters.gender !== 'All Genders' ? { gender: appliedFilters.gender } : {}),
        ...(appliedFilters.minPrice ? { minPrice: appliedFilters.minPrice } : {}),
        ...(appliedFilters.maxPrice ? { maxPrice: appliedFilters.maxPrice } : {}),
        ...(appliedFilters.minAge ? { minAge: appliedFilters.minAge } : {}),
        ...(appliedFilters.maxAge ? { maxAge: appliedFilters.maxAge } : {}),
        ...(appliedFilters.state && appliedFilters.state !== 'All States' && appliedFilters.state !== 'All Locations' ? { state: appliedFilters.state } : {}),
        ...(appliedFilters.healthStatus && appliedFilters.healthStatus !== 'All' ? { healthStatus: appliedFilters.healthStatus } : {}),
        ...(appliedFilters.search ? { search: appliedFilters.search } : {}),
        ...(appliedFilters.sort ? { sort: appliedFilters.sort } : {})
      };

      const res = await getAnimals(params);
      setAnimals(res.data || []);
      setTotal(res.total || res.count || 0);
      setPage(res.page || targetPage);
      setPages(res.pages || 1);
    } catch (err) {
      console.error(err);
      setError('Unable to load listings. Please try again.');
      setAnimals([]);
    } finally {
      setLoading(false);
    }
  };

  // Re-sync filters and reload listings whenever searchParams changes
  useEffect(() => {
    const urlCategory = searchParams.get('category') || '';
    const urlState = searchParams.get('state') || '';
    const urlSearch = searchParams.get('search') || '';
    const urlMinPrice = searchParams.get('minPrice') || '';
    const urlMaxPrice = searchParams.get('maxPrice') || '';
    const urlBreed = searchParams.get('breed') || '';
    const urlGender = searchParams.get('gender') || '';
    const urlMinAge = searchParams.get('minAge') || '';
    const urlMaxAge = searchParams.get('maxAge') || '';
    const urlHealth = searchParams.get('healthStatus') || '';
    const urlSort = searchParams.get('sort') || 'newest';

    const currentFilters = {
      search: urlSearch,
      category: urlCategory === 'All Categories' ? '' : urlCategory,
      breed: urlBreed,
      gender: urlGender === 'All' || urlGender === 'All Genders' ? '' : urlGender,
      minPrice: urlMinPrice,
      maxPrice: urlMaxPrice,
      minAge: urlMinAge,
      maxAge: urlMaxAge,
      state: urlState === 'All States' || urlState === 'All Locations' ? '' : urlState,
      healthStatus: urlHealth === 'All' ? '' : urlHealth,
      sort: urlSort
    };

    setFilters(currentFilters);
    loadAnimals(currentFilters, 1);
  }, [searchParams]);

  // Synchronize state with URL search params
  const updateUrlWithFilters = (updatedFilters) => {
    const nextParams = new URLSearchParams();
    if (searchParams.get('tab')) {
      nextParams.set('tab', searchParams.get('tab'));
    }
    if (updatedFilters.category && updatedFilters.category !== 'All Categories') {
      nextParams.set('category', updatedFilters.category);
    }
    if (updatedFilters.search) nextParams.set('search', updatedFilters.search);
    if (updatedFilters.breed) nextParams.set('breed', updatedFilters.breed);
    if (updatedFilters.gender && updatedFilters.gender !== 'All' && updatedFilters.gender !== 'All Genders') {
      nextParams.set('gender', updatedFilters.gender);
    }
    if (updatedFilters.state && updatedFilters.state !== 'All States' && updatedFilters.state !== 'All Locations') {
      nextParams.set('state', updatedFilters.state);
    }
    if (updatedFilters.minPrice) nextParams.set('minPrice', updatedFilters.minPrice);
    if (updatedFilters.maxPrice) nextParams.set('maxPrice', updatedFilters.maxPrice);
    if (updatedFilters.minAge) nextParams.set('minAge', updatedFilters.minAge);
    if (updatedFilters.maxAge) nextParams.set('maxAge', updatedFilters.maxAge);
    if (updatedFilters.healthStatus && updatedFilters.healthStatus !== 'All') {
      nextParams.set('healthStatus', updatedFilters.healthStatus);
    }
    if (updatedFilters.sort && updatedFilters.sort !== 'newest') {
      nextParams.set('sort', updatedFilters.sort);
    }

    setSearchParams(nextParams);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...filters, [name]: value };
    setFilters(updated);
    if (name === 'category') {
      updateUrlWithFilters(updated);
    }
  };

  const handleCategorySelect = (categoryValue) => {
    const nextCategory = (categoryValue === 'All Categories' || categoryValue === '' || (filters.category === categoryValue && categoryValue !== ''))
      ? ''
      : categoryValue;
    const updated = { ...filters, category: nextCategory };
    setFilters(updated);
    updateUrlWithFilters(updated);
  };

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    setMobileFilterOpen(false);
    updateUrlWithFilters(filters);
  };

  const handleResetFilters = () => {
    const reset = {
      search: '',
      category: '',
      breed: '',
      gender: '',
      minPrice: '',
      maxPrice: '',
      minAge: '',
      maxAge: '',
      state: '',
      healthStatus: '',
      sort: 'newest'
    };
    setFilters(reset);
    setSearchParams({});
  };

  const removeSingleFilter = (key) => {
    const updated = { ...filters, [key]: '' };
    setFilters(updated);
    updateUrlWithFilters(updated);
  };

  // Active filter tags for quick removal
  const activeFilters = [];
  if (filters.category) activeFilters.push({ key: 'category', label: `Category: ${filters.category}` });
  if (filters.search) activeFilters.push({ key: 'search', label: `"${filters.search}"` });
  if (filters.state) activeFilters.push({ key: 'state', label: `State: ${filters.state}` });
  if (filters.gender) activeFilters.push({ key: 'gender', label: `Gender: ${filters.gender}` });
  if (filters.minPrice) activeFilters.push({ key: 'minPrice', label: `Min ₹${Number(filters.minPrice).toLocaleString('en-IN')}` });
  if (filters.maxPrice) activeFilters.push({ key: 'maxPrice', label: `Max ₹${Number(filters.maxPrice).toLocaleString('en-IN')}` });
  if (filters.minAge || filters.maxAge) activeFilters.push({ key: 'minAge', label: `Age: ${filters.minAge || 0} - ${filters.maxAge || 20} Yrs` });

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <SEO title="Browse & Buy Cattle, Cows & Buffaloes" description="Explore verified livestock listings across India. Compare dairy cattle, filter by milk yield, price, state and breed directly." />
      <div className="max-w-7xl mx-auto">
        
        {/* 1. TOP BREADCRUMBS & BANNER HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 mb-2">
            <Link to="/" className="hover:text-forest-700 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-forest-800 font-bold">Buy Animals</span>
            {filters.category && (
              <>
                <span>/</span>
                <span className="text-gold-600 font-bold">{filters.category}</span>
              </>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#e5ece7]">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full mb-2 border border-forest-100">
                <Sparkles className="w-3.5 h-3.5 text-gold-600" />
                <span>Livestock Marketplace</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black font-serif text-forest-900 tracking-tight">
                {filters.category ? `${filters.category} Listings for Sale` : 'Browse Animals for Sale'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Showing <strong className="text-forest-800 font-bold">{total}</strong> verified listings across India with direct farmer contact.
              </p>
            </div>

            {/* Quick Controls: Mobile Filter Drawer Trigger & Sorting */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-2xl text-sm font-bold text-gray-800 shadow-sm hover:bg-gray-50 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-forest-700" />
                <span>Filters {activeFilters.length > 0 && `(${activeFilters.length})`}</span>
              </button>

              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl px-3.5 py-2 shadow-sm">
                <ArrowUpDown className="w-4 h-4 text-forest-600" />
                <span className="text-xs font-bold text-gray-500 hidden sm:inline">Sort:</span>
                <select
                  name="sort"
                  value={filters.sort}
                  onChange={(e) => {
                    const updated = { ...filters, sort: e.target.value };
                    setFilters(updated);
                    loadAnimals(updated, 1);
                  }}
                  className="bg-transparent text-sm font-semibold text-gray-800 focus:outline-none cursor-pointer"
                >
                  <option value="newest">Newest Listed</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-semibold">
            {error}
          </div>
        )}

        {/* 2. CATEGORIES NAVIGATION CHIPS */}
        <section
          id="categories-navigation"
          className={`mb-8 p-4 sm:p-5 rounded-3xl border transition-all ${
            isCategoriesTab
              ? 'bg-emerald-50/90 border-emerald-300 ring-2 ring-emerald-500/20 shadow-md'
              : 'bg-white border-[#e5ece7] shadow-sm'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-forest-700 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gold-600" />
                <span>Categories</span>
              </span>
              {filters.category ? (
                <span className="text-xs bg-forest-100 text-forest-800 font-bold px-2.5 py-0.5 rounded-full">
                  {filters.category}
                </span>
              ) : (
                <span className="text-xs text-gray-400 font-medium">
                  Select a category to filter listings
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <Link
                to="/categories"
                className="text-xs font-bold text-forest-700 hover:text-gold-600 flex items-center gap-1 transition-colors"
              >
                <span>Discover All Categories</span>
                <ArrowRight className="w-3 h-3" />
              </Link>

              {filters.category && (
                <button
                  type="button"
                  onClick={() => handleCategorySelect('')}
                  className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>Clear</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Chips */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {CATEGORY_ITEMS.map((item) => {
              const isActive =
                (!filters.category && !item.value) ||
                (filters.category && filters.category.toLowerCase() === item.value.toLowerCase());
              const count = item.value === '' ? total : (categoryCounts[item.name] ?? 0);

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleCategorySelect(item.value)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all border cursor-pointer ${
                    isActive
                      ? 'bg-forest-700 text-white border-forest-700 shadow-md shadow-forest-900/15 scale-[1.02]'
                      : 'bg-[#fbf9f2] hover:bg-forest-50 text-gray-700 hover:text-forest-800 border-gray-200'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.name}</span>
                  {item.hindi && (
                    <span className={`text-[11px] font-normal ${isActive ? 'text-emerald-200' : 'text-gray-400'}`}>
                      ({item.hindi})
                    </span>
                  )}
                  {count !== undefined && count !== null && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. ACTIVE APPLIED FILTERS CHIPS */}
        {activeFilters.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2 p-3 bg-white rounded-2xl border border-gray-200/80 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-gold-500" />
              <span>Applied:</span>
            </span>

            {activeFilters.map((af) => (
              <span
                key={af.key}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-forest-50 text-forest-800 border border-forest-200 text-xs font-bold"
              >
                <span>{af.label}</span>
                <button
                  type="button"
                  onClick={() => removeSingleFilter(af.key)}
                  className="hover:text-red-600 transition-colors cursor-pointer"
                  title="Remove filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold text-gray-500 hover:text-forest-800 ml-auto flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          </div>
        )}

        {/* 4. MAIN LAYOUT: SIDEBAR + LISTINGS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* DESKTOP FILTERS SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="bg-white rounded-3xl border border-[#e5ece7] p-6 shadow-sm sticky top-28 space-y-6">
              
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <span className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                  <Filter className="w-4 h-4 text-forest-700" />
                  <span>Refine Listings</span>
                </span>
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-gray-400 hover:text-forest-700 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset All</span>
                </button>
              </div>

              <form onSubmit={handleApplyFilters} className="space-y-4">
                
                {/* Search Keywords */}
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 tracking-wider block mb-1.5">
                    Keywords
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="search"
                      placeholder="Breed, village, seller..."
                      value={filters.search}
                      onChange={handleInputChange}
                      className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl pl-9 pr-3.5 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none transition-all placeholder:text-gray-400 font-medium"
                    />
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  </div>
                </div>

                {/* Category Select */}
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 tracking-wider block mb-1.5">
                    Category
                  </label>
                  <select
                    name="category"
                    value={filters.category}
                    onChange={handleInputChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl px-3.5 py-2.5 text-sm text-gray-900 font-medium focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c === 'All Categories' ? '' : c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* State Location Select */}
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 tracking-wider block mb-1.5">
                    State / Location
                  </label>
                  <select
                    name="state"
                    value={filters.state}
                    onChange={handleInputChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl px-3.5 py-2.5 text-sm text-gray-900 font-medium focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {STATES.map((s) => (
                      <option key={s} value={s === 'All States' ? '' : s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gender Filter */}
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 tracking-wider block mb-1.5">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={filters.gender}
                    onChange={handleInputChange}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl px-3.5 py-2.5 text-sm text-gray-900 font-medium focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none cursor-pointer"
                  >
                    <option value="">All Genders</option>
                    <option value="Female">Female (Milking / Breeding)</option>
                    <option value="Male">Male (Draft / Breeding Stud)</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 tracking-wider block mb-1.5">
                    Price Range (₹)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      name="minPrice"
                      placeholder="Min ₹"
                      value={filters.minPrice}
                      onChange={handleInputChange}
                      className="bg-forest-50/40 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                    />
                    <input
                      type="number"
                      name="maxPrice"
                      placeholder="Max ₹"
                      value={filters.maxPrice}
                      onChange={handleInputChange}
                      className="bg-forest-50/40 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Age Range */}
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 tracking-wider block mb-1.5">
                    Age (Years)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      name="minAge"
                      placeholder="Min Yrs"
                      value={filters.minAge}
                      onChange={handleInputChange}
                      className="bg-forest-50/40 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                    />
                    <input
                      type="number"
                      name="maxAge"
                      placeholder="Max Yrs"
                      value={filters.maxAge}
                      onChange={handleInputChange}
                      className="bg-forest-50/40 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-forest-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-extrabold py-3 px-4 rounded-2xl text-sm transition-all shadow-md shadow-forest-900/15 cursor-pointer mt-2"
                >
                  Apply Filters
                </button>
              </form>

              {/* Direct Seller Callout */}
              <div className="pt-4 border-t border-gray-100 bg-forest-50/50 p-4 rounded-2xl border border-forest-100/60 text-center">
                <span className="text-xs font-bold text-forest-800 block">Selling Livestock?</span>
                <p className="text-[11px] text-gray-500 mt-0.5">List your cow, buffalo or goat for free.</p>
                <Link
                  to="/sell-animal"
                  className="mt-2.5 inline-block text-xs font-black text-forest-700 hover:text-gold-600"
                >
                  Post a Free Listing &rarr;
                </Link>
              </div>

            </div>
          </aside>

          {/* ANIMAL CARDS GRID */}
          <main className="col-span-1 lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-3xl h-96 animate-pulse border border-gray-200"></div>
                ))}
              </div>
            ) : animals.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                  {animals.map((animal) => (
                    <div
                      key={animal._id}
                      className="bg-white rounded-3xl overflow-hidden border border-[#e5ece7] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 group"
                    >
                      {/* Image Presentation */}
                      <div className="relative h-56 bg-gray-100 overflow-hidden">
                        <img
                          src={resolveImageUrl(animal.images?.[0], animal.category)}
                          alt={animal.title || animal.name}
                          onError={(e) => handleImageError(e, animal.category)}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />

                        {/* Top Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                        {/* Category Pill */}
                        <span className="absolute top-3.5 left-3.5 bg-forest-900/90 backdrop-blur-md text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                          {animal.category}
                        </span>

                        {/* Floating Compare & Favorite Actions */}
                        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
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
                            title={isInCompare(animal._id) ? 'Remove from compare' : 'Add to compare'}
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

                        {/* Price Tag with Indian Rupee formatting */}
                        <div className="absolute bottom-3.5 left-3.5">
                          <span className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-2xl text-forest-900 font-black text-base sm:text-lg shadow-md inline-flex items-center gap-1.5">
                            <span>₹{animal.price?.toLocaleString('en-IN')}</span>
                            {animal.negotiable && (
                              <span className="text-[10px] font-bold text-forest-600 bg-forest-50 px-1.5 py-0.5 rounded-md uppercase">
                                Neg.
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5">
                        <div>
                          {/* Breed & Age */}
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                            <span className="font-extrabold text-forest-700 uppercase tracking-wider bg-forest-50 px-2 py-0.5 rounded-lg border border-forest-100">
                              {animal.breed}
                            </span>
                            <span className="font-semibold text-gray-600">
                              {animal.gender} • {animal.age} Yrs
                            </span>
                          </div>

                          {/* Title */}
                          <h3 className="font-bold text-gray-900 text-base leading-snug line-clamp-1 group-hover:text-forest-700 transition-colors">
                            <Link to={`/animal/${animal._id}`}>{animal.title || animal.name}</Link>
                          </h3>

                          {/* Specs: Dairy vs Working */}
                          <div className="mt-2.5 text-xs bg-forest-50/40 p-2.5 rounded-2xl border border-forest-100/60 flex items-center justify-between text-gray-700">
                            {animal.milkProducing ? (
                              <>
                                <span>Milk: <strong className="text-forest-800 font-bold">{animal.dailyMilkProduction || 0} L/day</strong></span>
                                <span>Lactation: <strong className="text-gray-800">{animal.lactationNumber ? `${animal.lactationNumber}nd` : '1st'}</strong></span>
                              </>
                            ) : (
                              <>
                                <span>Weight: <strong className="text-gray-800">{animal.weight ? `${animal.weight} kg` : 'Standard'}</strong></span>
                                <span className="text-emerald-700 font-bold">{animal.healthStatus || 'Healthy'}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Location & Action */}
                        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 text-xs text-gray-500 truncate">
                            <MapPin className="w-3.5 h-3.5 text-forest-600 flex-shrink-0" />
                            <span className="truncate font-medium">
                              {animal.location?.villageCity || animal.location?.district || 'India'}, {animal.location?.state || ''}
                            </span>
                          </div>

                          <Link
                            to={`/animal/${animal._id}`}
                            className="px-3.5 py-1.5 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white text-xs font-bold rounded-xl transition-all shadow-sm flex-shrink-0"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Modern Pagination */}
                {pages > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-3">
                    <button
                      disabled={page <= 1 || loading}
                      onClick={() => loadAnimals(filters, page - 1)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-sm font-bold text-gray-700 disabled:opacity-40 hover:bg-forest-50 hover:border-forest-200 transition-all cursor-pointer shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>

                    <span className="text-sm font-bold text-forest-800 bg-forest-50 px-4 py-2 rounded-2xl border border-forest-100">
                      Page {page} of {pages}
                    </span>

                    <button
                      disabled={page >= pages || loading}
                      onClick={() => loadAnimals(filters, page + 1)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-sm font-bold text-gray-700 disabled:opacity-40 hover:bg-forest-50 hover:border-forest-200 transition-all cursor-pointer shadow-sm"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* EMPTY STATE */
              <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center space-y-4 shadow-sm">
                <div className="w-20 h-20 rounded-3xl bg-forest-50 text-forest-800 mx-auto flex items-center justify-center text-4xl shadow-inner border border-forest-100">
                  {filters.category ? (CATEGORY_ITEMS.find((c) => c.value === filters.category)?.icon || '🐄') : '🔍'}
                </div>
                
                <h3 className="text-2xl font-black font-serif text-gray-900">
                  {filters.category
                    ? `No ${filters.category} listings found`
                    : 'No livestock matches your criteria'}
                </h3>

                <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
                  {filters.category
                    ? `There are currently no active listings in the ${filters.category} category matching your filters. Try clearing specific price or state filters, or explore all categories.`
                    : 'Try broadening your budget range, clearing search terms, or exploring all states.'}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                  {filters.category && (
                    <button
                      type="button"
                      onClick={() => handleCategorySelect('')}
                      className="px-6 py-3 bg-forest-700 text-white rounded-2xl text-sm font-bold hover:bg-forest-800 transition-colors shadow-md cursor-pointer"
                    >
                      Browse All Categories
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-6 py-3 bg-gray-100 text-gray-800 rounded-2xl text-sm font-bold hover:bg-gray-200 transition-colors cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* 5. MOBILE FILTERS SLIDE-OVER DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-sm h-full p-6 overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="font-extrabold text-xl text-gray-900 flex items-center gap-2">
                <Filter className="w-5 h-5 text-forest-700" />
                <span>Filters</span>
              </span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 text-gray-500 hover:text-gray-900 rounded-xl hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Keywords</label>
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleInputChange}
                  placeholder="Breed, village..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Category</label>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c === 'All Categories' ? '' : c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-600 block mb-1">State</label>
                <select
                  name="state"
                  value={filters.state}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {STATES.map((s) => (
                    <option key={s} value={s === 'All States' ? '' : s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Gender</label>
                <select
                  name="gender"
                  value={filters.gender}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
                >
                  <option value="">All Genders</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Price Range (₹)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    placeholder="Min ₹"
                    value={filters.minPrice}
                    onChange={handleInputChange}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    name="maxPrice"
                    placeholder="Max ₹"
                    value={filters.maxPrice}
                    onChange={handleInputChange}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Age (Years)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="minAge"
                    placeholder="Min"
                    value={filters.minAge}
                    onChange={handleInputChange}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    name="maxAge"
                    placeholder="Max"
                    value={filters.maxAge}
                    onChange={handleInputChange}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="pt-4 flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="w-full bg-forest-700 text-white font-extrabold py-3 rounded-2xl text-sm shadow-md"
                >
                  Apply Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleResetFilters();
                    setMobileFilterOpen(false);
                  }}
                  className="w-full bg-gray-100 text-gray-700 font-bold py-2.5 rounded-2xl text-sm"
                >
                  Reset All
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default BuyAnimalsPage;
