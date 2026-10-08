const Inventory = require('../models/Inventory');
const Donor = require('../models/Donor');
const Hospital = require('../models/Hospital');
const BloodRequest = require('../models/BloodRequest');
const {
  ALL_BLOOD_GROUPS,
  getCompatibleDonorGroups,
  MEDICAL_DISCLAIMER,
} = require('../utils/bloodCompatibility');

// @desc    Get aggregate blood availability statistics
// @route   GET /api/blood/availability
// @access  Public
const getBloodAvailability = async (req, res, next) => {
  try {
    // Aggregation 1: Group inventory by bloodGroup
    const inventoryStats = await Inventory.aggregate([
      {
        $group: {
          _id: '$bloodGroup',
          totalUnits: { $sum: '$availableUnits' },
          locationsCount: { $sum: 1 },
          locations: { $push: { location: '$location', units: '$availableUnits' } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Aggregation 2: Count available and verified donors per blood group
    const donorStats = await Donor.aggregate([
      {
        $group: {
          _id: '$bloodGroup',
          totalDonors: { $sum: 1 },
          availableDonors: {
            $sum: { $cond: [{ $eq: ['$available', true] }, 1, 0] },
          },
          verifiedDonors: {
            $sum: { $cond: [{ $eq: ['$verified', true] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Combine for all 8 standard blood groups
    const inventoryMap = {};
    inventoryStats.forEach((item) => {
      inventoryMap[item._id] = item;
    });

    const donorMap = {};
    donorStats.forEach((item) => {
      donorMap[item._id] = item;
    });

    const summary = ALL_BLOOD_GROUPS.map((group) => {
      const inv = inventoryMap[group] || { totalUnits: 0, locations: [] };
      const don = donorMap[group] || {
        totalDonors: 0,
        availableDonors: 0,
        verifiedDonors: 0,
      };

      return {
        bloodGroup: group,
        availableUnits: inv.totalUnits || 0,
        locations: inv.locations || [],
        availableDonors: don.availableDonors || 0,
        totalDonors: don.totalDonors || 0,
        verifiedDonors: don.verifiedDonors || 0,
        stockStatus:
          (inv.totalUnits || 0) > 15
            ? 'Optimal'
            : (inv.totalUnits || 0) > 5
            ? 'Low'
            : 'Critical',
      };
    });

    const totalAvailableUnits = summary.reduce(
      (sum, item) => sum + item.availableUnits,
      0
    );
    const totalAvailableDonors = summary.reduce(
      (sum, item) => sum + item.availableDonors,
      0
    );

    res.status(200).json({
      success: true,
      data: {
        disclaimer: MEDICAL_DISCLAIMER,
        totalAvailableUnits,
        totalAvailableDonors,
        groups: summary,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search blood availability, matching donors, and hospitals
// @route   GET /api/blood/search
// @access  Public
const searchBlood = async (req, res, next) => {
  try {
    const { bloodGroup, location, urgency } = req.query;

    const compatibleGroups = bloodGroup
      ? getCompatibleDonorGroups(bloodGroup)
      : ALL_BLOOD_GROUPS;

    // 1. Inventory query
    const inventoryQuery = {
      bloodGroup: { $in: compatibleGroups },
    };
    if (location) {
      inventoryQuery.location = { $regex: location, $options: 'i' };
    }
    const inventoryResults = await Inventory.find(inventoryQuery).sort({
      availableUnits: -1,
    });

    // 2. Matching Donors query
    const donorQuery = {
      bloodGroup: { $in: compatibleGroups },
      available: true,
    };
    if (location) {
      donorQuery.location = { $regex: location, $options: 'i' };
    }
    const matchingDonors = await Donor.find(donorQuery)
      .populate('userId', 'name phone email')
      .sort({ verified: -1, totalDonations: -1 });

    // 3. Matching Hospitals query
    const hospitalQuery = {};
    if (location) {
      hospitalQuery.location = { $regex: location, $options: 'i' };
    }
    const matchingHospitals = await Hospital.find(hospitalQuery).limit(10);

    // 4. Open requests for this group/location to show community demand
    const requestQuery = {
      status: 'Pending',
    };
    if (bloodGroup) requestQuery.bloodGroup = bloodGroup;
    if (location) requestQuery.location = { $regex: location, $options: 'i' };
    const pendingRequests = await BloodRequest.find(requestQuery)
      .populate('requesterId', 'name phone')
      .limit(5);

    // Total compatible units found
    const totalCompatibleUnits = inventoryResults.reduce(
      (sum, item) => sum + item.availableUnits,
      0
    );

    res.status(200).json({
      success: true,
      query: {
        requestedBloodGroup: bloodGroup || 'All',
        location: location || 'All',
        urgency: urgency || 'Normal',
        compatibleGroups,
      },
      disclaimer: MEDICAL_DISCLAIMER,
      totalCompatibleUnits,
      totalMatchingDonors: matchingDonors.length,
      inventory: inventoryResults,
      donors: matchingDonors,
      hospitals: matchingHospitals,
      pendingRequests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBloodAvailability,
  searchBlood,
};
