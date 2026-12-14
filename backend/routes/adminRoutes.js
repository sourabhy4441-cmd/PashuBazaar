const express = require('express');
const User = require('../models/User');
const Animal = require('../models/Animal');
const Report = require('../models/Report');
const Category = require('../models/Category');
const Message = require('../models/Message');
const AuditLog = require('../models/AuditLog');
const { protect, authorize } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notificationService');
const { logAdminAction } = require('../utils/auditLogger');

const router = express.Router();

// Enforce authentication & admin authorization on every endpoint
router.use(protect);
router.use(authorize('admin'));

// Helper: Seed default categories if empty
const DEFAULT_CATEGORIES = [
  { name: 'Cow', hindiName: 'गाय', slug: 'cow', icon: '🐄', description: 'Indigenous and crossbred dairy cows including Gir, Sahiwal, and Red Sindhi.', order: 1 },
  { name: 'Buffalo', hindiName: 'भैंस', slug: 'buffalo', icon: '🐃', description: 'High-yield Murrah, Nili-Ravi, and Mehsana dairy buffaloes.', order: 2 },
  { name: 'Goat', hindiName: 'बकरी', slug: 'goat', icon: '🐐', description: 'Beetal, Jamnapari, Sirohi, and Barbari dairy and meat goats.', order: 3 },
  { name: 'Sheep', hindiName: 'भेड़', slug: 'sheep', icon: '🐑', description: 'Indigenous wool and meat sheep breeds.', order: 4 },
  { name: 'Bull', hindiName: 'सांड / बैल', slug: 'bull', icon: '🐂', description: 'High-pedigree breeding bulls and working oxen.', order: 5 },
  { name: 'Horse', hindiName: 'घोड़ा', slug: 'horse', icon: '🐎', description: 'Marwari, Kathiawari, and athletic horse breeds.', order: 6 }
];

async function ensureCategoriesSeeded() {
  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
  }
}

// ================= 1. OVERVIEW & ANALYTICS STATS =================
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalBuyers,
      totalSellers,
      totalAdmins,
      blockedUsers,
      verifiedSellers,
      totalAnimals,
      activeAnimals,
      pendingAnimals,
      rejectedAnimals,
      soldAnimals,
      archivedAnimals,
      totalReports,
      pendingReports,
      totalInquiries,
      acceptedDeals,
      valuationAgg,
      categoryDistribution,
      stateDistribution
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isBlocked: true }),
      User.countDocuments({ role: 'seller', isVerifiedSeller: true }),
      Animal.countDocuments(),
      Animal.countDocuments({ status: 'active', approved: true }),
      Animal.countDocuments({ $or: [{ status: 'pending' }, { approved: false, status: { $ne: 'rejected' } }] }),
      Animal.countDocuments({ status: 'rejected' }),
      Animal.countDocuments({ status: 'sold' }),
      Animal.countDocuments({ status: 'archived' }),
      Report.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      Message.countDocuments(),
      Message.countDocuments({ status: 'accepted' }),
      Animal.aggregate([
        { $match: { status: 'active', approved: true } },
        { $group: { _id: null, totalValuation: { $sum: '$price' }, avgPrice: { $avg: '$price' } } }
      ]),
      Animal.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Animal.aggregate([
        { $match: { 'location.state': { $exists: true, $ne: '' } } },
        { $group: { _id: '$location.state', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 }
      ])
    ]);

    const valuation = valuationAgg[0]?.totalValuation || 0;
    const avgPrice = Math.round(valuationAgg[0]?.avgPrice || 0);

    res.json({
      success: true,
      data: {
        // Backward-compatible summary counts
        users: totalUsers,
        animals: totalAnimals,
        activeAnimals,
        pendingAnimals,
        reports: totalReports,

        // Deep breakdown objects
        userBreakdown: {
          total: totalUsers,
          buyers: totalBuyers,
          sellers: totalSellers,
          admins: totalAdmins,
          blocked: blockedUsers,
          verifiedSellers
        },
        animalBreakdown: {
          total: totalAnimals,
          active: activeAnimals,
          pending: pendingAnimals,
          rejected: rejectedAnimals,
          sold: soldAnimals,
          archived: archivedAnimals,
          totalValuation: valuation,
          avgPrice
        },
        inquiries: {
          total: totalInquiries,
          accepted: acceptedDeals
        },
        reportBreakdown: {
          total: totalReports,
          pending: pendingReports
        },
        categoryDistribution: categoryDistribution.map(c => ({ category: c._id || 'Other', count: c.count })),
        stateDistribution: stateDistribution.map(s => ({ state: s._id || 'Unknown', count: s.count }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= 2. USER MANAGEMENT =================
router.get('/users', async (req, res) => {
  try {
    const { search, role, status, verified, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { fullName: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
        { mobile: new RegExp(q, 'i') },
        { location: new RegExp(q, 'i') }
      ];
    }

    if (role && role !== 'all') {
      query.role = role;
    }

    if (status === 'blocked') {
      query.isBlocked = true;
    } else if (status === 'active') {
      query.isBlocked = false;
    }

    if (verified === 'true') {
      query.isVerifiedSeller = true;
    } else if (verified === 'false') {
      query.isVerifiedSeller = false;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: users.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: users
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const [listingsCount, inquiriesCount] = await Promise.all([
      Animal.countDocuments({ seller: user._id }),
      Message.countDocuments({ $or: [{ buyer: user._id }, { seller: user._id }] })
    ]);

    res.json({
      success: true,
      data: {
        ...user,
        listingsCount,
        inquiriesCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Suspend or Reactivate account
router.patch('/users/:id/block', async (req, res) => {
  try {
    const { reason = '' } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Administrators cannot block their own account' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    const action = user.isBlocked ? 'USER_BLOCK' : 'USER_UNBLOCK';
    await logAdminAction({
      admin: req.user._id,
      action,
      targetType: 'User',
      targetId: user._id,
      targetName: user.fullName || user.email,
      details: {
        isBlocked: user.isBlocked,
        reason: reason || (user.isBlocked ? 'Violating marketplace policies' : 'Account reactivated')
      },
      req
    });

    if (user.isBlocked) {
      await createNotification({
        recipient: user._id,
        sender: req.user._id,
        type: 'system',
        title: 'Account Access Suspended',
        message: `Your account has been suspended by administration. Reason: ${reason || 'Terms of Service violation'}. Please contact support.`
      });
    }

    res.json({
      success: true,
      data: { _id: user._id, isBlocked: user.isBlocked, fullName: user.fullName },
      message: `User is now ${user.isBlocked ? 'suspended' : 'active'}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Verify seller
router.patch('/users/:id/verify-seller', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isVerifiedSeller = !user.isVerifiedSeller;
    await user.save();

    await logAdminAction({
      admin: req.user._id,
      action: user.isVerifiedSeller ? 'SELLER_VERIFY' : 'SELLER_UNVERIFY',
      targetType: 'User',
      targetId: user._id,
      targetName: user.fullName || user.email,
      details: { isVerifiedSeller: user.isVerifiedSeller },
      req
    });

    await createNotification({
      recipient: user._id,
      sender: req.user._id,
      type: 'system',
      title: user.isVerifiedSeller ? 'Verified Seller Badge Granted ✓' : 'Seller Verification Status Changed',
      message: user.isVerifiedSeller
        ? 'Congratulations! Your breeder profile has been verified by PashuBazaar moderators.'
        : 'Your seller verification status has been revoked by administration.',
      link: '/seller/profile'
    });

    res.json({
      success: true,
      data: user,
      message: `Seller verification is now ${user.isVerifiedSeller ? 'verified' : 'unverified'}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= 3. ANIMAL LISTING MODERATION =================
router.get('/animals', async (req, res) => {
  try {
    const { search, status, category, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { title: new RegExp(q, 'i') },
        { name: new RegExp(q, 'i') },
        { breed: new RegExp(q, 'i') },
        { category: new RegExp(q, 'i') },
        { 'location.state': new RegExp(q, 'i') },
        { 'location.district': new RegExp(q, 'i') }
      ];
    }

    if (status && status !== 'all') {
      if (status === 'pending') {
        query.$or = [{ status: 'pending' }, { approved: false, status: { $ne: 'rejected' } }];
      } else {
        query.status = status;
      }
    }

    if (category && category !== 'all') {
      query.category = new RegExp(`^${category}$`, 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [animals, total] = await Promise.all([
      Animal.find(query)
        .populate('seller', 'fullName email mobile location isVerifiedSeller')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Animal.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: animals.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: animals
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/animals/:id', async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id)
      .populate('seller', 'fullName email mobile location isVerifiedSeller bio')
      .lean();
    if (!animal) return res.status(404).json({ success: false, message: 'Animal not found' });
    res.json({ success: true, data: animal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Moderation: Approve or Reject listing
router.patch('/animals/:id/status', async (req, res) => {
  try {
    const { status, reason = '' } = req.body;
    if (!['active', 'rejected', 'pending', 'archived', 'sold'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid listing status' });
    }

    const animal = await Animal.findById(req.params.id).populate('seller', 'fullName email mobile');
    if (!animal) return res.status(404).json({ success: false, message: 'Animal not found' });

    animal.status = status;
    animal.approved = status === 'active';
    await animal.save();

    const isApproval = status === 'active';
    const isRejection = status === 'rejected';

    await logAdminAction({
      admin: req.user._id,
      action: isApproval ? 'LISTING_APPROVE' : isRejection ? 'LISTING_REJECT' : 'LISTING_UPDATE',
      targetType: 'Animal',
      targetId: animal._id,
      targetName: animal.title || animal.name,
      details: { status, reason: reason || (isApproval ? 'Approved listing' : '') },
      req
    });

    const notifTitle = isApproval
      ? 'Listing Approved 🎉'
      : isRejection
      ? 'Listing Rejected by Moderator'
      : `Listing Status Updated: ${status}`;

    const notifMsg = isApproval
      ? `Your listing for "${animal.title || animal.name}" has been approved and is now active on the marketplace!`
      : isRejection
      ? `Your listing for "${animal.title || animal.name}" was rejected. Reason: ${reason || 'Incomplete details or does not meet quality standards'}.`
      : `Your listing status has been changed to ${status}.`;

    await createNotification({
      recipient: animal.seller?._id || animal.seller,
      sender: req.user._id,
      type: isApproval ? 'listing_approved' : isRejection ? 'listing_rejected' : 'listing_update',
      title: notifTitle,
      message: notifMsg,
      link: '/seller/dashboard',
      animal: animal._id,
      metadata: { status, reason }
    });

    res.json({ success: true, data: animal, message: `Listing is now ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete animal listing permanently
router.delete('/animals/:id', async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) return res.status(404).json({ success: false, message: 'Animal not found' });

    const animalName = animal.title || animal.name;
    const sellerId = animal.seller;

    await animal.deleteOne();

    await logAdminAction({
      admin: req.user._id,
      action: 'LISTING_DELETE',
      targetType: 'Animal',
      targetId: req.params.id,
      targetName: animalName,
      details: { sellerId },
      req
    });

    await createNotification({
      recipient: sellerId,
      sender: req.user._id,
      type: 'listing_rejected',
      title: 'Listing Removed by Administration',
      message: `Your listing "${animalName}" was removed due to platform policy or fraud prevention guidelines.`,
      link: '/seller/dashboard'
    });

    res.json({ success: true, message: 'Listing deleted permanently' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= 4. REPORT MANAGEMENT =================
router.get('/reports', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('reporter', 'fullName email mobile')
        .populate('animal', 'name title price images category breed seller status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Report.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: reports.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: reports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/reports/:id/status', async (req, res) => {
  try {
    const { status, adminNotes = '' } = req.body;
    if (!['pending', 'reviewed', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid report status' });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true }
    )
      .populate('reporter', 'fullName')
      .populate('animal', 'name title');

    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    await logAdminAction({
      admin: req.user._id,
      action: 'REPORT_STATUS_UPDATE',
      targetType: 'Report',
      targetId: report._id,
      targetName: `Report #${report._id.toString().slice(-6)}`,
      details: { status, adminNotes },
      req
    });

    res.json({ success: true, data: report, message: `Report marked as ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/reports/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    await report.deleteOne();

    await logAdminAction({
      admin: req.user._id,
      action: 'REPORT_DELETE',
      targetType: 'Report',
      targetId: req.params.id,
      targetName: `Report #${req.params.id.slice(-6)}`,
      req
    });

    res.json({ success: true, message: 'Report dismissed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= 5. CATEGORY MANAGEMENT =================
router.get('/categories', async (req, res) => {
  try {
    await ensureCategoriesSeeded();

    const categories = await Category.find({}).sort({ order: 1, name: 1 }).lean();

    // Aggregate counts of animals for each category
    const animalCounts = await Animal.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, activeCount: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } } } }
    ]);

    const countMap = {};
    animalCounts.forEach(c => {
      if (c._id) countMap[c._id.toLowerCase()] = c;
    });

    const enriched = categories.map(cat => ({
      ...cat,
      totalAnimals: countMap[cat.name.toLowerCase()]?.count || 0,
      activeAnimals: countMap[cat.name.toLowerCase()]?.activeCount || 0
    }));

    res.json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const { name, hindiName, description, icon, order } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const trimmedName = name.trim();
    const slug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const existing = await Category.findOne({ $or: [{ name: trimmedName }, { slug }] });
    if (existing) {
      return res.status(409).json({ success: false, message: 'A category with this name or slug already exists' });
    }

    const category = await Category.create({
      name: trimmedName,
      hindiName: hindiName?.trim() || '',
      slug,
      description: description?.trim() || '',
      icon: icon || '🐄',
      order: Number(order || 0),
      isActive: true
    });

    await logAdminAction({
      admin: req.user._id,
      action: 'CATEGORY_CREATE',
      targetType: 'Category',
      targetId: category._id,
      targetName: category.name,
      details: { slug, hindiName },
      req
    });

    res.status(201).json({ success: true, data: category, message: 'Category created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/categories/:id', async (req, res) => {
  try {
    const { name, hindiName, description, icon, order, isActive } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

    if (name && name.trim()) {
      category.name = name.trim();
      category.slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    if (hindiName !== undefined) category.hindiName = hindiName.trim();
    if (description !== undefined) category.description = description.trim();
    if (icon !== undefined) category.icon = icon;
    if (order !== undefined) category.order = Number(order);
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();

    await logAdminAction({
      admin: req.user._id,
      action: 'CATEGORY_UPDATE',
      targetType: 'Category',
      targetId: category._id,
      targetName: category.name,
      details: { name: category.name, isActive: category.isActive },
      req
    });

    res.json({ success: true, data: category, message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/categories/:id/toggle', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

    category.isActive = !category.isActive;
    await category.save();

    await logAdminAction({
      admin: req.user._id,
      action: 'CATEGORY_TOGGLE',
      targetType: 'Category',
      targetId: category._id,
      targetName: category.name,
      details: { isActive: category.isActive },
      req
    });

    res.json({
      success: true,
      data: category,
      message: `Category is now ${category.isActive ? 'active' : 'hidden'}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

    // Check if animals belong to this category
    const animalCount = await Animal.countDocuments({
      category: new RegExp(`^${category.name}$`, 'i')
    });

    if (animalCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${animalCount} existing listings. You can deactivate it instead.`
      });
    }

    const catName = category.name;
    await category.deleteOne();

    await logAdminAction({
      admin: req.user._id,
      action: 'CATEGORY_DELETE',
      targetType: 'Category',
      targetId: req.params.id,
      targetName: catName,
      req
    });

    res.json({ success: true, message: `Category "${catName}" deleted` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= 6. ADMIN ACTIVITY LOGS =================
router.get('/logs', async (req, res) => {
  try {
    const { action, targetType, page = 1, limit = 25 } = req.query;
    const query = {};

    if (action && action !== 'all') {
      query.action = action;
    }

    if (targetType && targetType !== 'all') {
      query.targetType = targetType;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 25));
    const skip = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('admin', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      AuditLog.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: logs.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
