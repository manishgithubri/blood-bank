const Donation = require('../models/Donation');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const Inventory = require('../models/Inventory');
const logAudit = require('../utils/auditLogger');

// @desc    Record a new donation
// @route   POST /api/donations
// @access  Private (Donor or Admin)
const recordDonation = async (req, res, next) => {
  try {
    const { donorId, requestId, bloodGroup, units, donationDate, hospitalName, status } = req.body;

    // Find donor
    let targetDonorId = donorId;
    if (!targetDonorId && req.user.role === 'donor') {
      const myDonor = await Donor.findOne({ userId: req.user._id });
      if (myDonor) targetDonorId = myDonor._id;
    }

    if (!targetDonorId) {
      return res.status(400).json({
        success: false,
        message: 'A valid donor profile ID is required',
      });
    }

    const donor = await Donor.findById(targetDonorId).populate('userId', 'name');
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found',
      });
    }

    const donationUnits = Number(units || 1);
    const resolvedBloodGroup = bloodGroup || donor.bloodGroup;
    const finalStatus = status || 'Completed';

    const donation = await Donation.create({
      donorId: donor._id,
      requestId: requestId || null,
      bloodGroup: resolvedBloodGroup,
      units: donationUnits,
      donationDate: donationDate || Date.now(),
      hospitalName: hospitalName || 'City Blood Center',
      status: finalStatus,
    });

    // If Completed, update donor totalDonations and lastDonationDate
    if (finalStatus === 'Completed') {
      donor.totalDonations = (donor.totalDonations || 0) + 1;
      donor.lastDonationDate = donation.donationDate;
      await donor.save();

      // Optionally update inventory if hospital / central inventory exists
      const invLocation = donor.location || 'Central Blood Bank';
      await Inventory.findOneAndUpdate(
        { bloodGroup: resolvedBloodGroup, location: invLocation },
        {
          $inc: { availableUnits: donationUnits },
          $set: { lastUpdated: Date.now() },
        },
        { upsert: true, new: true }
      );

      // If associated with a blood request, check and update request
      if (requestId) {
        const reqDoc = await BloodRequest.findById(requestId);
        if (reqDoc && reqDoc.status === 'Pending') {
          reqDoc.status = 'Fulfilled';
          await reqDoc.save();
        }
      }
    }

    await logAudit({
      userId: req.user._id,
      action: 'DONATION_RECORDED',
      entityType: 'Donation',
      entityId: donation._id,
      description: `Donation recorded: ${donationUnits} unit(s) of ${resolvedBloodGroup} by ${donor.userId ? donor.userId.name : 'Donor'}`,
    });

    const populatedDonation = await Donation.findById(donation._id)
      .populate({
        path: 'donorId',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .populate('requestId', 'reason unitsRequired urgency status');

    res.status(201).json({
      success: true,
      message: 'Donation recorded successfully',
      data: populatedDonation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all donations
// @route   GET /api/donations
// @access  Public (or Private)
const getDonations = async (req, res, next) => {
  try {
    const { donorId, status, bloodGroup, myDonations } = req.query;
    const filter = {};

    if (donorId) filter.donorId = donorId;
    if (status) filter.status = status;
    if (bloodGroup) filter.bloodGroup = bloodGroup;

    if (myDonations === 'true' && req.user) {
      const donor = await Donor.findOne({ userId: req.user._id });
      if (donor) {
        filter.donorId = donor._id;
      } else {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
    }

    const donations = await Donation.find(filter)
      .populate({
        path: 'donorId',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .populate('requestId', 'reason unitsRequired hospitalName urgency')
      .sort({ donationDate: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single donation
// @route   GET /api/donations/:id
// @access  Public
const getDonationById = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate({
        path: 'donorId',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .populate('requestId');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: donation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donation status
// @route   PATCH /api/donations/:id/status
// @access  Private (Admin or Donor)
const updateDonationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation record not found',
      });
    }

    const oldStatus = donation.status;
    donation.status = status;
    await donation.save();

    // If transitioned to Completed from something else, update donor stats
    if (oldStatus !== 'Completed' && status === 'Completed') {
      await Donor.findByIdAndUpdate(donation.donorId, {
        $inc: { totalDonations: 1 },
        $set: { lastDonationDate: Date.now() },
      });
    }

    await logAudit({
      userId: req.user._id,
      action: 'DONATION_STATUS_CHANGED',
      entityType: 'Donation',
      entityId: donation._id,
      description: `Donation status updated from ${oldStatus} to ${status}`,
    });

    res.status(200).json({
      success: true,
      message: `Donation status updated to ${status}`,
      data: donation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordDonation,
  getDonations,
  getDonationById,
  updateDonationStatus,
};
