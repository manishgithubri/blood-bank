const User = require('../models/User');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const Donation = require('../models/Donation');
const Inventory = require('../models/Inventory');
const Hospital = require('../models/Hospital');
const AuditLog = require('../models/AuditLog');

// @desc    Get Admin Dashboard Overview with aggregated statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getAdminDashboard = async (req, res, next) => {
  try {
    // 1. Basic counts in parallel
    const [
      totalUsers,
      totalDonors,
      totalBloodRequests,
      pendingRequests,
      emergencyRequests,
      completedDonations,
      verifiedDonors,
      totalHospitals,
    ] = await Promise.all([
      User.countDocuments(),
      Donor.countDocuments(),
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: 'Pending' }),
      BloodRequest.countDocuments({ urgency: 'Emergency', status: 'Pending' }),
      Donation.countDocuments({ status: 'Completed' }),
      Donor.countDocuments({ verified: true }),
      Hospital.countDocuments(),
    ]);

    // 2. Inventory total aggregation
    const inventoryAggregate = await Inventory.aggregate([
      {
        $group: {
          _id: null,
          totalUnits: { $sum: '$availableUnits' },
        },
      },
    ]);
    const totalInventoryUnits =
      inventoryAggregate.length > 0 ? inventoryAggregate[0].totalUnits : 0;

    // 3. Inventory by Blood Group aggregation
    const bloodGroupInventory = await Inventory.aggregate([
      {
        $group: {
          _id: '$bloodGroup',
          units: { $sum: '$availableUnits' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 4. Recent blood requests
    const recentRequests = await BloodRequest.find()
      .populate('requesterId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(6);

    // 5. Recent donations
    const recentDonations = await Donation.find()
      .populate({
        path: 'donorId',
        populate: { path: 'userId', select: 'name' },
      })
      .sort({ donationDate: -1 })
      .limit(6);

    // 6. Recent Audit logs
    const recentAudit = await AuditLog.find()
      .populate('userId', 'name role')
      .sort({ createdAt: -1 })
      .limit(8);

    res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalUsers,
          totalDonors,
          totalBloodRequests,
          pendingRequests,
          emergencyRequests,
          completedDonations,
          verifiedDonors,
          totalHospitals,
          totalInventoryUnits,
        },
        bloodGroupInventory,
        recentRequests,
        recentDonations,
        recentAudit,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed analytical statistics via MongoDB Aggregations
// @route   GET /api/admin/statistics
// @access  Private (Admin)
const getAdminStatistics = async (req, res, next) => {
  try {
    // 1. Monthly Donation Statistics Pipeline
    const monthlyDonations = await Donation.aggregate([
      {
        $match: { status: 'Completed' },
      },
      {
        $group: {
          _id: {
            year: { $year: '$donationDate' },
            month: { $month: '$donationDate' },
          },
          count: { $sum: 1 },
          totalUnits: { $sum: '$units' },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          label: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          count: 1,
          totalUnits: 1,
        },
      },
    ]);

    // 2. Blood Group Distribution in Donors
    const donorsByBloodGroup = await Donor.aggregate([
      {
        $group: {
          _id: '$bloodGroup',
          count: { $sum: 1 },
          availableCount: {
            $sum: { $cond: [{ $eq: ['$available', true] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 3. Requests by Urgency
    const requestsByUrgency = await BloodRequest.aggregate([
      {
        $group: {
          _id: '$urgency',
          count: { $sum: 1 },
          units: { $sum: '$unitsRequired' },
        },
      },
    ]);

    // 4. Requests by Status
    const requestsByStatus = await BloodRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // 5. Inventory by Location & Blood Group
    const inventoryByLocation = await Inventory.aggregate([
      {
        $group: {
          _id: '$location',
          totalUnits: { $sum: '$availableUnits' },
          bloodGroupsCount: { $sum: 1 },
        },
      },
      { $sort: { totalUnits: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        monthlyDonations,
        donorsByBloodGroup,
        requestsByUrgency,
        requestsByStatus,
        inventoryByLocation,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users for admin management
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAdminUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit history logs
// @route   GET /api/admin/history
// @access  Private (Admin)
const getAdminHistory = async (req, res, next) => {
  try {
    const { entityType, action, limit = 50 } = req.query;
    const filter = {};

    if (entityType) filter.entityType = entityType;
    if (action) filter.action = { $regex: action, $options: 'i' };

    const logs = await AuditLog.find(filter)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getAdminStatistics,
  getAdminUsers,
  getAdminHistory,
};
