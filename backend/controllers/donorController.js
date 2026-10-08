const Donor = require('../models/Donor');
const User = require('../models/User');
const logAudit = require('../utils/auditLogger');

// @desc    Create a donor profile
// @route   POST /api/donors
// @access  Private
const createDonor = async (req, res, next) => {
  try {
    const { bloodGroup, age, gender, location, address, lastDonationDate, available } = req.body;

    // Check if donor already exists for this user
    const existingDonor = await Donor.findOne({ userId: req.user._id });
    if (existingDonor) {
      return res.status(400).json({
        success: false,
        message: 'A donor profile already exists for this user account',
      });
    }

    const donor = await Donor.create({
      userId: req.user._id,
      bloodGroup,
      age,
      gender,
      location,
      address,
      lastDonationDate: lastDonationDate || null,
      available: available !== undefined ? available : true,
    });

    // Also ensure user role is updated to donor
    await User.findByIdAndUpdate(req.user._id, { role: 'donor' });

    await logAudit({
      userId: req.user._id,
      action: 'DONOR_CREATED',
      entityType: 'Donor',
      entityId: donor._id,
      description: `User ${req.user.name} created donor profile (${bloodGroup})`,
    });

    const populatedDonor = await Donor.findById(donor._id).populate('userId', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Donor profile created successfully',
      data: populatedDonor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all donors with filters
// @route   GET /api/donors
// @access  Public
const getDonors = async (req, res, next) => {
  try {
    const { bloodGroup, location, available, verified, search } = req.query;
    const filter = {};

    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (available !== undefined && available !== '') {
      filter.available = available === 'true';
    }
    if (verified !== undefined && verified !== '') {
      filter.verified = verified === 'true';
    }

    let query = Donor.find(filter).populate('userId', 'name email phone role');

    if (search) {
      // Find matching users first if search term is user name
      const matchingUsers = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');
      const userIds = matchingUsers.map((u) => u._id);

      query = query.find({
        $or: [
          { location: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } },
          { bloodGroup: { $regex: search, $options: 'i' } },
          { userId: { $in: userIds } },
        ],
      });
    }

    const donors = await query.sort({ available: -1, verified: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: donors.length,
      data: donors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single donor by ID
// @route   GET /api/donors/:id
// @access  Public
const getDonorById = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id).populate('userId', 'name email phone');
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found with given ID',
      });
    }

    res.status(200).json({
      success: true,
      data: donor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donor profile
// @route   PUT /api/donors/:id
// @access  Private (Owner or Admin)
const updateDonor = async (req, res, next) => {
  try {
    let donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found',
      });
    }

    // Check authorization: must be profile owner or admin
    if (donor.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this donor profile',
      });
    }

    const { bloodGroup, age, gender, location, address, lastDonationDate, available, verified } = req.body;

    donor.bloodGroup = bloodGroup || donor.bloodGroup;
    donor.age = age !== undefined ? age : donor.age;
    donor.gender = gender || donor.gender;
    donor.location = location || donor.location;
    donor.address = address || donor.address;
    if (lastDonationDate !== undefined) donor.lastDonationDate = lastDonationDate;
    if (available !== undefined) donor.available = available;

    // Only admin can verify
    if (verified !== undefined && req.user.role === 'admin') {
      donor.verified = verified;
    }

    await donor.save();

    await logAudit({
      userId: req.user._id,
      action: 'DONOR_UPDATED',
      entityType: 'Donor',
      entityId: donor._id,
      description: `Donor profile ${donor._id} updated by ${req.user.name}`,
    });

    const updatedDonor = await Donor.findById(donor._id).populate('userId', 'name email phone');

    res.status(200).json({
      success: true,
      message: 'Donor profile updated successfully',
      data: updatedDonor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete donor profile
// @route   DELETE /api/donors/:id
// @access  Private (Admin or Owner)
const deleteDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found',
      });
    }

    if (donor.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this donor profile',
      });
    }

    await Donor.findByIdAndDelete(req.params.id);

    await logAudit({
      userId: req.user._id,
      action: 'DONOR_DELETED',
      entityType: 'Donor',
      entityId: donor._id,
      description: `Donor profile deleted by ${req.user.name}`,
    });

    res.status(200).json({
      success: true,
      message: 'Donor profile removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donor availability
// @route   PATCH /api/donors/:id/availability
// @access  Private (Owner or Admin)
const updateDonorAvailability = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found',
      });
    }

    if (donor.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this donor profile availability',
      });
    }

    const { available } = req.body;
    donor.available = available !== undefined ? available : !donor.available;
    await donor.save();

    await logAudit({
      userId: req.user._id,
      action: 'DONOR_AVAILABILITY_CHANGED',
      entityType: 'Donor',
      entityId: donor._id,
      description: `Donor ${donor._id} availability set to ${donor.available}`,
    });

    const populatedDonor = await Donor.findById(donor._id).populate('userId', 'name email phone');

    res.status(200).json({
      success: true,
      message: `Availability updated to ${donor.available ? 'Available' : 'Unavailable'}`,
      data: populatedDonor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDonor,
  getDonors,
  getDonorById,
  updateDonor,
  deleteDonor,
  updateDonorAvailability,
};
