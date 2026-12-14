import SEO from '../components/SEO';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { createAnimal, getAnimalById, updateAnimal } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Camera,
  MapPin,
  Tag,
  Check,
  Eye,
  Info,
  Calendar,
  Layers,
  ChevronRight,
  Heart,
  Scale
} from 'lucide-react';
import { resolveImageUrl, handleImageError } from '../utils/imageUrl';

const CATEGORIES = ['Cow', 'Buffalo', 'Goat', 'Sheep', 'Bull', 'Ox', 'Other'];

const STATES = [
  'Haryana',
  'Punjab',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'Maharashtra',
  'Andhra Pradesh',
  'Karnataka',
  'Bihar',
  'Tamil Nadu',
  'West Bengal'
];

const SAMPLE_IMAGE_OPTIONS = [
  { label: 'Gir Cow', category: 'Cow', url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80' },
  { label: 'Sahiwal Cow', category: 'Cow', url: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80' },
  { label: 'Murrah Buffalo', category: 'Buffalo', url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80' },
  { label: 'Goat', category: 'Goat', url: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80' },
  { label: 'Sheep', category: 'Sheep', url: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80' },
  { label: 'Bull / Ox', category: 'Bull', url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80' }
];

const STEPS = [
  { id: 1, label: 'Identity', icon: Sparkles, desc: 'Breed & Category' },
  { id: 2, label: 'Yield & Specs', icon: Layers, desc: 'Milk & Attributes' },
  { id: 3, label: 'Health', icon: ShieldCheck, desc: 'Vaccine & Records' },
  { id: 4, label: 'Pricing', icon: Tag, desc: 'Price & Farm Location' },
  { id: 5, label: 'Photos & Preview', icon: Camera, desc: 'Media & Verification' }
];

function SellAnimalPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { user, isSeller, isAdmin, loading: authLoading } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [stepErrors, setStepErrors] = useState({});

  const [formData, setFormData] = useState({
    title: '',
    name: '',
    category: 'Cow',
    breed: '',
    gender: 'Female',
    age: '',
    weight: '',
    height: '',
    color: '',
    identificationTag: '',
    // Dairy fields
    milkProducing: true,
    dailyMilkProduction: '',
    morningMilk: '',
    eveningMilk: '',
    lactationNumber: '1',
    pregnant: false,
    pregnancyMonths: '0',
    calfAtFoot: 'None',
    // Non-dairy fields
    purpose: '',
    // Health
    healthStatus: 'Healthy',
    vaccinationStatus: 'Fully Vaccinated',
    dewormed: true,
    medicalHistory: '',
    // Location & Pricing
    price: '',
    negotiable: true,
    state: 'Haryana',
    district: '',
    taluka: '',
    villageCity: '',
    pincode: '',
    // Description
    description: '',
    // Direct contact
    ownerName: user?.fullName || '',
    mobileNumber: user?.mobile || '',
    whatsappNumber: user?.mobile || ''
  });

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingAnimal, setFetchingAnimal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ownershipDenied, setOwnershipDenied] = useState(false);

  // Auto-protect route
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?redirect=/sell-animal');
    }
  }, [user, authLoading, navigate]);

  // Load existing if editing
  useEffect(() => {
    if (!editId || !user) return;

    setFetchingAnimal(true);
    getAnimalById(editId)
      .then((animal) => {
        // Enforce ownership
        const sellerId = typeof animal.seller === 'object' ? animal.seller?._id : animal.seller;
        if (sellerId && user._id && sellerId.toString() !== user._id.toString() && !isAdmin) {
          setOwnershipDenied(true);
          return;
        }

        setFormData({
          title: animal.title || animal.name || '',
          name: animal.name || animal.title || '',
          category: animal.category || 'Cow',
          breed: animal.breed || '',
          gender: animal.gender || 'Female',
          age: animal.age !== undefined ? String(animal.age) : '',
          price: animal.price !== undefined ? String(animal.price) : '',
          negotiable: !!animal.negotiable,
          weight: animal.weight ? String(animal.weight) : '',
          height: animal.height ? String(animal.height) : '',
          color: animal.color || '',
          identificationTag: animal.identificationTag || '',
          milkProducing: animal.milkProducing !== undefined ? !!animal.milkProducing : true,
          dailyMilkProduction: animal.dailyMilkProduction ? String(animal.dailyMilkProduction) : '',
          morningMilk: animal.morningMilk ? String(animal.morningMilk) : '',
          eveningMilk: animal.eveningMilk ? String(animal.eveningMilk) : '',
          lactationNumber: animal.lactationNumber ? String(animal.lactationNumber) : '1',
          pregnant: !!animal.pregnant,
          pregnancyMonths: animal.pregnancyMonths ? String(animal.pregnancyMonths) : '0',
          calfAtFoot: animal.calfAtFoot || 'None',
          purpose: animal.purpose || '',
          healthStatus: animal.healthStatus || 'Healthy',
          vaccinationStatus: animal.vaccinationStatus || 'Fully Vaccinated',
          dewormed: !!animal.dewormed,
          medicalHistory: animal.medicalHistory || '',
          state: animal.location?.state || 'Haryana',
          district: animal.location?.district || '',
          taluka: animal.location?.taluka || '',
          villageCity: animal.location?.villageCity || '',
          pincode: animal.location?.pincode || '',
          description: animal.description || '',
          ownerName: animal.ownerName || user?.fullName || '',
          mobileNumber: animal.mobileNumber || user?.mobile || '',
          whatsappNumber: animal.whatsappNumber || user?.mobile || ''
        });

        if (animal.images?.length) {
          setImagePreviews(animal.images);
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load listing for editing');
      })
      .finally(() => {
        setFetchingAnimal(false);
      });
  }, [editId, user, isAdmin]);

  const isDairy = formData.category === 'Cow' || formData.category === 'Buffalo';

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (stepErrors[name]) {
      setStepErrors((prev) => ({ ...prev, [name]: null }));
    }
    setError('');
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (imagePreviews.length + files.length > 8) {
      setError('You can upload a maximum of 8 animal photos.');
      return;
    }

    setImageFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
    setError('');
  };

  const handleAddImageUrl = (urlToAdd) => {
    const targetUrl = urlToAdd || imageUrlInput;
    if (!targetUrl || !targetUrl.trim()) return;

    if (imagePreviews.length >= 8) {
      setError('Maximum 8 photos allowed');
      return;
    }

    setImagePreviews((prev) => [...prev, targetUrl.trim()]);
    setImageUrlInput('');
    setError('');
  };

  const handleRemoveImage = (index) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Step Validation
  const validateStep = (step) => {
    const errors = {};

    if (step === 1) {
      if (!formData.title.trim() && !formData.name.trim()) {
        errors.title = 'Please provide an animal title or name';
      }
      if (!formData.breed.trim()) {
        errors.breed = 'Livestock breed is required (e.g. Gir, Murrah, Sirohi)';
      }
      if (formData.age === '' || Number(formData.age) < 0) {
        errors.age = 'Valid age in years is required';
      }
    } else if (step === 2) {
      if (isDairy) {
        if (formData.dailyMilkProduction !== '' && Number(formData.dailyMilkProduction) < 0) {
          errors.dailyMilkProduction = 'Milk yield must be 0 or higher';
        }
      }
    } else if (step === 3) {
      // Step 3 Health is optional/has defaults, but check medical description length if present
    } else if (step === 4) {
      if (!formData.price || Number(formData.price) <= 0) {
        errors.price = 'Please provide a valid asking price in INR';
      }
      if (!formData.state) {
        errors.state = 'Please select a state';
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleStepClick = (stepNum) => {
    if (stepNum < currentStep) {
      setCurrentStep(stepNum);
    } else if (validateStep(currentStep)) {
      setCurrentStep(stepNum);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError('');

    // Comprehensive validation before submission
    if (!validateStep(1) || !validateStep(4)) {
      setError('Please review required fields in Step 1 and Step 4 before publishing.');
      return;
    }

    try {
      setLoading(true);

      const submitData = {
        ...formData,
        title: formData.title.trim() || formData.name.trim(),
        name: formData.name.trim() || formData.title.trim(),
        price: Number(formData.price),
        age: Number(formData.age || 0),
        weight: Number(formData.weight || 0),
        height: Number(formData.height || 0),
        dailyMilkProduction: isDairy ? Number(formData.dailyMilkProduction || 0) : 0,
        morningMilk: isDairy ? Number(formData.morningMilk || 0) : 0,
        eveningMilk: isDairy ? Number(formData.eveningMilk || 0) : 0,
        lactationNumber: isDairy ? Number(formData.lactationNumber || 0) : 0,
        pregnancyMonths: isDairy && formData.pregnant ? Number(formData.pregnancyMonths || 0) : 0,
        images: imagePreviews.filter((url) => typeof url === 'string' && (url.startsWith('http') || url.startsWith('/uploads')))
      };

      const formDataObj = new FormData();
      Object.keys(submitData).forEach((key) => {
        if (key === 'images') {
          formDataObj.append('images', JSON.stringify(submitData.images));
        } else {
          formDataObj.append(key, submitData[key]);
        }
      });

      // Append local image files for upload
      imageFiles.forEach((file) => {
        formDataObj.append('images', file);
      });

      const res = editId
        ? await updateAnimal(editId, formDataObj)
        : await createAnimal(formDataObj);

      if (res.success || res.data) {
        setSuccess(editId ? 'Listing updated successfully!' : 'Livestock listing successfully published and live on PashuBazaar!');
        setTimeout(() => {
          navigate('/seller/dashboard');
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to submit animal listing');
    } finally {
      setLoading(false);
    }
  };

  // Buyer Restriction Check: If user is signed in as a buyer, display prompt
  if (user && user.role === 'buyer') {
    return (
      <div className="bg-[#fdfbf7] min-h-[85vh] py-16 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-[#e5ece7] shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Tag className="w-8 h-8" />
          </div>
          <div>
            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-black uppercase tracking-wider mb-2">
              Seller Account Required
            </span>
            <h1 className="text-2xl font-black font-serif text-forest-900">
              You are signed in as a Buyer
            </h1>
            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              Namaste, <strong className="text-gray-900">{user.fullName}</strong>. To list and sell livestock on PashuBazaar, you need a Seller account. You can register a new seller account or continue browsing animals.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/buyer/dashboard"
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-bold transition-all text-center"
            >
              My Buyer Dashboard
            </Link>
            <Link
              to="/buy-animals"
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-sm font-bold transition-all text-center shadow"
            >
              Browse Livestock
            </Link>
            <Link
              to="/register?role=seller"
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-white text-sm font-bold transition-all text-center shadow"
            >
              Register as Seller
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Ownership Denied Check: If seller tries to edit another seller's listing
  if (ownershipDenied) {
    return (
      <div className="bg-[#fdfbf7] min-h-[85vh] py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-8 text-center border border-red-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold font-serif text-forest-900">Access Denied</h2>
          <p className="text-sm text-gray-600">
            You are not authorized to edit this livestock listing because it belongs to another seller.
          </p>
          <div className="pt-2">
            <Link
              to="/seller/dashboard"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest-700 text-white rounded-xl text-sm font-bold hover:bg-forest-800"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to My Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (fetchingAnimal) {
    return (
      <div className="bg-[#fdfbf7] min-h-[85vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-gray-600">Loading livestock details...</p>
        </div>
      </div>
    );
  }

  const primaryImage = imagePreviews.length > 0 ? imagePreviews[0] : null;

  return (
    <div className="bg-[#fdfbf7] min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e5ece7] gap-4">
          <div>
            <Link
              to="/seller/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-forest-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Seller Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black font-serif text-forest-900 tracking-tight flex items-center gap-2">
              <span>{editId ? 'Edit Livestock Listing' : 'List Animal for Sale'}</span>
              <span className="text-xs font-sans px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-700 font-bold border border-forest-200">
                100% Free
              </span>
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              5-Step Verified Seller Form • Instant Marketplace Exposure
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="text-xs font-bold text-gray-500">Step {currentStep} of 5</span>
            <div className="w-24 bg-gray-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-forest-600 h-full transition-all duration-300"
                style={{ width: `${(currentStep / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Top 5-Step Stepper Bar */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3 bg-white p-3 rounded-2xl border border-[#e5ece7] shadow-sm">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isDone = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStepClick(step.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl text-center transition-all ${
                  isCurrent
                    ? 'bg-forest-50 border border-forest-300 text-forest-800 shadow-sm'
                    : isDone
                    ? 'bg-emerald-50/60 text-emerald-700 hover:bg-emerald-50'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center mb-1 text-xs font-bold ${
                    isCurrent
                      ? 'bg-forest-700 text-white'
                      : isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : step.id}
                </div>
                <span className="text-[11px] sm:text-xs font-black truncate max-w-full">
                  {step.label}
                </span>
                <span className="hidden sm:block text-[9px] text-gray-400 truncate max-w-full">
                  {step.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Error & Success Banners */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Main Step Container Form */}
        <div className="bg-white rounded-3xl border border-[#e5ece7] p-6 sm:p-10 shadow-sm space-y-6">
          {/* STEP 1: BASIC LIVESTOCK IDENTITY */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 text-forest-800 font-bold text-lg">
                  <Sparkles className="w-5 h-5 text-gold-500" />
                  <span>Step 1: Livestock Identity &amp; Breed</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Specify the category, breed, and general animal identification.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Listing Title / Name *
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="e.g. Pure Gir Indigenous Cow - 2nd Lactation 18L"
                    value={formData.title}
                    onChange={handleInputChange}
                    className={`w-full bg-gray-50 border rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium ${
                      stepErrors.title ? 'border-red-400 bg-red-50/30' : 'border-gray-200'
                    }`}
                  />
                  {stepErrors.title && (
                    <p className="text-xs text-red-600 font-semibold mt-1">{stepErrors.title}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Livestock Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Breed *
                  </label>
                  <input
                    type="text"
                    name="breed"
                    required
                    placeholder="e.g. Gir, Murrah, Jamnapari, Sirohi, Kankrej, Sahiwal"
                    value={formData.breed}
                    onChange={handleInputChange}
                    className={`w-full bg-gray-50 border rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium ${
                      stepErrors.breed ? 'border-red-400 bg-red-50/30' : 'border-gray-200'
                    }`}
                  />
                  {stepErrors.breed && (
                    <p className="text-xs text-red-600 font-semibold mt-1">{stepErrors.breed}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Gender *
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  >
                    <option value="Female">Female (मादा)</option>
                    <option value="Male">Male (नर)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Age (Years) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    name="age"
                    required
                    placeholder="e.g. 3.5"
                    value={formData.age}
                    onChange={handleInputChange}
                    className={`w-full bg-gray-50 border rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium ${
                      stepErrors.age ? 'border-red-400 bg-red-50/30' : 'border-gray-200'
                    }`}
                  />
                  {stepErrors.age && (
                    <p className="text-xs text-red-600 font-semibold mt-1">{stepErrors.age}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Coat / Color
                  </label>
                  <input
                    type="text"
                    name="color"
                    placeholder="e.g. Red Speckled, Jet Black, White"
                    value={formData.color}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Ear Tag / Animal ID (Optional)
                  </label>
                  <input
                    type="text"
                    name="identificationTag"
                    placeholder="e.g. INAPH-8942-019"
                    value={formData.identificationTag}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DAIRY & PRODUCTION / PHYSICAL ATTRIBUTES */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 text-forest-800 font-bold text-lg">
                  <span className="text-2xl">{isDairy ? '🥛' : '⚖️'}</span>
                  <span>
                    Step 2: {isDairy ? 'Dairy Production & Calving' : 'Physical Attributes & Purpose'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {isDairy
                    ? 'Enter lactation cycle, daily milk yields, and calf status.'
                    : 'Enter body weight, height, and animal purpose.'}
                </p>
              </div>

              {isDairy ? (
                <div className="space-y-5 bg-emerald-50/40 p-6 rounded-2xl border border-emerald-100">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                        Daily Milk Yield (Liters/Day)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        name="dailyMilkProduction"
                        placeholder="e.g. 18"
                        value={formData.dailyMilkProduction}
                        onChange={handleInputChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-bold focus:ring-2 focus:ring-forest-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                        Morning Milk (Liters)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        name="morningMilk"
                        placeholder="e.g. 10"
                        value={formData.morningMilk}
                        onChange={handleInputChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                        Evening Milk (Liters)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        name="eveningMilk"
                        placeholder="e.g. 8"
                        value={formData.eveningMilk}
                        onChange={handleInputChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                        Lactation Cycle
                      </label>
                      <select
                        name="lactationNumber"
                        value={formData.lactationNumber}
                        onChange={handleInputChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                      >
                        <option value="1">1st Lactation (पहला बियांत)</option>
                        <option value="2">2nd Lactation (दूसरा बियांत)</option>
                        <option value="3">3rd Lactation (तीसरा बियांत)</option>
                        <option value="4">4th Lactation (चौथा बियांत)</option>
                        <option value="5">5th+ Lactation</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                        Calf at Foot
                      </label>
                      <select
                        name="calfAtFoot"
                        value={formData.calfAtFoot}
                        onChange={handleInputChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                      >
                        <option value="None">None (कोई बच्चा नहीं)</option>
                        <option value="Female Calf">Female Calf (बछिया/कटड़ी)</option>
                        <option value="Male Calf">Male Calf (बछड़ा/कटड़ा)</option>
                        <option value="Twin Calves">Twin Calves (जुड़वां बच्चे)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                        Currently Milk Producing?
                      </label>
                      <select
                        name="milkProducing"
                        value={formData.milkProducing ? 'true' : 'false'}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            milkProducing: e.target.value === 'true'
                          }))
                        }
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                      >
                        <option value="true">Yes, Milking (दुधारू)</option>
                        <option value="false">Dry / Not Milking (सूखी)</option>
                      </select>
                    </div>
                  </div>

                  {/* Pregnancy Section */}
                  <div className="pt-3 border-t border-emerald-200/60 flex flex-wrap items-center gap-6">
                    <label className="flex items-center gap-2.5 cursor-pointer text-sm font-bold text-gray-900">
                      <input
                        type="checkbox"
                        name="pregnant"
                        checked={formData.pregnant}
                        onChange={handleInputChange}
                        className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600"
                      />
                      <span>Animal is Currently Pregnant (गाभिन है)</span>
                    </label>

                    {formData.pregnant && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-700 font-bold">Months of Pregnancy:</span>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          name="pregnancyMonths"
                          value={formData.pregnancyMonths}
                          onChange={handleInputChange}
                          className="w-20 bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-center font-black focus:ring-2 focus:ring-forest-600"
                        />
                        <span className="text-xs text-gray-500">months</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 bg-gray-50 p-6 rounded-2xl border border-gray-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                      Body Weight (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      placeholder="e.g. 65"
                      value={formData.weight}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-bold focus:ring-2 focus:ring-forest-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      name="height"
                      placeholder="e.g. 95"
                      value={formData.height}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                      Primary Purpose
                    </label>
                    <input
                      type="text"
                      name="purpose"
                      placeholder="e.g. Breeding Stud, Mutton, Draft Work"
                      value={formData.purpose}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: HEALTH, VACCINATION & BIO */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 text-forest-800 font-bold text-lg">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>Step 3: Health Status &amp; Veterinary Records</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Verified health records increase buyer trust and lead to 3x faster sales.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Current Health Status
                  </label>
                  <select
                    name="healthStatus"
                    value={formData.healthStatus}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  >
                    <option value="Healthy">Healthy (No active medical issues)</option>
                    <option value="Under Treatment">Under Treatment</option>
                    <option value="Needs Attention">Needs Special Care</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Vaccination Status
                  </label>
                  <input
                    type="text"
                    name="vaccinationStatus"
                    placeholder="e.g. FMD, HS & BQ Complete"
                    value={formData.vaccinationStatus}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm font-bold text-gray-900">
                    <input
                      type="checkbox"
                      name="dewormed"
                      checked={formData.dewormed}
                      onChange={handleInputChange}
                      className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600"
                    />
                    <span>Deworming completed within the last 3 months (पेट के कीड़ों की दवाई दी गई है)</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Medical History / Special Care Notes
                  </label>
                  <input
                    type="text"
                    name="medicalHistory"
                    placeholder="e.g. Regular veterinary health checkups, no mastitis history"
                    value={formData.medicalHistory}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Description &amp; Temperament Notes
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    placeholder="Describe livestock behavior (gentle, easy to milk), daily feed diet, origin lineage, and reason for selling..."
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  ></textarea>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: PRICING & FARM LOCATION */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 text-forest-800 font-bold text-lg">
                  <Tag className="w-5 h-5 text-gold-500" />
                  <span>Step 4: Pricing &amp; Farm Location</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Specify fair livestock valuation and accurate farm geography for buyer pickup.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Selling Price (₹ INR) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-gray-400 font-black">₹</span>
                    <input
                      type="number"
                      name="price"
                      required
                      placeholder="e.g. 65000"
                      value={formData.price}
                      onChange={handleInputChange}
                      className={`w-full bg-gray-50 border rounded-xl pl-8 pr-4 py-3 text-base font-black text-forest-900 focus:ring-2 focus:ring-forest-600 focus:outline-none ${
                        stepErrors.price ? 'border-red-400 bg-red-50/30' : 'border-gray-200'
                      }`}
                    />
                  </div>
                  {stepErrors.price ? (
                    <p className="text-xs text-red-600 font-semibold mt-1">{stepErrors.price}</p>
                  ) : formData.price ? (
                    <p className="text-xs text-forest-600 font-semibold mt-1">
                      ₹{Number(formData.price).toLocaleString('en-IN')}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm font-bold text-gray-900">
                    <input
                      type="checkbox"
                      name="negotiable"
                      checked={formData.negotiable}
                      onChange={handleInputChange}
                      className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600"
                    />
                    <span>Price is Negotiable (कीमत पर बात हो सकती है)</span>
                  </label>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    State *
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none font-medium"
                  >
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    District
                  </label>
                  <input
                    type="text"
                    name="district"
                    placeholder="e.g. Karnal, Rohtak, Rajkot, Jaipur"
                    value={formData.district}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Taluka / Tehsil
                  </label>
                  <input
                    type="text"
                    name="taluka"
                    placeholder="e.g. Nilokheri, Meham"
                    value={formData.taluka}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Village or City
                  </label>
                  <input
                    type="text"
                    name="villageCity"
                    placeholder="e.g. Taraori"
                    value={formData.villageCity}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Pincode
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    placeholder="e.g. 132116"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-gray-700 block mb-1.5">
                    Seller Contact Mobile
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    placeholder="e.g. 9876543210"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-forest-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: PHOTOS, LIVE PREVIEW & FINAL VERIFICATION */}
          {currentStep === 5 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 text-forest-800 font-bold text-lg">
                  <Camera className="w-5 h-5 text-gold-500" />
                  <span>Step 5: Photos &amp; Live Marketplace Preview</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Upload up to 8 high-resolution photos and inspect how your listing appears in the marketplace.
                </p>
              </div>

              {/* Photo Upload Zone */}
              <div className="space-y-4">
                <div className="p-6 sm:p-8 border-2 border-dashed border-gray-200 hover:border-forest-500 rounded-3xl text-center bg-gray-50/70 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    id="animalPhotoUpload"
                    className="hidden"
                  />
                  <label
                    htmlFor="animalPhotoUpload"
                    className="cursor-pointer inline-flex flex-col items-center gap-3"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-forest-700 border border-gray-200">
                      <Upload className="w-7 h-7" />
                    </div>
                    <div>
                      <span className="font-extrabold text-base text-gray-900 block">
                        Click to browse or drop animal photos
                      </span>
                      <span className="text-xs text-gray-500 mt-0.5 block">
                        Upload up to 8 high-resolution images (JPG, PNG up to 10MB each)
                      </span>
                    </div>
                  </label>
                </div>

                {/* Sample Presets or URL Input */}
                <div className="space-y-2 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                  <label className="text-xs font-bold uppercase text-gray-700 block">
                    Quick Sample Livestock Photos (Click to Add):
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_IMAGE_OPTIONS.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => handleAddImageUrl(sample.url)}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white hover:bg-forest-50 text-forest-800 border border-gray-200 hover:border-forest-400 transition-all shadow-xs flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5 text-forest-600" />
                        <span>{sample.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 flex gap-2">
                    <input
                      type="url"
                      placeholder="Or paste external image URL (https://...)"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddImageUrl()}
                      className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl transition-all"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Image Previews Gallery */}
                {imagePreviews.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-gray-700 uppercase block mb-2">
                      Selected Photos ({imagePreviews.length}/8)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {imagePreviews.map((preview, idx) => (
                        <div
                          key={idx}
                          className="relative h-32 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 shadow-xs group"
                        >
                          <img
                            src={resolveImageUrl(preview)}
                            alt={`preview-${idx}`}
                            onError={(e) => handleImageError(e, formData.category)}
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute bottom-2 left-2 bg-forest-900/90 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow">
                              Cover Photo
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 text-white shadow-md hover:bg-red-700 transition-all opacity-90 hover:opacity-100"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* LIVE MARKETPLACE CARD PREVIEW */}
              <div className="pt-6 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                  <Eye className="w-4 h-4 text-forest-700" />
                  <span className="text-sm font-black text-forest-900 uppercase tracking-wider">
                    Live Marketplace Card Preview
                  </span>
                  <span className="text-xs text-gray-400">
                    (How buyers will see your animal in the marketplace)
                  </span>
                </div>

                <div className="max-w-sm mx-auto bg-white rounded-3xl overflow-hidden border border-[#e5ece7] shadow-lg">
                  <div className="relative h-56 bg-gray-100 overflow-hidden">
                    <img
                      src={resolveImageUrl(primaryImage, formData.category)}
                      alt={formData.title || formData.name || 'Livestock Preview'}
                      onError={(e) => handleImageError(e, formData.category)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
                    <span className="absolute top-3.5 left-3.5 bg-forest-900/90 backdrop-blur-md text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {formData.category}
                    </span>
                    <span className="absolute bottom-3 left-3.5 text-white font-black text-xl drop-shadow">
                      ₹{formData.price ? Number(formData.price).toLocaleString('en-IN') : '0'}
                      {formData.negotiable && (
                        <span className="text-xs font-normal text-gold-300 ml-1.5">(Neg.)</span>
                      )}
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base font-serif truncate">
                        {formData.title || formData.name || 'Animal Title'}
                      </h3>
                      <p className="text-xs text-forest-700 font-semibold">{formData.breed || 'Breed'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl">
                      <div>
                        <span className="text-gray-400 block text-[10px]">Age</span>
                        <span className="font-bold">{formData.age ? `${formData.age} Years` : '—'}</span>
                      </div>
                      {isDairy && (
                        <div>
                          <span className="text-gray-400 block text-[10px]">Daily Milk</span>
                          <span className="font-bold text-emerald-700">
                            {formData.dailyMilkProduction ? `${formData.dailyMilkProduction} L/day` : '—'}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-400 block text-[10px]">Health</span>
                        <span className="font-bold text-emerald-600">{formData.healthStatus}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Location</span>
                        <span className="font-bold truncate block">{formData.state}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-gray-500 pt-1 border-t border-gray-100">
                      <MapPin className="w-3.5 h-3.5 text-forest-600" />
                      <span className="truncate">
                        {[formData.villageCity, formData.district, formData.state].filter(Boolean).join(', ') ||
                          formData.state}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Navigation Footer Actions */}
          <div className="pt-6 border-t border-gray-100 flex items-center justify-between gap-4">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrevStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs sm:text-sm font-bold transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            ) : (
              <Link
                to="/seller/dashboard"
                className="text-xs sm:text-sm font-bold text-gray-500 hover:text-gray-800"
              >
                Cancel
              </Link>
            )}

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-forest-900/10"
              >
                <span>Continue to Step {currentStep + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-forest-700 hover:bg-forest-800 text-white text-sm font-black transition-all shadow-lg shadow-forest-900/15 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Publishing Listing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-gold-400" />
                    <span>{editId ? 'Save & Update Listing' : 'Publish Livestock Listing'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SellAnimalPage;
