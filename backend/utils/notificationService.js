const Notification = require('../models/Notification');
const Message = require('../models/Message');

/**
 * Creates a notification safely.
 * Non-blocking: will not crash caller if error occurs.
 */
async function createNotification({
  recipient,
  sender = null,
  type = 'system',
  title,
  message,
  link = '',
  animal = null,
  inquiry = null,
  metadata = {}
}) {
  try {
    if (!recipient || !title || !message) {
      return null;
    }

    const recipientId = recipient.toString();
    const senderId = sender ? sender.toString() : null;

    // Do not notify a user about their own actions
    if (senderId && recipientId === senderId) {
      return null;
    }

    // Duplicate check: avoid duplicate notifications within 10 seconds
    const tenSecondsAgo = new Date(Date.now() - 10 * 1000);
    const duplicateQuery = {
      recipient: recipientId,
      type,
      createdAt: { $gte: tenSecondsAgo }
    };
    if (inquiry) {
      duplicateQuery.inquiry = inquiry;
    } else {
      duplicateQuery.title = title;
    }

    const existing = await Notification.findOne(duplicateQuery);

    if (existing) {
      return existing;
    }

    const notification = await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type,
      title,
      message,
      link,
      animal,
      inquiry,
      metadata,
      read: false
    });

    return notification;
  } catch (error) {
    console.error('[NotificationService] Error creating notification:', error.message);
    return null;
  }
}

/**
 * Notify all buyers who inquired about an animal (e.g., when marked sold)
 */
async function notifyListingInquirers({ animalId, title, message, link = '', excludeUserId = null }) {
  try {
    if (!animalId) return;

    // Find all distinct buyers who inquired on this animal
    const inquiries = await Message.find({ animal: animalId }).select('buyer');
    const buyerIds = [...new Set(inquiries.map(i => i.buyer?.toString()).filter(Boolean))];

    for (const buyerId of buyerIds) {
      if (excludeUserId && buyerId === excludeUserId.toString()) continue;
      await createNotification({
        recipient: buyerId,
        type: 'listing_update',
        title,
        message,
        link: link || `/animal/${animalId}`,
        animal: animalId
      });
    }
  } catch (error) {
    console.error('[NotificationService] Error notifying inquirers:', error.message);
  }
}

module.exports = {
  createNotification,
  notifyListingInquirers
};
