import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { useFavorites } from '../context/FavoritesContext';
import {
  Scale,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Heart,
  Phone,
  MessageCircle,
  Sparkles,
  Info,
  ShieldCheck,
  Award,
  Layers,
  MapPin,
  Check
} from 'lucide-react';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';

function ComparePage() {
  const { compareList, removeFromCompare, clearCompare, compareError, clearError } = useCompare();
  const { toggleFavorite, isFavorite } = useFavorites();

  const [highlightDiffs, setHighlightDiffs] = useState(false);
  const [contactModalAnimal, setContactModalAnimal] = useState(null);

  // Compute best values for highlighting
  const bestMetrics = useMemo(() => {
    if (!compareList.length) return {};

    let lowestPrice = Infinity;
    let highestMilk = -1;
    let lowestAge = Infinity;

    compareList.forEach((a) => {
      const p = Number(a.price) || Infinity;
      if (p < lowestPrice && p > 0) lowestPrice = p;

      const m = Number(a.dailyMilkProduction) || 0;
      if (m > highestMilk && a.milkProducing) highestMilk = m;

      const age = Number(a.age) || Infinity;
      if (age < lowestAge && age > 0) lowestAge = age;
    });

    return {
      lowestPrice: lowestPrice !== Infinity ? lowestPrice : null,
      highestMilk: highestMilk > 0 ? highestMilk : null,
      lowestAge: lowestAge !== Infinity ? lowestAge : null
    };
  }, [compareList]);

  // Check if row has differences
  const hasDifference = (getValue) => {
    if (compareList.length <= 1) return false;
    const first = getValue(compareList[0]);
    return compareList.some((a) => getValue(a) !== first);
  };

  if (!compareList.length) {
    return (
      <div className="bg-[#fdfbf7] min-h-[85vh] py-16 px-4">
        <div className="max-w-xl mx-auto text-center bg-white rounded-3xl p-8 sm:p-12 border border-[#e5ece7] shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-forest-50 text-forest-700 flex items-center justify-center mx-auto shadow-inner">
            <Scale className="w-8 h-8 text-gold-500" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full border border-forest-200">
              Livestock Comparison Tool
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 mt-2">
              No Animals Selected for Comparison
            </h2>
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              Compare up to 4 cows, buffaloes or goats side-by-side on milk production, pregnancy status, breed pedigree, health records, and asking price.
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-left space-y-2">
            <span className="text-xs font-bold text-gray-700 block uppercase">How to Compare Livestock:</span>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="w-5 h-5 rounded-full bg-gold-100 text-gold-800 font-bold flex items-center justify-center text-[10px]">1</span>
              <span>Browse cattle and goats on the marketplace.</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="w-5 h-5 rounded-full bg-gold-100 text-gold-800 font-bold flex items-center justify-center text-[10px]">2</span>
              <span>Click the scale icon (<Scale className="w-3.5 h-3.5 inline text-gold-600" />) on any card.</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="w-5 h-5 rounded-full bg-gold-100 text-gold-800 font-bold flex items-center justify-center text-[10px]">3</span>
              <span>Return here to inspect side-by-side differences!</span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              to="/buy-animals"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-2xl text-sm transition-all shadow-md shadow-forest-900/10"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="w-4 h-4" />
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
              to="/buy-animals"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-forest-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Marketplace</span>
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight">
                Side-by-Side Comparison
              </h1>
              <span className="px-3 py-1 bg-forest-50 text-forest-700 border border-forest-200 rounded-full text-xs font-black">
                {compareList.length} / 4 Selected
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Inspect milk yields, veterinary health records, and direct farm prices
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Toggle differences */}
            <button
              onClick={() => setHighlightDiffs(!highlightDiffs)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                highlightDiffs
                  ? 'bg-gold-50 border-gold-300 text-gold-900 font-extrabold shadow-xs'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              <span>{highlightDiffs ? 'Showing Highlighted Diffs' : 'Highlight Differences'}</span>
            </button>

            {/* Clear All */}
            <button
              onClick={clearCompare}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 text-xs font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>

            {compareList.length < 4 && (
              <Link
                to="/buy-animals"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold transition-all shadow-xs"
              >
                <span>+ Add More</span>
              </Link>
            )}
          </div>
        </div>

        {/* Warning Toast if limit exceeded */}
        {compareError && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 animate-in fade-in">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>{compareError}</span>
            </div>
            <button
              onClick={clearError}
              className="text-xs font-black text-amber-700 hover:text-amber-900 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Single Animal Guidance */}
        {compareList.length === 1 && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 text-xs sm:text-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>
                You currently have <strong>1 animal</strong> selected. Add 1 to 3 more animals to evaluate specifications side-by-side!
              </span>
            </div>
            <Link
              to="/buy-animals"
              className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex-shrink-0"
            >
              Add Second Animal &rarr;
            </Link>
          </div>
        )}

        {/* COMPARISON MATRIX TABLE */}
        <div className="bg-white rounded-3xl border border-[#e5ece7] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  <th className="p-4 w-48 min-w-[160px] text-xs font-bold uppercase text-gray-500 tracking-wider sticky left-0 bg-gray-50/95 backdrop-blur-xs z-10 border-r border-gray-100">
                    Livestock Item
                  </th>
                  {compareList.map((animal) => {
                    const isFav = isFavorite(animal._id);
                    return (
                      <th key={animal._id} className="p-5 min-w-[260px] align-top border-r border-gray-100 last:border-r-0">
                        <div className="space-y-3">
                          {/* Photo Card */}
                          <div className="relative h-44 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 group">
                            <img
                              src={resolveImageUrl(animal.images?.[0], animal.category)}
                              alt={animal.title || animal.name}
                              onError={(e) => handleImageError(e, animal.category)}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />

                            {/* Remove Icon */}
                            <button
                              onClick={() => removeFromCompare(animal._id)}
                              className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-red-600 hover:bg-red-600 hover:text-white transition-all shadow cursor-pointer"
                              title="Remove from comparison"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Favorite Icon */}
                            <button
                              onClick={() => toggleFavorite(animal._id)}
                              className={`absolute top-2 left-2 p-1.5 rounded-full backdrop-blur-xs shadow transition-all cursor-pointer ${
                                isFav
                                  ? 'bg-red-500 text-white'
                                  : 'bg-white/90 text-gray-600 hover:bg-red-500 hover:text-white'
                              }`}
                              title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                            >
                              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                            </button>

                            {/* Category Pill */}
                            <span className="absolute bottom-2 left-2 bg-forest-900/90 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                              {animal.category}
                            </span>
                          </div>

                          {/* Title & Price */}
                          <div>
                            <span className="text-xs text-forest-700 font-bold block">{animal.breed}</span>
                            <h3 className="font-bold text-gray-900 text-base font-serif truncate mt-0.5">
                              {animal.title || animal.name}
                            </h3>

                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xl font-black text-forest-900">
                                ₹{animal.price?.toLocaleString('en-IN')}
                              </span>
                              {bestMetrics.lowestPrice === animal.price && compareList.length > 1 && (
                                <span className="px-2 py-0.5 bg-gold-100 text-gold-900 border border-gold-300 rounded-md text-[10px] font-black flex items-center gap-1">
                                  <Award className="w-3 h-3 text-gold-600" />
                                  <span>Best Value</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <Link
                              to={`/animal/${animal._id}`}
                              className="py-2 px-3 bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs rounded-xl text-center transition-all shadow-xs"
                            >
                              Details
                            </Link>
                            <button
                              onClick={() => setContactModalAnimal(animal)}
                              className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-all text-center flex items-center justify-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>Contact</span>
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-gray-700">
                {/* 1. Category & Breed */}
                <tr className={highlightDiffs && hasDifference((a) => a.category) ? 'bg-amber-50/40' : ''}>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Category
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 font-semibold text-gray-900 border-r border-gray-100 last:border-r-0">
                      {a.category}
                    </td>
                  ))}
                </tr>

                <tr className={highlightDiffs && hasDifference((a) => a.breed) ? 'bg-amber-50/40' : ''}>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Breed
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 font-bold text-forest-700 border-r border-gray-100 last:border-r-0">
                      {a.breed || 'Standard'}
                    </td>
                  ))}
                </tr>

                {/* 2. Gender & Age */}
                <tr className={highlightDiffs && hasDifference((a) => a.gender) ? 'bg-amber-50/40' : ''}>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Gender
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                      {a.gender}
                    </td>
                  ))}
                </tr>

                <tr className={highlightDiffs && hasDifference((a) => a.age) ? 'bg-amber-50/40' : ''}>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Age
                  </td>
                  {compareList.map((a) => {
                    const isYoungest = bestMetrics.lowestAge === a.age && compareList.length > 1;
                    return (
                      <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                        <span className="font-bold">{a.age ? `${a.age} Years` : '—'}</span>
                        {isYoungest && (
                          <span className="ml-2 text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Youngest
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* 3. Dairy Specifications */}
                <tr className={highlightDiffs && hasDifference((a) => a.dailyMilkProduction) ? 'bg-amber-50/40' : ''}>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Daily Milk Yield
                  </td>
                  {compareList.map((a) => {
                    const isTopYield = bestMetrics.highestMilk === a.dailyMilkProduction && compareList.length > 1;
                    return (
                      <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                        {a.milkProducing ? (
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black text-forest-800">
                              {a.dailyMilkProduction || 0} L/day
                            </span>
                            {isTopYield && (
                              <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                                <Sparkles className="w-3 h-3 text-emerald-600" />
                                <span>Top Yield</span>
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">Not Applicable (Draft/Working)</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Morning / Evening Split
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0 text-xs">
                      {a.morningMilk || a.eveningMilk ? (
                        <span>
                          <strong>{a.morningMilk || 0}L</strong> morning • <strong>{a.eveningMilk || 0}L</strong> evening
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Lactation Cycle
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                      {a.lactationNumber ? `${a.lactationNumber}nd Lactation` : '—'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Pregnancy Status
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                      {a.pregnant ? (
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg text-xs inline-block">
                          Pregnant ({a.pregnancyMonths || 0} Months)
                        </span>
                      ) : (
                        <span className="text-gray-500 text-xs">Not Pregnant</span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Calf at Foot
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0 text-xs">
                      {a.calfAtFoot || 'None'}
                    </td>
                  ))}
                </tr>

                {/* 4. Physical Attributes */}
                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Body Weight / Height
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0 text-xs">
                      {a.weight ? `${a.weight} kg` : 'Standard'} {a.height ? `• ${a.height} cm` : ''}
                    </td>
                  ))}
                </tr>

                {/* 5. Health & Biosecurity */}
                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Health Status
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-bold rounded-lg text-xs">
                        {a.healthStatus || 'Healthy'}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Vaccination Record
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0 text-xs text-gray-600">
                      {a.vaccinationStatus || 'Verified'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Dewormed
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                      {a.dewormed ? (
                        <span className="text-emerald-700 font-bold text-xs flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Yes (3 Mo.)</span>
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">Not recorded</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* 6. Farm Location */}
                <tr className={highlightDiffs && hasDifference((a) => a.location?.state) ? 'bg-amber-50/40' : ''}>
                  <td className="p-4 font-bold text-gray-500 bg-gray-50/60 sticky left-0 z-1 border-r border-gray-100">
                    Farm Location
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0 text-xs font-semibold text-gray-800">
                      <div className="flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-forest-600 flex-shrink-0 mt-0.5" />
                        <span>
                          {[a.location?.villageCity, a.location?.district, a.location?.state].filter(Boolean).join(', ') ||
                            a.location?.state ||
                            'India'}
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* 7. Action Row */}
                <tr className="bg-gray-50/60">
                  <td className="p-4 font-bold text-gray-500 sticky left-0 z-1 border-r border-gray-100 bg-gray-50">
                    Actions
                  </td>
                  {compareList.map((a) => (
                    <td key={a._id} className="p-4 border-r border-gray-100 last:border-r-0">
                      <div className="space-y-2">
                        <Link
                          to={`/animal/${a._id}`}
                          className="w-full py-2 bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs rounded-xl text-center block transition-all shadow-xs"
                        >
                          View Animal Page &rarr;
                        </Link>
                        <button
                          onClick={() => setContactModalAnimal(a)}
                          className="w-full py-2 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Contact Breeder</span>
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Direct Contact Modal */}
        {contactModalAnimal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-gray-200 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-forest-800 font-bold">
                  <Phone className="w-5 h-5 text-emerald-600" />
                  <span>Contact Livestock Breeder</span>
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
                  Breeder: {contactModalAnimal.ownerName || contactModalAnimal.seller?.fullName || 'Verified Breeder'}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={`tel:${contactModalAnimal.mobileNumber || contactModalAnimal.seller?.mobile || '9876543210'}`}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl text-center transition-all flex items-center justify-center gap-2 shadow"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Breeder ({contactModalAnimal.mobileNumber || contactModalAnimal.seller?.mobile || 'Direct Phone'})</span>
                </a>

                <a
                  href={`https://wa.me/91${(contactModalAnimal.whatsappNumber || contactModalAnimal.mobileNumber || '9876543210').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Namaste! I am comparing livestock on PashuBazaar and am interested in your ${contactModalAnimal.breed} ${contactModalAnimal.category} (₹${contactModalAnimal.price}). Is it available?`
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

export default ComparePage;
