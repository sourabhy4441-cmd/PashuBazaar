import SEO from '../components/SEO';
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getAnimalById, getAnimals, sendInquiry, reportListing } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useCompare } from '../context/CompareContext';
import { resolveImageUrl, handleImageError, getFallbackImageUrl } from '../utils/imageUrl';
import {
  Heart,
  Scale,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Share2,
  ArrowLeft,
  Send,
  X,
  Sparkles,
  Info,
  Maximize2,
  Tag,
  TrendingUp,
  User,
  Check,
  ArrowRight,
  Eye,
  Activity
} from 'lucide-react';

function AnimalDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCompare, isInCompare, removeFromCompare } = useCompare();

  const [animal, setAnimal] = useState(null);
  const [relatedAnimals, setRelatedAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Inquiry modal state
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryContent, setInquiryContent] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryPrice, setInquiryPrice] = useState('');
  const [inquirySending, setInquirySending] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);

  // Report modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Unrealistic Price / Fraud');
  const [reportDescription, setReportDescription] = useState('');
  const [reportSending, setReportSending] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  useEffect(() => {
    const loadAnimalData = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getAnimalById(id);
        setAnimal(data);
        if (data.price) setInquiryPrice(data.price);
        setActiveImageIdx(0);

        // Fetch related animals in the same category
        if (data.category) {
          try {
            const relRes = await getAnimals({ category: data.category, limit: 4 });
            const filtered = (relRes.data || []).filter(a => a._id !== data._id).slice(0, 3);
            setRelatedAnimals(filtered);
          } catch (relErr) {
            console.error('Failed to load related animals:', relErr);
          }
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load animal details. It may have been removed or marked as sold.');
      } finally {
        setLoading(false);
      }
    };

    if (id) loadAnimalData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (user?.mobile) {
      setInquiryPhone(user.mobile);
    }
  }, [user]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: animal.title || animal.name,
        text: `Check out this ${animal.breed} ${animal.category} on PashuBazaar for ₹${animal.price?.toLocaleString('en-IN')}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setInquirySending(true);
      await sendInquiry({
        animal: animal._id,
        content: inquiryContent,
        phone: inquiryPhone,
        offerPrice: inquiryPrice
      });
      setInquirySuccess(true);
      setTimeout(() => {
        setInquirySuccess(false);
        setInquiryModalOpen(false);
        setInquiryContent('');
      }, 2000);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to send inquiry.');
    } finally {
      setInquirySending(false);
    }
  };

  const handleSendReport = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setReportSending(true);
      await reportListing({
        animal: animal._id,
        reason: reportReason,
        description: reportDescription
      });
      setReportSuccess(true);
      setTimeout(() => {
        setReportSuccess(false);
        setReportModalOpen(false);
        setReportDescription('');
      }, 2000);
    } catch (err) {
      alert(err.message || 'Failed to submit report.');
    } finally {
      setReportSending(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-14 h-14 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h3 className="text-xl font-bold font-serif text-forest-900">Loading Animal Details...</h3>
        <p className="text-gray-500 text-sm mt-1">Connecting to live livestock database</p>
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto text-3xl font-black shadow-inner border border-red-100">
          !
        </div>
        <h2 className="text-3xl font-black font-serif text-gray-900">{error || 'Listing Not Found'}</h2>
        <p className="text-gray-500 text-sm">
          The animal listing you requested may have been sold, archived, or removed by the seller.
        </p>
        <Link
          to="/buy-animals"
          className="inline-flex items-center gap-2 px-6 py-3 bg-forest-700 hover:bg-forest-800 text-white font-bold rounded-2xl transition-all shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Explore Other Livestock</span>
        </Link>
      </div>
    );
  }

  const rawImages = animal.images && animal.images.length > 0
    ? animal.images
    : [getFallbackImageUrl(animal.category)];
  const images = rawImages.map((img) => resolveImageUrl(img, animal.category));

  const seller = animal.seller || {};
  const isOwner = user && String(user._id) === String(seller._id);

  const animalSchema = animal ? {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": animal.name || animal.title || `${animal.category} ${animal.breed}`,
    "description": animal.description || `${animal.breed} ${animal.category} for sale on PashuBazaar. Price: ₹${animal.price}`,
    "category": animal.category,
    "offers": {
      "@type": "Offer",
      "price": animal.price,
      "priceCurrency": "INR",
      "availability": animal.status === 'sold' ? "https://schema.org/SoldOut" : "https://schema.org/InStock"
    }
  } : null;

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#1a2e22]">
      {animal && (
        <SEO
          title={`${animal.name || animal.title || 'Animal'} (${animal.category} - ${animal.breed})`}
          description={`Buy ${animal.name || animal.breed} ${animal.category} in ${animal.location?.district || ''}, ${animal.location?.state || ''}. Price: ₹${animal.price?.toLocaleString('en-IN')}. Daily milk: ${animal.dailyMilkProduction || 0}L.`}
          schema={animalSchema}
        />
      )}
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* 1. TOP BREADCRUMBS & ACTIONS HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e5ece7] gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link to="/" className="hover:text-forest-700 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/buy-animals" className="hover:text-forest-700 transition-colors">Buy Animals</Link>
            <span>/</span>
            <Link to={`/buy-animals?category=${animal.category}`} className="hover:text-forest-700 transition-colors">
              {animal.category}
            </Link>
            <span>/</span>
            <span className="text-forest-800 font-bold truncate max-w-[200px] sm:max-w-xs">
              {animal.breed}
            </span>
          </div>

          {/* Quick Action Pill Bar */}
          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {/* Share Button */}
            <button
              onClick={handleShare}
              className="p-2.5 rounded-2xl border border-gray-200 bg-white hover:bg-forest-50 text-gray-700 hover:text-forest-800 transition-all shadow-sm flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title="Share listing link"
            >
              <Share2 className="w-4 h-4 text-forest-700" />
              <span className="hidden sm:inline">{copiedLink ? 'Link Copied!' : 'Share'}</span>
            </button>

            {/* Compare Button */}
            <button
              onClick={() => {
                if (isInCompare(animal._id)) {
                  removeFromCompare(animal._id);
                } else {
                  addToCompare(animal);
                }
              }}
              className={`p-2.5 rounded-2xl border transition-all shadow-sm flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                isInCompare(animal._id)
                  ? 'bg-gold-500 text-white border-gold-500 shadow-gold-500/20'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gold-50 hover:text-gold-700'
              }`}
              title={isInCompare(animal._id) ? 'In compare tool' : 'Compare with other animals'}
            >
              <Scale className="w-4 h-4" />
              <span className="hidden sm:inline">{isInCompare(animal._id) ? 'Comparing' : 'Compare'}</span>
            </button>

            {/* Favorite Button */}
            <button
              onClick={() => toggleFavorite(animal._id)}
              className={`p-2.5 rounded-2xl border transition-all shadow-sm flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                isFavorite(animal._id)
                  ? 'bg-red-500 text-white border-red-500 shadow-red-500/20'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-500'
              }`}
              title={isFavorite(animal._id) ? 'Saved in favorites' : 'Save animal'}
            >
              <Heart className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">{isFavorite(animal._id) ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* 2. MAIN PRODUCT SECTION: GALLERY (LEFT) + DETAILS & ACTIONS (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* LEFT: GALLERY & ABOUT (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Main Featured Image Container */}
            <div className="bg-white rounded-3xl overflow-hidden border border-[#e5ece7] shadow-md relative h-96 sm:h-[480px] group">
              <img
                src={images[activeImageIdx]}
                alt={animal.title || animal.name}
                onError={(e) => handleImageError(e, animal.category)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

              {/* Top Badges */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="bg-forest-900/90 backdrop-blur-md text-white font-black text-xs px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  {animal.category}
                </span>
                <span className="bg-white/90 backdrop-blur-md text-forest-800 font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-sm border border-forest-100">
                  {animal.breed}
                </span>
              </div>

              {animal.status === 'sold' && (
                <span className="absolute top-4 right-4 bg-red-600 text-white font-black text-xs px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                  Sold Out
                </span>
              )}

              {/* Bottom Gallery Controls & Zoom Trigger */}
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <button
                  onClick={() => setLightboxOpen(true)}
                  className="p-2.5 rounded-2xl bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all shadow-md cursor-pointer"
                  title="Expand Fullscreen"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Photo Count Pill */}
              <div className="absolute bottom-4 left-4">
                <span className="bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-xl">
                  Photo {activeImageIdx + 1} of {images.length}
                </span>
              </div>
            </div>

            {/* Thumbnail Navigation Row */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative w-24 h-20 rounded-2xl overflow-hidden border-2 flex-shrink-0 transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-forest-600 ring-4 ring-forest-500/25 scale-105'
                        : 'border-gray-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      onError={(e) => handleImageError(e, animal.category)}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Description Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-4">
              <div className="inline-flex items-center gap-2 text-xs uppercase font-extrabold tracking-widest text-forest-700 bg-forest-50 px-3 py-1 rounded-full border border-forest-100">
                <Info className="w-3.5 h-3.5 text-gold-600" />
                <span>Livestock Overview</span>
              </div>
              
              <h2 className="text-2xl font-black font-serif text-forest-900">
                About this {animal.breed}
              </h2>

              <p className="text-gray-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {animal.description ||
                  `Well-reared and healthy ${animal.breed} ${animal.category}. Maintained under clean farm conditions with regular veterinary care and proper feed management. Genuine buyers are welcome for on-farm physical milking and health verification.`}
              </p>
            </div>

          </div>

          {/* RIGHT: PRICING, SPECS & SELLER CONTACT (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5ece7] shadow-sm space-y-6 sticky top-24">
              
              {/* Title & Location Header */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  <span className="text-forest-700 font-extrabold">{animal.category} Listing</span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-gold-600" />
                    <span>{animal.views || 0} Views</span>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 leading-tight">
                  {animal.title || animal.name}
                </h1>

                <div className="flex items-center gap-1.5 mt-2.5 text-xs text-gray-600 font-medium">
                  <MapPin className="w-4 h-4 text-forest-600 flex-shrink-0" />
                  <span>
                    {animal.location?.villageCity ? `${animal.location.villageCity}, ` : ''}
                    {animal.location?.district ? `${animal.location.district}, ` : ''}
                    <strong className="text-forest-900 font-bold">{animal.location?.state || 'India'}</strong>
                  </span>
                </div>
              </div>

              {/* Price Banner */}
              <div className="p-5 bg-gradient-to-r from-forest-50 to-emerald-50/60 rounded-3xl border border-forest-100 flex items-baseline justify-between shadow-inner">
                <div>
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block">Listing Price</span>
                  <span className="text-3xl sm:text-4xl font-black text-forest-900">
                    ₹{animal.price?.toLocaleString('en-IN')}
                  </span>
                </div>
                
                {animal.negotiable ? (
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Negotiable
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-600">
                    Fixed Price
                  </span>
                )}
              </div>

              {/* Core Spec Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-forest-50/40 p-4 rounded-2xl border border-forest-100/60">
                <div className="p-2">
                  <span className="text-gray-400 font-bold uppercase block text-[10px]">Breed</span>
                  <span className="font-extrabold text-forest-800 text-sm">{animal.breed}</span>
                </div>

                <div className="p-2">
                  <span className="text-gray-400 font-bold uppercase block text-[10px]">Age</span>
                  <span className="font-bold text-gray-800 text-sm">{animal.age} Years</span>
                </div>

                <div className="p-2">
                  <span className="text-gray-400 font-bold uppercase block text-[10px]">Gender</span>
                  <span className="font-bold text-gray-800 text-sm">{animal.gender}</span>
                </div>

                <div className="p-2">
                  <span className="text-gray-400 font-bold uppercase block text-[10px]">Health</span>
                  <span className="font-extrabold text-emerald-700 text-sm">{animal.healthStatus || 'Healthy'}</span>
                </div>

                {animal.milkProducing ? (
                  <>
                    <div className="p-2 col-span-1">
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Daily Milk Yield</span>
                      <span className="font-black text-forest-800 text-sm">
                        {animal.dailyMilkProduction || 0} L / Day
                      </span>
                    </div>

                    <div className="p-2 col-span-1">
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Lactation Cycle</span>
                      <span className="font-bold text-gray-800 text-sm">
                        {animal.lactationNumber ? `${animal.lactationNumber}nd Cycle` : '1st Cycle'}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-2 col-span-1">
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Weight</span>
                      <span className="font-bold text-gray-800 text-sm">{animal.weight ? `${animal.weight} kg` : 'Standard build'}</span>
                    </div>

                    <div className="p-2 col-span-1">
                      <span className="text-gray-400 font-bold uppercase block text-[10px]">Purpose</span>
                      <span className="font-bold text-gray-800 text-sm">{animal.purpose || 'Breeding / Field work'}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Prominent Buyer Contact & Offer Actions */}
              <div className="space-y-3 pt-2">
                {isOwner ? (
                  <Link
                    to="/seller/dashboard"
                    className="w-full py-4 px-6 bg-forest-800 hover:bg-forest-900 active:scale-[0.98] text-white font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base"
                  >
                    <Tag className="w-4 h-4 text-gold-400" />
                    <span>You Own This Listing • Manage in Seller Dashboard</span>
                  </Link>
                ) : (
                  <button
                    onClick={() => setInquiryModalOpen(true)}
                    disabled={animal.status === 'sold'}
                    className="w-full py-4 px-6 bg-forest-700 hover:bg-forest-800 active:scale-[0.98] text-white font-black rounded-2xl transition-all shadow-lg shadow-forest-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-sm sm:text-base"
                  >
                    <Send className="w-4 h-4 text-gold-400" />
                    <span>Send Offer / Inquire with Seller</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${animal.mobileNumber || seller.mobile || ''}`}
                    className="py-3.5 px-4 rounded-2xl border border-gray-300 hover:border-forest-600 bg-white hover:bg-forest-50 text-gray-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <Phone className="w-4 h-4 text-forest-700" />
                    <span>Call Farmer</span>
                  </a>

                  <a
                    href={`https://wa.me/91${animal.whatsappNumber || animal.mobileNumber || seller.mobile || ''}?text=${encodeURIComponent(
                      `Namaste, I am interested in your ${animal.breed} ${animal.category} listed on PashuBazaar (Price: ₹${animal.price}). Is it available for farm inspection?`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Seller Verification Card */}
              <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-forest-100 text-forest-800 font-black text-lg flex items-center justify-center shadow-inner border border-forest-200">
                    {(seller.fullName || animal.ownerName || 'F').charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-gray-900 text-sm">
                        {animal.ownerName || seller.fullName || 'Verified Farmer'}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-gold-500" title="Verified Livestock Breeder" />
                    </div>
                    <p className="text-xs text-gray-500 font-medium">
                      {seller.location || animal.location?.state || 'Direct Seller, India'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setReportModalOpen(true)}
                  className="text-xs text-gray-400 hover:text-red-600 flex items-center gap-1 transition-colors cursor-pointer"
                  title="Report listing issues"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Report</span>
                </button>
              </div>

              {/* Safe Inspection Notice */}
              <div className="bg-amber-50/70 border border-amber-200/70 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Safety Tip:</strong> Verify consecutive morning &amp; evening milking sessions on the farm before making payments. No advance payment required.
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* 3. COMPREHENSIVE LIVESTOCK SPECIFICATIONS & HEALTH RECORDS */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5ece7] shadow-sm space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-5">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-forest-700">Detailed Documentation</span>
              <h3 className="text-2xl font-black font-serif text-forest-900 tracking-tight mt-0.5">
                Livestock Health &amp; Productivity Specifications
              </h3>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Breeder Self-Certified</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            
            {/* Health & Immunity Card */}
            <div className="p-6 bg-forest-50/30 rounded-3xl border border-forest-100/60 space-y-4">
              <span className="text-xs font-bold text-forest-800 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold-600" />
                <span>Health &amp; Immunity</span>
              </span>
              <ul className="text-xs sm:text-sm space-y-3 text-gray-700">
                <li className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">General Health:</span>
                  <strong className="text-forest-900">{animal.healthStatus || 'Healthy'}</strong>
                </li>
                <li className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">Vaccination:</span>
                  <strong className="text-gray-900">{animal.vaccinationStatus || 'Standard Schedule'}</strong>
                </li>
                <li className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">Dewormed:</span>
                  <strong className="text-gray-900">{animal.dewormed ? 'Yes (Recent)' : 'Not Specified'}</strong>
                </li>
                <li className="flex justify-between pb-1">
                  <span className="text-gray-500">Medical Notes:</span>
                  <span className="text-gray-900 font-medium truncate max-w-[150px]">{animal.medicalHistory || 'Clean history'}</span>
                </li>
              </ul>
            </div>

            {/* Productivity Profile Card */}
            <div className="p-6 bg-forest-50/30 rounded-3xl border border-forest-100/60 space-y-4">
              <span className="text-xs font-bold text-forest-800 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-600" />
                <span>Productivity Profile</span>
              </span>
              <ul className="text-xs sm:text-sm space-y-3 text-gray-700">
                {animal.milkProducing ? (
                  <>
                    <li className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Daily Milk Capacity:</span>
                      <strong className="text-forest-800 font-black">{animal.dailyMilkProduction || 0} Liters/Day</strong>
                    </li>
                    <li className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Morning / Evening:</span>
                      <strong className="text-gray-900">{animal.morningMilk || 0}L / {animal.eveningMilk || 0}L</strong>
                    </li>
                    <li className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Pregnant Status:</span>
                      <strong className="text-gray-900">{animal.pregnant ? `Yes (${animal.pregnancyMonths || 0} mos)` : 'No'}</strong>
                    </li>
                    <li className="flex justify-between pb-1">
                      <span className="text-gray-500">Calf at Foot:</span>
                      <strong className="text-gray-900">{animal.calfAtFoot || 'None'}</strong>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Animal Weight:</span>
                      <strong className="text-forest-900">{animal.weight ? `${animal.weight} kg` : 'Standard'}</strong>
                    </li>
                    <li className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Height:</span>
                      <strong className="text-gray-900">{animal.height ? `${animal.height} cm` : 'Standard'}</strong>
                    </li>
                    <li className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Working Purpose:</span>
                      <strong className="text-gray-900">{animal.purpose || 'Breeding / Draft'}</strong>
                    </li>
                    <li className="flex justify-between pb-1">
                      <span className="text-gray-500">Temperament:</span>
                      <strong className="text-gray-900">Docile &amp; Trained</strong>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Farm Location Details Card */}
            <div className="p-6 bg-forest-50/30 rounded-3xl border border-forest-100/60 space-y-4">
              <span className="text-xs font-bold text-forest-800 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-600" />
                <span>Farm &amp; Inspection Location</span>
              </span>
              <ul className="text-xs sm:text-sm space-y-3 text-gray-700">
                <li className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">State:</span>
                  <strong className="text-forest-900">{animal.location?.state || 'Not specified'}</strong>
                </li>
                <li className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">District:</span>
                  <strong className="text-gray-900">{animal.location?.district || 'Not specified'}</strong>
                </li>
                <li className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">Village / City:</span>
                  <strong className="text-gray-900">{animal.location?.villageCity || 'Not specified'}</strong>
                </li>
                <li className="flex justify-between pb-1">
                  <span className="text-gray-500">Postal Pincode:</span>
                  <strong className="text-gray-900">{animal.location?.pincode || 'Available on Call'}</strong>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* 4. RELATED LIVESTOCK RECOMMENDATIONS */}
        {relatedAnimals.length > 0 && (
          <section className="pt-4 space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-forest-700">You May Also Like</span>
                <h3 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight mt-0.5">
                  Similar {animal.category} Listings
                </h3>
              </div>
              <Link
                to={`/buy-animals?category=${animal.category}`}
                className="text-xs font-bold text-forest-700 hover:text-gold-600 flex items-center gap-1 transition-colors"
              >
                <span>View All {animal.category}s</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedAnimals.map((rel) => (
                <div
                  key={rel._id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#e5ece7] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
                >
                  <div className="relative h-52 bg-gray-100 overflow-hidden">
                    <img
                      src={resolveImageUrl(rel.images?.[0], rel.category)}
                      alt={rel.title || rel.name}
                      onError={(e) => handleImageError(e, rel.category)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 bg-forest-900/90 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase">
                      {rel.category}
                    </span>
                    <div className="absolute bottom-3 left-3">
                      <span className="bg-white/95 px-3 py-1 rounded-xl text-forest-900 font-black text-base shadow-sm">
                        ₹{rel.price?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span className="font-extrabold text-forest-700">{rel.breed}</span>
                        <span>{rel.gender} • {rel.age} Yrs</span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-base line-clamp-1 group-hover:text-forest-700">
                        <Link to={`/animal/${rel._id}`}>{rel.title || rel.name}</Link>
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-gray-500 truncate max-w-[150px]">
                        {rel.location?.state || 'India'}
                      </span>
                      <Link
                        to={`/animal/${rel._id}`}
                        className="px-3 py-1.5 bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold rounded-xl transition-colors"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>

      {/* 5. FULLSCREEN LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl max-h-[85vh] w-full flex flex-col items-center">
            <img
              src={images[activeImageIdx]}
              alt={animal.title || animal.name}
              onError={(e) => handleImageError(e, animal.category)}
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {images.length > 1 && (
              <div className="mt-4 flex gap-2">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-3 h-3 rounded-full transition-all ${activeImageIdx === idx ? 'bg-gold-400 scale-125' : 'bg-white/40'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. INQUIRY / MAKE OFFER MODAL */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-xl text-gray-900">Send Offer to Seller</h3>
                <p className="text-xs text-gray-500 mt-0.5">Direct contact with {animal.ownerName || seller.fullName || 'the owner'}</p>
              </div>
              <button onClick={() => setInquiryModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            {inquirySuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h4 className="font-black text-xl text-gray-900">Offer Sent Successfully!</h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  The seller has received your phone number and message. You can also view this in your dashboard inquiries.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendInquiry} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1">Your Mobile Phone</label>
                  <input
                    type="tel"
                    required
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1">Proposed Offer Price (₹ Optional)</label>
                  <input
                    type="number"
                    value={inquiryPrice}
                    onChange={(e) => setInquiryPrice(e.target.value)}
                    placeholder={`Listing Price: ₹${animal.price}`}
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1">Message to Farmer</label>
                  <textarea
                    rows={4}
                    required
                    value={inquiryContent}
                    onChange={(e) => setInquiryContent(e.target.value)}
                    placeholder="Namaste, I want to inspect this animal at your farm this weekend. Please confirm the address and available milking inspection time."
                    className="w-full bg-forest-50/40 border border-gray-200 rounded-2xl px-4 py-2.5 text-sm"
                  ></textarea>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setInquiryModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-bold text-gray-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={inquirySending}
                    className="px-6 py-2.5 bg-forest-700 hover:bg-forest-800 text-white text-sm font-black rounded-xl cursor-pointer shadow-md"
                  >
                    {inquirySending ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 7. COMMUNITY MODERATION / REPORT MODAL */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-lg text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span>Report Suspicious Listing</span>
              </h3>
              <button onClick={() => setReportModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>

            {reportSuccess ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-gray-900">Report Submitted</h4>
                <p className="text-xs text-gray-500">Thank you. Our moderators review flagged listings within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSendReport} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Reason for Report</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-medium"
                  >
                    <option value="Unrealistic Price / Fraud">Unrealistic Price / Fraud</option>
                    <option value="False Health / Milk Claim">False Health or Milk Claim</option>
                    <option value="Stolen / Disputed Animal">Stolen or Disputed Animal</option>
                    <option value="Duplicate Listing">Duplicate Listing</option>
                    <option value="Seller Demanded Advance Money">Seller Demanded Advance Money</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-600 block mb-1">Additional Details</label>
                  <textarea
                    rows={3}
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Describe the issue to assist our livestock moderation team..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
                  ></textarea>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reportSending}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {reportSending ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default AnimalDetailsPage;
