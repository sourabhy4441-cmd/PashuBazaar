const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    animal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Animal',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'responded', 'accepted', 'closed'],
      default: 'pending'
    },
    phone: {
      type: String,
      default: ''
    },
    offerPrice: {
      type: Number,
      default: 0
    },
    replies: [
      {
        sender: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        senderName: {
          type: String,
          default: ''
        },
        senderRole: {
          type: String,
          enum: ['buyer', 'seller', 'admin'],
          default: 'seller'
        },
        message: {
          type: String,
          required: true,
          trim: true
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

// Performance Indexes for Inquiry Queries
messageSchema.index({ seller: 1, updatedAt: -1 });
messageSchema.index({ buyer: 1, updatedAt: -1 });
messageSchema.index({ animal: 1 });

module.exports = mongoose.models.Message || mongoose.model('Message', messageSchema);
