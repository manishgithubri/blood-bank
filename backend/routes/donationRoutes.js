const express = require('express');
const router = express.Router();
const {
  recordDonation,
  getDonations,
  getDonationById,
  updateDonationStatus,
} = require('../controllers/donationController');
const { protect } = require('../middleware/authMiddleware');

const optionalProtect = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const jwt = require('jsonwebtoken');
      const User = require('../models/User');
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (e) {
      // Continue without user
    }
  }
  next();
};

router.route('/')
  .post(protect, recordDonation)
  .get(optionalProtect, getDonations);

router.route('/:id')
  .get(getDonationById);

router.patch('/:id/status', protect, updateDonationStatus);

module.exports = router;
