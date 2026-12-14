const AuditLog = require('../models/AuditLog');

/**
 * Safely creates an audit log entry for administrative interventions.
 * Non-blocking: catches internal errors and will never fail the calling request.
 */
async function logAdminAction({
  admin,
  adminName = '',
  action,
  targetType,
  targetId = '',
  targetName = '',
  details = {},
  req = null
}) {
  try {
    if (!admin || !action || !targetType) {
      return null;
    }

    let ip = '';
    if (req) {
      ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || '';
      if (!adminName && req.user?.fullName) {
        adminName = req.user.fullName;
      }
    }

    const logEntry = await AuditLog.create({
      admin: admin._id || admin,
      adminName,
      action,
      targetType,
      targetId: targetId ? targetId.toString() : '',
      targetName,
      details,
      ip
    });

    return logEntry;
  } catch (err) {
    console.error('[AuditLogger] Error logging admin action:', err.message);
    return null;
  }
}

module.exports = {
  logAdminAction
};
