const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    adminName: {
      type: String,
      default: ''
    },
    action: {
      type: String,
      required: true,
      enum: [
        'USER_BLOCK',
        'USER_UNBLOCK',
        'SELLER_VERIFY',
        'SELLER_UNVERIFY',
        'LISTING_APPROVE',
        'LISTING_REJECT',
        'LISTING_DELETE',
        'REPORT_STATUS_UPDATE',
        'REPORT_DELETE',
        'CATEGORY_CREATE',
        'CATEGORY_UPDATE',
        'CATEGORY_TOGGLE',
        'CATEGORY_DELETE',
        'SETTINGS_UPDATE'
      ]
    },
    targetType: {
      type: String,
      required: true,
      enum: ['User', 'Animal', 'Report', 'Category', 'System']
    },
    targetId: {
      type: String,
      default: ''
    },
    targetName: {
      type: String,
      default: ''
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    ip: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ admin: 1, createdAt: -1 });

module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
