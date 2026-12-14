const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Animal = require('../models/Animal');
const Favorite = require('../models/Favorite');
const { protect, authorize } = require('../middleware/authMiddleware');
const { notifyListingInquirers } = require('../utils/notificationService');

const router = express.Router();

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'video/mp4', 'video/webm'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  }
});

// These routes must be registered before /:id so "seller" is not treated as an animal id.
router.get('/seller/my-listings', protect, authorize('seller'), async (req, res) => {
  try {
    const animals = await Animal.find({ seller: req.user._id }).sort({ createdAt: -1 }).populate('seller', 'fullName mobile');
    res.json({ success: true, data: animals, count: animals.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/seller/stats', protect, authorize('seller'), async (req, res) => {
  try {
    const seller = req.user._id;
    const listings = await Animal.find({ seller }).select('_id views');
    const [totalListings, activeListings, pendingListings, soldAnimals, totalFavorites] = await Promise.all([
      Animal.countDocuments({ seller }),
      Animal.countDocuments({ seller, status: 'active', approved: true }),
      Animal.countDocuments({ seller, status: 'pending', approved: false }),
      Animal.countDocuments({ seller, status: 'sold' }),
      Favorite.countDocuments({ animal: { $in: listings.map((listing) => listing._id) } })
    ]);

    res.json({ success: true, data: {
      totalListings,
      activeListings,
      pendingListings,
      soldAnimals,
      totalViews: listings.reduce((sum, listing) => sum + (listing.views || 0), 0),
      totalFavorites
    }});
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { category, breed, gender, minPrice, maxPrice, minAge, maxAge, healthStatus, state, search } = req.query;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
    const sort = req.query.sort === 'priceAsc' ? { price: 1 } : req.query.sort === 'priceDesc' ? { price: -1 } : { createdAt: -1 };
    const filter = { status: { $in: ['active', 'pending'] }, approved: true };

    if (category && category !== 'All Categories' && category !== 'all') {
      filter.category = new RegExp('^' + category.trim() + '$', 'i');
    }
    if (breed) filter.breed = new RegExp(breed, 'i');
    if (gender) filter.gender = gender;
    if (healthStatus) filter.healthStatus = new RegExp(healthStatus, 'i');
    if (state) filter['location.state'] = new RegExp(state, 'i');
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { breed: new RegExp(search, 'i') },
        { category: new RegExp(search, 'i') },
        { 'location.villageCity': new RegExp(search, 'i') }
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (minAge || maxAge) {
      filter.age = {};
      if (minAge) filter.age.$gte = Number(minAge);
      if (maxAge) filter.age.$lte = Number(maxAge);
    }

    const [animals, total] = await Promise.all([
      Animal.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate('seller', 'fullName mobile location'),
      Animal.countDocuments(filter)
    ]);
    res.json({ success: true, count: animals.length, total, page, pages: Math.ceil(total / limit), data: animals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const animals = await Animal.find({
      $and: [
        { $or: [
          { name: new RegExp(q, 'i') },
          { breed: new RegExp(q, 'i') },
          { category: new RegExp(q, 'i') },
          { 'location.state': new RegExp(q, 'i') },
          { 'location.district': new RegExp(q, 'i') },
          { 'location.villageCity': new RegExp(q, 'i') }
        ] },
        { status: 'active', approved: true }
      ]
    }).sort({ createdAt: -1 });

    res.json({ success: true, count: animals.length, data: animals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/batch/compare', async (req, res) => {
  try {
    const { ids } = req.query;
    if (!ids) {
      return res.status(400).json({ success: false, message: 'Listing IDs required for comparison' });
    }
    const idArray = ids.split(',').map(id => id.trim()).filter(Boolean);
    const animals = await Animal.find({ _id: { $in: idArray } }).populate('seller', 'fullName mobile location profileImage');
    res.json({ success: true, count: animals.length, data: animals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const categoriesWithCount = await Animal.aggregate([
      { $match: { status: { $in: ['active', 'pending'] }, approved: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const standardCategories = ['Cow', 'Buffalo', 'Goat', 'Sheep', 'Bull', 'Ox'];
    const countMap = {};
    categoriesWithCount.forEach(item => {
      if (item._id) countMap[item._id.toLowerCase()] = item.count;
    });

    const data = standardCategories.map(name => ({
      name,
      slug: name.toLowerCase(),
      count: countMap[name.toLowerCase()] || 0
    }));

    // Include other non-standard categories if found in DB
    categoriesWithCount.forEach(item => {
      if (item._id && !standardCategories.some(sc => sc.toLowerCase() === item._id.toLowerCase())) {
        data.push({
          name: item._id,
          slug: item._id.toLowerCase(),
          count: item.count
        });
      }
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id).populate('seller', 'fullName mobile location profileImage');

    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found' });
    }

    animal.views += 1;
    await animal.save();

    res.json({ success: true, data: animal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

const listingUpload = upload.fields([
  { name: 'images', maxCount: 8 },
  { name: 'video', maxCount: 1 }
]);

router.post('/', protect, authorize('seller'), listingUpload, async (req, res) => {
  try {
    const animalData = req.body;
    const uploadedImages = (req.files?.images || []).map((file) => `/uploads/${file.filename}`);
    let providedImages = [];
    if (animalData.images) {
      if (Array.isArray(animalData.images)) {
        providedImages = animalData.images;
      } else if (typeof animalData.images === 'string') {
        try {
          const parsed = JSON.parse(animalData.images);
          providedImages = Array.isArray(parsed) ? parsed : [animalData.images];
        } catch {
          providedImages = [animalData.images];
        }
      }
    }
    const imageFiles = [...providedImages, ...uploadedImages];
    const videoFile = req.files?.video?.[0];

    const newAnimal = await Animal.create({
      ...animalData,
      title: animalData.title || animalData.name,
      description: animalData.description || '',
      seller: req.user._id,
      price: Number(animalData.price),
      age: Number(animalData.age || 0),
      weight: Number(animalData.weight || 0),
      height: Number(animalData.height || 0),
      dailyMilkProduction: Number(animalData.dailyMilkProduction || 0),
      morningMilk: Number(animalData.morningMilk || 0),
      eveningMilk: Number(animalData.eveningMilk || 0),
      milkProducing: animalData.milkProducing === 'true' || animalData.milkProducing === true,
      dewormed: animalData.dewormed === 'true' || animalData.dewormed === true,
      pregnant: animalData.pregnant === 'true' || animalData.pregnant === true,
      pregnancyMonths: Number(animalData.pregnancyMonths || 0),
      calfAtFoot: animalData.calfAtFoot || 'None',
      purpose: animalData.purpose || '',
      negotiable: animalData.negotiable === 'true' || animalData.negotiable === true,
      images: imageFiles,
      video: videoFile ? `/uploads/${videoFile.filename}` : (animalData.video || ''),
      status: animalData.status || 'active',
      approved: animalData.approved !== undefined ? (animalData.approved === 'true' || animalData.approved === true) : true,
      location: {
        state: animalData.state || (animalData.location && animalData.location.state) || '',
        district: animalData.district || (animalData.location && animalData.location.district) || '',
        taluka: animalData.taluka || (animalData.location && animalData.location.taluka) || '',
        villageCity: animalData.villageCity || (animalData.location && animalData.location.villageCity) || '',
        pincode: animalData.pincode || (animalData.location && animalData.location.pincode) || '',
        coordinates: {
          lat: Number(animalData.lat || (animalData.location?.coordinates?.lat) || 0),
          lng: Number(animalData.lng || (animalData.location?.coordinates?.lng) || 0)
        }
      }
    });

    res.status(201).json({ success: true, data: newAnimal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', protect, authorize('seller'), listingUpload, async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found' });
    }

    if (animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not allowed to edit this animal' });
    }

    const updatedData = { ...req.body };
    let existingImages = [];
    if (updatedData.images) {
      if (Array.isArray(updatedData.images)) {
        existingImages = updatedData.images;
      } else if (typeof updatedData.images === 'string') {
        try {
          const parsed = JSON.parse(updatedData.images);
          existingImages = Array.isArray(parsed) ? parsed : [updatedData.images];
        } catch {
          existingImages = [updatedData.images];
        }
      }
    }
    const uploadedImageFiles = (req.files?.images || []).map((file) => `/uploads/${file.filename}`);
    const videoFile = req.files?.video?.[0];
    if (uploadedImageFiles.length > 0 || updatedData.images !== undefined) {
      updatedData.images = [...existingImages, ...uploadedImageFiles];
    }
    if (videoFile) updatedData.video = `/uploads/${videoFile.filename}`;

    Object.assign(animal, updatedData, {
      price: Number(updatedData.price || animal.price),
      age: Number(updatedData.age || animal.age),
      weight: Number(updatedData.weight || animal.weight),
      height: Number(updatedData.height || animal.height),
      milkProducing: updatedData.milkProducing === 'true' || updatedData.milkProducing === true || animal.milkProducing,
      negotiable: updatedData.negotiable === 'true' || updatedData.negotiable === true || animal.negotiable,
      location: {
        ...animal.location,
        state: updatedData.state || animal.location.state,
        district: updatedData.district || animal.location.district,
        taluka: updatedData.taluka || animal.location.taluka,
        villageCity: updatedData.villageCity || animal.location.villageCity,
        pincode: updatedData.pincode || animal.location.pincode,
        coordinates: {
          lat: Number(updatedData.lat || animal.location.coordinates.lat),
          lng: Number(updatedData.lng || animal.location.coordinates.lng)
        }
      }
    });

    const updatedAnimal = await animal.save();
    res.json({ success: true, data: updatedAnimal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found' });
    }

    if (req.user.role !== 'admin' && animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not allowed to delete this listing' });
    }

    await animal.deleteOne();
    res.json({ success: true, message: 'Animal deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/sold', protect, authorize('seller'), async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found' });
    }

    if (animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not allowed to update this listing' });
    }

    animal.status = 'sold';
    await animal.save();

    // Notify buyers who inquired
    await notifyListingInquirers({
      animalId: animal._id,
      title: 'Livestock Marked as Sold',
      message: `The ${animal.breed || animal.category} ("${animal.title || animal.name}") you inquired about has been marked as SOLD by the seller.`,
      link: `/animal/${animal._id}`,
      excludeUserId: req.user._id
    });

    res.json({ success: true, data: animal, message: 'Listing marked as sold' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/archive', protect, authorize('seller', 'admin'), async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found' });
    }

    if (req.user.role !== 'admin' && animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not allowed to archive this listing' });
    }

    animal.status = animal.status === 'archived' ? 'active' : 'archived';
    await animal.save();

    res.json({ success: true, data: animal, message: `Listing is now ${animal.status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get seller's own listings
module.exports = router;
