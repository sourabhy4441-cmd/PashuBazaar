const express = require('express');
const Review = require('../models/Review');
const Animal = require('../models/Animal');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/seller/:sellerId', async (req, res) => {
  try {
    const reviews = await Review.find({ seller: req.params.sellerId })
      .populate('buyer', 'fullName').sort({ createdAt: -1 });
    const average = reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;
    res.json({ success: true, count: reviews.length, average: Number(average.toFixed(1)), data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, authorize('buyer'), async (req, res) => {
  try {
    const { animal: animalId, rating, comment } = req.body;
    const numericRating = Number(rating);
    if (!animalId || !Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: 'Animal and a rating from 1 to 5 are required' });
    }
    const animal = await Animal.findById(animalId).select('seller');
    if (!animal) return res.status(404).json({ success: false, message: 'Animal not found' });
    const review = await Review.create({ buyer: req.user._id, seller: animal.seller, animal: animalId, rating: numericRating, comment });
    res.status(201).json({ success: true, data: await review.populate('buyer', 'fullName') });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'You already reviewed this listing' });
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;