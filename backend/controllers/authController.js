const User = require('../models/User');
const Donor = require('../models/Donor');
const { generateToken } = require('../utils/token');
const logAudit = require('../utils/auditLogger');

// @desc    Register a new user (and optional donor profile)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, donorProfile } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists',
      });
    }

    const assignedRole = ['donor', 'receiver', 'admin'].includes(role)
      ? role
      : 'receiver';

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: assignedRole,
    });

    let donor = null;
    // If role is donor or donorProfile is provided, create donor profile
    if (assignedRole === 'donor' || donorProfile) {
      const {
        bloodGroup,
        age,
        gender,
        location,
        address,
        available,
        lastDonationDate,
      } = donorProfile || req.body;

      if (bloodGroup && age && gender && location && address) {
        donor = await Donor.create({
          userId: user._id,
          bloodGroup,
          age,
          gender,
          location,
          address,
          available: available !== undefined ? available : true,
          lastDonationDate: lastDonationDate || null,
        });

        await logAudit({
          userId: user._id,
          action: 'DONOR_PROFILE_CREATED',
          entityType: 'Donor',
          entityId: donor._id,
          description: `Donor profile created for ${user.name} (${bloodGroup})`,
        });
      }
    }

    await logAudit({
      userId: user._id,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      description: `New user registered as ${user.role}: ${user.name}`,
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
      donor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    // Check for linked donor profile if applicable
    let donor = null;
    if (user.role === 'donor') {
      donor = await Donor.findOne({ userId: user._id });
    }

    await logAudit({
      userId: user._id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id,
      description: `User ${user.email} logged in successfully`,
    });

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
      donor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user & profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let donor = null;

    if (user.role === 'donor') {
      donor = await Donor.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      user,
      donor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
