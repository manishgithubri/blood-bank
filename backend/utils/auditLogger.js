const AuditLog = require('../models/AuditLog');

/**
 * Helper to record actions in Audit History
 */
const logAudit = async ({ userId = null, action, entityType, entityId = null, description }) => {
  try {
    await AuditLog.create({
      userId,
      action,
      entityType,
      entityId,
      description,
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};

module.exports = logAudit;
