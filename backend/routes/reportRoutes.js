const express = require('express');
const Report = require('../models/Report');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const { animal, reason, description } = req.body;

    if (!animal || !reason) {
      return res.status(400).json({ success: false, message: 'Animal and reason are required' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      animal,
      reason,
      description: description || ''
    });

    res.status(201).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
