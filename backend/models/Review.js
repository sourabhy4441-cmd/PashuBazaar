const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  animal: { type: mongoose.Schema.Types.ObjectId, ref: 'Animal', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 1000, default: '' }
}, { timestamps: true });

reviewSchema.index({ buyer: 1, seller: 1, animal: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);