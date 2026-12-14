const express = require('express');
const Message = require('../models/Message');
const Animal = require('../models/Animal');
const { protect } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notificationService');

const router = express.Router();

const VALID_STATUSES = ['pending', 'responded', 'accepted', 'closed'];

// Create an inquiry (buyer to seller)
router.post('/', protect, async (req, res) => {
  try {
    const { animal: animalId, content, phone, offerPrice } = req.body;

    if (!animalId || !content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Missing required inquiry message fields' });
    }

    const listing = await Animal.findById(animalId).select('seller title name price breed category images');
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Livestock listing not found' });
    }

    if (listing.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Sellers cannot submit inquiries on their own livestock' });
    }

    const buyer = req.user._id;
    const seller = listing.seller;

    // Duplicate spam check: check if identical pending inquiry was submitted in the last 30 seconds
    const recentDuplicate = await Message.findOne({
      buyer,
      animal: animalId,
      content: content.trim(),
      createdAt: { $gte: new Date(Date.now() - 30 * 1000) }
    });

    if (recentDuplicate) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate inquiry detected. Your inquiry has already been submitted to the seller.',
        data: recentDuplicate
      });
    }

    const message = await Message.create({
      buyer,
      seller,
      animal: animalId,
      content: content.trim(),
      sender: req.user._id,
      phone: phone || req.user.mobile || '',
      offerPrice: Number(offerPrice || 0),
      status: 'pending',
      replies: []
    });

    const populatedMessage = await message.populate([
      { path: 'buyer', select: 'fullName mobile email' },
      { path: 'seller', select: 'fullName mobile location' },
      { path: 'animal', select: 'name title price images breed category location' },
      { path: 'sender', select: 'fullName' }
    ]);

    // Send inquiry notification to seller
    await createNotification({
      recipient: seller,
      sender: buyer,
      type: 'inquiry_new',
      title: `New Inquiry for ${listing.title || listing.name || 'Livestock'}`,
      message: `${req.user.fullName || 'A buyer'} sent an offer of ₹${Number(offerPrice || 0).toLocaleString('en-IN')}: "${content.trim().slice(0, 80)}${content.trim().length > 80 ? '...' : ''}"`,
      link: '/seller/dashboard',
      animal: animalId,
      inquiry: message._id
    });

    res.status(201).json({ success: true, data: populatedMessage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Reply to an inquiry (either seller or buyer)
router.post('/:id/reply', protect, async (req, res) => {
  try {
    const { message: replyText } = req.body;
    if (!replyText || !replyText.trim()) {
      return res.status(400).json({ success: false, message: 'Reply message cannot be empty' });
    }

    const inquiry = await Message.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    const userIdStr = req.user._id.toString();
    const isSeller = inquiry.seller.toString() === userIdStr;
    const isBuyer = inquiry.buyer.toString() === userIdStr;
    const isAdmin = req.user.role === 'admin';

    if (!isSeller && !isBuyer && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to participate in this inquiry thread' });
    }

    const senderRole = isSeller ? 'seller' : isBuyer ? 'buyer' : 'admin';

    const newReply = {
      sender: req.user._id,
      senderName: req.user.fullName || (isSeller ? 'Seller' : 'Buyer'),
      senderRole,
      message: replyText.trim(),
      createdAt: new Date()
    };

    inquiry.replies.push(newReply);

    // If seller responds and status was pending, advance to 'responded'
    if (isSeller && inquiry.status === 'pending') {
      inquiry.status = 'responded';
    }

    await inquiry.save();

    const populatedInquiry = await inquiry.populate([
      { path: 'buyer', select: 'fullName mobile email' },
      { path: 'seller', select: 'fullName mobile location' },
      { path: 'animal', select: 'name title price images breed category location' }
    ]);

    // Send reply notification to the other party
    const notifyRecipient = isSeller ? inquiry.buyer?._id || inquiry.buyer : inquiry.seller?._id || inquiry.seller;
    const animalTitle = populatedInquiry.animal?.name || populatedInquiry.animal?.title || 'Livestock';
    const notifTitle = isSeller
      ? `Seller replied regarding ${animalTitle}`
      : `Buyer follow-up on ${animalTitle}`;
    const notifLink = isSeller ? '/buyer/dashboard' : '/seller/dashboard';

    await createNotification({
      recipient: notifyRecipient,
      sender: req.user._id,
      type: 'inquiry_reply',
      title: notifTitle,
      message: `${req.user.fullName || (isSeller ? 'Seller' : 'Buyer')}: "${replyText.trim().slice(0, 100)}${replyText.trim().length > 100 ? '...' : ''}"`,
      link: notifLink,
      animal: populatedInquiry.animal?._id || populatedInquiry.animal,
      inquiry: inquiry._id
    });

    res.status(200).json({ success: true, data: populatedInquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update inquiry status (pending, responded, accepted, closed)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const normalizedStatus = (status || '').toLowerCase().trim();

    if (!VALID_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`
      });
    }

    const inquiry = await Message.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    const userIdStr = req.user._id.toString();
    const isSeller = inquiry.seller.toString() === userIdStr;
    const isBuyer = inquiry.buyer.toString() === userIdStr;
    const isAdmin = req.user.role === 'admin';

    if (!isSeller && !isBuyer && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this inquiry' });
    }

    inquiry.status = normalizedStatus;
    await inquiry.save();

    // Send status notification to counterpart
    const notifyRecipient = isSeller ? inquiry.buyer : inquiry.seller;
    const statusLabel = normalizedStatus === 'accepted' ? 'Deal Accepted' : normalizedStatus === 'closed' ? 'Inquiry Closed' : `Status Updated: ${normalizedStatus}`;
    await createNotification({
      recipient: notifyRecipient,
      sender: req.user._id,
      type: 'inquiry_status',
      title: `${statusLabel}`,
      message: `${req.user.fullName || 'Participant'} updated the inquiry status to "${normalizedStatus}".`,
      link: isSeller ? '/buyer/dashboard' : '/seller/dashboard',
      animal: inquiry.animal,
      inquiry: inquiry._id,
      metadata: { status: normalizedStatus }
    });

    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get seller's received inquiries
router.get('/seller/inquiries', protect, async (req, res) => {
  try {
    const messages = await Message.find({ seller: req.user._id })
      .populate([
        { path: 'buyer', select: 'fullName mobile email' },
        { path: 'animal', select: 'name title images price location category breed' }
      ])
      .sort({ createdAt: -1 });

    res.json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get buyer's inquiries (sent by this buyer)
router.get('/buyer/inquiries', protect, async (req, res) => {
  try {
    const messages = await Message.find({ buyer: req.user._id })
      .populate([
        { path: 'seller', select: 'fullName mobile location email' },
        { path: 'animal', select: 'name title images price breed category location' }
      ])
      .sort({ createdAt: -1 });

    res.json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all messages for user (conversation view)
router.get('/', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ buyer: req.user._id }, { seller: req.user._id }]
    })
      .populate([
        { path: 'buyer', select: 'fullName mobile' },
        { path: 'seller', select: 'fullName mobile' },
        { path: 'animal', select: 'name title price images' },
        { path: 'sender', select: 'fullName' }
      ])
      .sort({ createdAt: -1 });

    res.json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get conversation with specific user
router.get('/conversation/:partnerId', protect, async (req, res) => {
  try {
    const { partnerId } = req.params;
    const messages = await Message.find({
      $or: [
        { buyer: req.user._id, seller: partnerId },
        { buyer: partnerId, seller: req.user._id }
      ]
    })
      .populate([
        { path: 'buyer', select: 'fullName' },
        { path: 'seller', select: 'fullName' },
        { path: 'animal', select: 'name title' },
        { path: 'sender', select: 'fullName' }
      ])
      .sort({ createdAt: 1 });

    res.json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
