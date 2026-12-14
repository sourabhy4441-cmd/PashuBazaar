const express = require('express');
const Favorite = require('../models/Favorite');
const Animal = require('../models/Animal');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const { animalId } = req.body;

    if (!animalId) {
      return res.status(400).json({ success: false, message: 'Animal ID is required' });
    }

    const animal = await Animal.findById(animalId);
    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found' });
    }

    const existing = await Favorite.findOne({ user: req.user._id, animal: animalId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Animal already in favorites' });
    }

    const favorite = await Favorite.create({ user: req.user._id, animal: animalId });
    res.status(201).json({ success: true, data: favorite });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).populate('animal');
    res.json({ success: true, count: favorites.length, data: favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/animal/:animalId', protect, async (req, res) => {
  try {
    const favorite = await Favorite.findOne({ user: req.user._id, animal: req.params.animalId });
    if (!favorite) {
      return res.status(404).json({ success: false, message: 'Favorite not found' });
    }
    await favorite.deleteOne();
    res.json({ success: true, message: 'Favorite removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const favorite = await Favorite.findById(req.params.id);
    if (!favorite) {
      return res.status(404).json({ success: false, message: 'Favorite not found' });
    }

    if (favorite.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not allowed to remove this favorite' });
    }

    await favorite.deleteOne();
    res.json({ success: true, message: 'Favorite removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
