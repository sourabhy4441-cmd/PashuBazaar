import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFavorites } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';
import {
  Heart,
  Scale,
  MapPin,
  ArrowRight,
  Trash2,
  ShieldCheck,
  Search,
  ExternalLink,
  Phone,
  MessageCircle,
  Tag,
  ArrowLeft,
  Sparkles,
  Info
} from 'lucide-react';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';

const CATEGORIES = ['All', 'Cow', 'Buffalo', 'Goat', 'Sheep', 'Bull', 'Ox', 'Other'];

function FavoritesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { removeFavorite, favorites } = useFavorites();
  const { addToCompare, isInCompare, removeFromCompare } = useCompare();

  const [favoriteAnimals, setFavoriteAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [contactModalAnimal, setContactModalAnimal] = useState(null);

  // Fetch full favorite animals list from API
  useEffect(() => {
    const fetchSaved = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await getFavorites();
        const validList = (Array.isArray(data) ? data : [])
          .map((item) => item.animal)
          .filter((animal) => animal && typeof animal === 'object');
        setFavoriteAnimals(validList);
      } catch (err) {
        console.error('Failed to load favorites', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, [user]);

  // Keep local list in sync with context removals
  useEffect(() => {
    if (favoriteAnimals.length > 0) {
      setFavoriteAnimals((prev) => prev.filter((a) => favorites.includes(a._id)));
    }
  }, [favorites]);

  const handleRemove = async (animalId) => {
    await removeFavorite(animalId);
    setFavoriteAnimals((prev) => prev.filter((a) => a._id !== animalId));
  };

  // Filtered animals
  const filteredAnimals = useMemo(() => {
    return favoriteAnimals.filter((animal) => {
      const matchCategory =
        selectedCategory === 'All' ||
        (animal.category || '').toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        (animal.title || '').toLowerCase().includes(q) ||
        (animal.name || '').toLowerCase().includes(q) ||
        (animal.breed || '').toLowerCase().includes(q) ||
        (animal.location?.district || '').toLowerCase().includes(q) ||
        (animal.location?.state || '').toLowerCase().includes(q);

      return matchCategory && matchSearch;
    });
  }, [favoriteAnimals, selectedCategory, searchQuery]);

  if (!user) {
    return (
      <div className="bg-[#fdfbf7] min-h-[85vh] py-16 px-4">
        <div className="max-w-md mx-auto text-center bg-white rounded-3xl p-8 sm:p-10 border border-[#e5ece7] shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-red-50 text-red-500 flex items-center justify-center mx-auto shadow-inner">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full">
              Buyer Saved Animals
            </span>
            <h1 className="text-2xl font-black font-serif text-forest-900 mt-2">
              Sign In to View Favorites
            </h1>
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              Log in to your buyer or farmer account to access your saved cattle, track pricing changes, and contact breeders directly.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/login?redirect=/favorites"
              className="px-6 py-3 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-xl text-sm transition-all shadow"
            >
              Sign In to Account
            </Link>
            <Link
              to="/buy-animals"
              className="px-6 py-3 border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold rounded-xl text-sm transition-all"
            >
              Browse Animals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#e5ece7] gap-4">
          <div>
            <Link
              to="/buyer/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-forest-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Buyer Dashboard</span>
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight">
                Saved Livestock
              </h1>
              <span className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded-full text-xs font-black">
                {favoriteAnimals.length} Saved
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Your personalized shortlist of dairy cows, buffaloes, and livestock
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/compare"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:border-forest-500 text-gray-700 hover:text-forest-800 text-xs font-bold transition-all shadow-xs"
            >
              <Scale className="w-4 h-4 text-gold-500" />
              <span>Go to Comparison</span>
            </Link>

            <Link
              to="/buy-animals"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold transition-all shadow-sm"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Search & Category Filter Shelf */}
        {favoriteAnimals.length > 0 && (
          <div className="bg-white p-4 rounded-2xl border border-[#e5ece7] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {CATEGORIES.map((cat) => {
                const count =
                  cat === 'All'
                    ? favoriteAnimals.length
                    : favoriteAnimals.filter((a) => (a.category || '').toLowerCase() === cat.toLowerCase()).length;
                if (cat !== 'All' && count === 0) return null;
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-forest-700 text-white shadow-xs'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                        isSelected ? 'bg-forest-800 text-gold-300' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Keyword Search */}
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search saved by breed, state..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>
          </div>
        )}

        {/* Content Display */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-semibold text-gray-500">Loading your saved livestock...</p>
          </div>
        ) : favoriteAnimals.length === 0 ? (
          /* Empty State: Zero favorites */
          <div className="bg-white rounded-3xl p-12 text-center border border-[#e5ece7] shadow-sm max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black font-serif text-forest-900">No Saved Animals Yet</h2>
            <p className="text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
              When browsing indigenous dairy cattle, buffaloes or goats, tap the heart icon (<Heart className="w-3.5 h-3.5 inline text-red-500 fill-current" />) on any animal card to save it here for quick access and price tracking.
            </p>
            <div className="pt-2">
              <Link
                to="/buy-animals"
                className="inline-flex items-center gap-2 px-6 py-3 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-xl text-sm transition-all shadow"
              >
                <span>Browse Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : filteredAnimals.length === 0 ? (
          /* Filter zero results */
          <div className="bg-white rounded-3xl p-10 text-center border border-[#e5ece7] shadow-sm space-y-3">
            <p className="text-base font-bold text-gray-800">No saved animals match your current filters</p>
            <p className="text-xs text-gray-500">Try selecting a different category or clearing your search keywords.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-forest-700 underline hover:text-forest-900 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Livestock Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredAnimals.map((animal) => {
              const inCompare = isInCompare(animal._id);
              const isDairy = animal.category === 'Cow' || animal.category === 'Buffalo';

              return (
                <div
                  key={animal._id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#e5ece7] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Photo Header */}
                  <div className="relative h-56 bg-gray-100 overflow-hidden">
                    <img
                      src={resolveImageUrl(animal.images?.[0], animal.category)}
                      alt={animal.title || animal.name}
                      onError={(e) => handleImageError(e, animal.category)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                    {/* Category Tag */}
                    <span className="absolute top-3.5 left-3.5 bg-forest-900/90 backdrop-blur-md text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {animal.category}
                    </span>

                    {/* Top Right Action Icons */}
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                      {/* Compare Tool */}
                      <button
                        onClick={() => {
                          if (inCompare) {
                            removeFromCompare(animal._id);
                          } else {
                            addToCompare(animal);
                          }
                        }}
                        className={`p-2.5 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
                          inCompare
                            ? 'bg-gold-500 text-white scale-105'
                            : 'bg-white/90 text-gray-700 hover:bg-gold-500 hover:text-white'
                        }`}
                        title={inCompare ? 'Remove from comparison' : 'Add to side-by-side compare'}
                      >
                        <Scale className="w-3.5 h-3.5" />
                      </button>

                      {/* Remove Favorite */}
                      <button
                        onClick={() => handleRemove(animal._id)}
                        className="p-2.5 rounded-full bg-red-600 text-white shadow-md hover:bg-red-700 transition-colors cursor-pointer"
                        title="Remove from Saved Animals"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Price in Bottom Overlay */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-baseline justify-between">
                      <span className="text-white font-black text-2xl drop-shadow">
                        ₹{animal.price?.toLocaleString('en-IN')}
                        {animal.negotiable && (
                          <span className="text-xs font-normal text-gold-300 ml-1.5">(Neg.)</span>
                        )}
                      </span>

                      {animal.approved && (
                        <span className="flex items-center gap-1 bg-emerald-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-forest-700 font-bold mb-1">
                        <span>{animal.breed || 'Indigenous'}</span>
                        <span className="text-gray-400 font-normal">{animal.gender || 'Female'}</span>
                      </div>

                      <h3 className="font-bold text-gray-900 text-lg font-serif line-clamp-1 group-hover:text-forest-700 transition-colors">
                        {animal.title || animal.name}
                      </h3>
                    </div>

                    {/* Specs Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50/80 p-3 rounded-2xl border border-gray-100">
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Age</span>
                        <span className="font-bold text-gray-800">{animal.age ? `${animal.age} Years` : '—'}</span>
                      </div>
                      {isDairy && (
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-bold">Daily Milk</span>
                          <span className="font-black text-forest-700">
                            {animal.dailyMilkProduction ? `${animal.dailyMilkProduction} L/day` : '—'}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Health Status</span>
                        <span className="font-bold text-emerald-700 truncate block">
                          {animal.healthStatus || 'Healthy'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Location</span>
                        <span className="font-bold text-gray-800 truncate block">
                          {animal.location?.district || animal.location?.state || 'India'}
                        </span>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="pt-2 flex items-center gap-2">
                      <Link
                        to={`/animal/${animal._id}`}
                        className="flex-1 py-2.5 px-4 bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs rounded-xl text-center transition-all shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        onClick={() => setContactModalAnimal(animal)}
                        className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl transition-all border border-emerald-200 flex items-center justify-center"
                        title="Contact Seller"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Direct Contact Seller Modal */}
        {contactModalAnimal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-gray-200 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-forest-800 font-bold">
                  <Phone className="w-5 h-5 text-emerald-600" />
                  <span>Contact Animal Seller</span>
                </div>
                <button
                  onClick={() => setContactModalAnimal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-gray-900 text-base font-serif">
                  {contactModalAnimal.title || contactModalAnimal.name}
                </h4>
                <p className="text-xs text-forest-700 font-semibold">
                  Asking Price: ₹{contactModalAnimal.price?.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-gray-500">
                  Seller: {contactModalAnimal.ownerName || contactModalAnimal.seller?.fullName || 'Verified Breeder'}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={`tel:${contactModalAnimal.mobileNumber || contactModalAnimal.seller?.mobile || '9876543210'}`}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl text-center transition-all flex items-center justify-center gap-2 shadow"
                >
                  <Phone className="w-4 h-4" />
                  <span>Direct Call ({contactModalAnimal.mobileNumber || contactModalAnimal.seller?.mobile || 'Call Seller'})</span>
                </a>

                <a
                  href={`https://wa.me/91${(contactModalAnimal.whatsappNumber || contactModalAnimal.mobileNumber || '9876543210').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Namaste! I am interested in your ${contactModalAnimal.breed} ${contactModalAnimal.category} listed on PashuBazaar for ₹${contactModalAnimal.price}. Is it still available?`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm rounded-xl text-center transition-all flex items-center justify-center gap-2 shadow"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="pt-2 text-center text-xs text-gray-400">
                Direct buyer-to-farmer communication • 0% Middleman Commission
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default FavoritesPage;
