const Hospital = require('../models/Hospital');
const logAudit = require('../utils/auditLogger');

// @desc    Create a new hospital
// @route   POST /api/hospitals
// @access  Private (Admin)
const createHospital = async (req, res, next) => {
  try {
    const { name, location, address, phone, email, verified } = req.body;

    const hospital = await Hospital.create({
      name,
      location,
      address,
      phone,
      email,
      verified: verified !== undefined ? verified : true,
    });

    await logAudit({
      userId: req.user._id,
      action: 'HOSPITAL_CREATED',
      entityType: 'Hospital',
      entityId: hospital._id,
      description: `New hospital added: ${hospital.name} in ${hospital.location}`,
    });

    res.status(201).json({
      success: true,
      message: 'Hospital created successfully',
      data: hospital,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all hospitals
// @route   GET /api/hospitals
// @access  Public
const getHospitals = async (req, res, next) => {
  try {
    const { search, location, verified } = req.query;
    const filter = {};

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (verified !== undefined && verified !== '') filter.verified = verified === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const hospitals = await Hospital.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: hospitals.length,
      data: hospitals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single hospital
// @route   GET /api/hospitals/:id
// @access  Public
const getHospitalById = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found',
      });
    }

    res.status(200).json({
      success: true,
      data: hospital,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update hospital
// @route   PUT /api/hospitals/:id
// @access  Private (Admin)
const updateHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found',
      });
    }

    await logAudit({
      userId: req.user._id,
      action: 'HOSPITAL_UPDATED',
      entityType: 'Hospital',
      entityId: hospital._id,
      description: `Hospital ${hospital.name} updated by ${req.user.name}`,
    });

    res.status(200).json({
      success: true,
      message: 'Hospital updated successfully',
      data: hospital,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete hospital
// @route   DELETE /api/hospitals/:id
// @access  Private (Admin)
const deleteHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);
    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found',
      });
    }

    await logAudit({
      userId: req.user._id,
      action: 'HOSPITAL_DELETED',
      entityType: 'Hospital',
      entityId: req.params.id,
      description: `Hospital ${hospital.name} deleted by ${req.user.name}`,
    });

    res.status(200).json({
      success: true,
      message: 'Hospital deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createHospital,
  getHospitals,
  getHospitalById,
  updateHospital,
  deleteHospital,
};
