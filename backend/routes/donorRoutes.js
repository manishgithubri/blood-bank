const express = require('express');
const router = express.Router();
const {
  createDonor,
  getDonors,
  getDonorById,
  updateDonor,
  deleteDonor,
  updateDonorAvailability,
} = require('../controllers/donorController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createDonor)
  .get(getDonors);

router.route('/:id')
  .get(getDonorById)
  .put(protect, updateDonor)
  .delete(protect, deleteDonor);

router.patch('/:id/availability', protect, updateDonorAvailability);

module.exports = router;
