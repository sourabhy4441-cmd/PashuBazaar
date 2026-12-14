import SEO from '../components/SEO';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories } from '../services/api';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';
import {
  ArrowRight,
  Search,
  Sparkles,
  ShieldCheck,
  Tag,
  Layers,
  CheckCircle2,
  TrendingUp,
  PlusCircle,
  HelpCircle
} from 'lucide-react';

const CATEGORY_DEFINITIONS = [
  {
    id: 'cow',
    name: 'Cow',
    hindi: 'गाय',
    icon: '🐄',
    image: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Gir, Sahiwal, Rathi, Tharparkar, Red Sindhi, Kankrej',
    description: 'High-yield indigenous A2 dairy cattle and high-butterfat cows known for heat tolerance, disease resistance, and rich milk production in Indian farm climates.',
    tag: 'Dairy & A2 Milk',
    purpose: 'Daily milk yield, breeding, organic farming'
  },
  {
    id: 'buffalo',
    name: 'Buffalo',
    hindi: 'भैंस',
    icon: '🐃',
    image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Murrah, Jaffarabadi, Nili-Ravi, Mehsana, Surti, Bhadawari',
    description: 'Heavyweight champion dairy buffaloes prized for commercial fat-rich milk (7-8% fat), long lactation cycles, and exceptional market profitability.',
    tag: 'Commercial Dairy',
    purpose: 'Commercial dairy milk, high-fat cream, ghee production'
  },
  {
    id: 'goat',
    name: 'Goat',
    hindi: 'बकरी',
    icon: '🐐',
    image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Jamnapari, Sirohi, Beetal, Barbari, Black Bengal, Sojat',
    description: 'High-fertility dairy and meat goats with strong maternal instincts, rapid growth rates, and minimal forage requirements across all agro-climatic zones.',
    tag: 'Dairy & Breeding',
    purpose: 'Daily goat milk, commercial breeding studs, meat farming'
  },
  {
    id: 'sheep',
    name: 'Sheep',
    hindi: 'भेड़',
    icon: '🐑',
    image: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Nellore, Marwari, Deccani, Mandya, Rambouillet cross',
    description: 'Hardy flock sheep breeds exhibiting superior mutton conformation, fine wool coat yields, and high tolerance to grazing in semi-arid rangelands.',
    tag: 'Mutton & Wool',
    purpose: 'Commercial mutton, fleece/wool, flock grazing'
  },
  {
    id: 'bull',
    name: 'Bull',
    hindi: 'सांड',
    icon: '🐂',
    image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Kankrej Studs, Pure Gir Bulls, Murrah Bulls, Ongole, Hariana',
    description: 'Certified pedigree breeding studs with recorded dam production lineages, strong musculoskeletal frames, and superior genetic transmission.',
    tag: 'Breeding Studs',
    purpose: 'Artificial insemination, natural herd service, pedigree preservation'
  },
  {
    id: 'ox',
    name: 'Ox',
    hindi: 'बैल',
    icon: '🚜',
    image: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Nagori, Hallikar, Khillari, Amritmahal, Malvi Plowing Pairs',
    description: 'Trained and obedient draught bullocks and working pairs renowned for agricultural plowing, farm hauling, speed, stamina, and low maintenance.',
    tag: 'Draught & Farming',
    purpose: 'Agricultural plowing, farm cart hauling, draught power'
  },
  {
    id: 'other',
    name: 'Other',
    hindi: 'अन्य',
    icon: '✨',
    image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80',
    popularBreeds: 'Camels, Equines, Regional Indigenous Livestock',
    description: 'Specialty farm animals, regional indigenous working livestock, and unique heritage breeds traded directly between pastoral communities.',
    tag: 'Specialty Livestock',
    purpose: 'Pastoral utility, heritage livestock, specialty trade'
  }
];

function CategoriesPage() {
  const navigate = useNavigate();
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    getCategories()
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          const map = {};
          data.forEach((item) => {
            if (item.name) {
              map[item.name.toLowerCase()] = item.count;
            }
          });
          setCategoryCounts(map);
        }
      })
      .catch((err) => {
        console.error('Failed to load category counts on CategoriesPage:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totalListings = Object.values(categoryCounts).reduce((acc, count) => acc + count, 0);

  // Filter category cards based on search query
  const filteredCategories = CATEGORY_DEFINITIONS.filter((cat) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.hindi.includes(q) ||
      cat.popularBreeds.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q) ||
      cat.tag.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* 1. HERO HEADER */}
        <div className="bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900 rounded-3xl text-white p-8 sm:p-12 shadow-xl border border-forest-700/50 relative overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-gold-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>PashuBazaar Livestock Category Directory</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black font-serif tracking-tight leading-tight">
              Explore Livestock by <span className="text-gold-400">Category</span>
            </h1>

            <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed">
              Find verified dairy cattle, heavy Murrah buffaloes, pedigree breeding bucks, sheep, and working oxen across India. Browse by animal category to view live prices, milk capacity, lactation history, and direct farmer contact details.
            </p>

            {/* Quick Stats Pills */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {loading ? 'Loading...' : `${totalListings} Active Listings Across India`}
                </span>
              </div>
              <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-gold-400" />
                <span>7 Core Animal Categories</span>
              </div>
              <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Direct Farmer Connect</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. SEARCH & CONTROLS BAR */}
        <div className="bg-white rounded-2xl border border-[#e5ece7] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by category, breed (e.g. Gir, Murrah, Sirohi)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/buy-animals"
              className="px-4 py-2.5 bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs sm:text-sm font-bold rounded-xl border border-forest-200 transition-colors inline-flex items-center gap-1.5"
            >
              <span>View All Listings ({totalListings})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/sell-animal"
              className="px-4 py-2.5 bg-forest-700 hover:bg-forest-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List an Animal</span>
            </Link>
          </div>
        </div>

        {/* 3. CATEGORY CARDS GRID */}
        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-forest-50 text-forest-700 mx-auto flex items-center justify-center text-2xl font-bold">
              🔍
            </div>
            <h3 className="text-xl font-bold text-gray-900">No categories match "{searchQuery}"</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Try searching by animal type (Cow, Buffalo, Goat, Sheep) or popular Indian breeds like Gir, Sahiwal, or Murrah.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-5 py-2.5 bg-forest-700 text-white rounded-xl text-sm font-bold hover:bg-forest-800 transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredCategories.map((cat) => {
              const count = categoryCounts[cat.name.toLowerCase()] ?? 0;
              const hasListings = count > 0;

              return (
                <div
                  key={cat.id}
                  className="card-item bg-white rounded-3xl border border-[#e5ece7] shadow-sm hover:shadow-xl hover:border-forest-300 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Top Image & Visual Header */}
                  <div>
                    <div className="relative h-56 bg-gray-100 overflow-hidden">
                      <img
                        src={resolveImageUrl(cat.image, cat.name)}
                        alt={cat.name}
                        onError={(e) => handleImageError(e, cat.name)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />

                      {/* Dark gradient overlay for contrast */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-forest-900 backdrop-blur-md shadow-sm">
                          <span>{cat.icon}</span>
                          <span>{cat.tag}</span>
                        </span>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black tracking-wide backdrop-blur-md shadow-sm ${
                            hasListings
                              ? 'bg-emerald-500 text-white'
                              : 'bg-black/60 text-gray-200 border border-white/20'
                          }`}
                        >
                          {loading ? '...' : hasListings ? `${count} Available` : '0 Listings'}
                        </span>
                      </div>

                      {/* Bottom Title on Image */}
                      <div className="absolute bottom-3 left-4 right-4 text-white">
                        <div className="flex items-baseline gap-2">
                          <h2 className="text-2xl font-black font-serif tracking-tight drop-shadow-sm">
                            {cat.name}
                          </h2>
                          <span className="text-lg font-bold text-gold-400 drop-shadow-sm">
                            ({cat.hindi})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 space-y-4">
                      {/* Description */}
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        {cat.description}
                      </p>

                      {/* Key Breeds */}
                      <div className="pt-2 border-t border-gray-100 space-y-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
                          Popular Breeds:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.popularBreeds.split(',').map((breed) => (
                            <span
                              key={breed.trim()}
                              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-gray-100 text-gray-700 border border-gray-200/60"
                            >
                              {breed.trim()}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Primary Utility Purpose */}
                      <div className="text-[11px] text-forest-700 bg-forest-50/70 px-3 py-1.5 rounded-xl border border-forest-100 flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>Purpose: {cat.purpose}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="p-6 pt-0">
                    <Link
                      to={`/buy-animals?category=${encodeURIComponent(cat.name)}`}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm ${
                        hasListings
                          ? 'bg-forest-700 hover:bg-forest-800 text-white shadow-forest-900/10 hover:shadow-md'
                          : 'bg-gray-100 hover:bg-forest-50 text-gray-700 hover:text-forest-800 border border-gray-200'
                      }`}
                    >
                      <span>Explore {cat.name} Listings</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4. FOOTER BANNER: SELL LIVESTOCK IN ANY CATEGORY */}
        <div className="bg-gradient-to-r from-amber-500 via-gold-500 to-amber-600 rounded-3xl p-8 sm:p-10 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-950/70 bg-white/30 px-3 py-1 rounded-full inline-block">
              For Farmers &amp; Breeders
            </span>
            <h3 className="text-2xl sm:text-3xl font-black font-serif text-forest-950">
              Have Livestock to Sell in Any Category?
            </h3>
            <p className="text-forest-950/80 text-sm max-w-xl">
              List your cows, buffaloes, goats, sheep, bulls, or oxen for 100% free on PashuBazaar. Connect directly with verified buyers across India without any middleman cut.
            </p>
          </div>

          <Link
            to="/sell-animal"
            className="px-6 py-3.5 bg-forest-900 hover:bg-black text-white text-sm font-bold rounded-xl shadow-xl transition-transform hover:scale-105 flex-shrink-0 inline-flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4 text-gold-400" />
            <span>List Livestock for Free</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CategoriesPage;
