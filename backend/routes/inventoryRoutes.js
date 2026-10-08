const express = require('express');
const router = express.Router();
const {
  getInventory,
  createInventory,
  updateInventory,
  adjustInventoryUnits,
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getInventory)
  .post(protect, authorize('admin'), createInventory);

router.route('/:id')
  .put(protect, authorize('admin'), updateInventory);

router.patch('/:id/update', protect, authorize('admin'), adjustInventoryUnits);

module.exports = router;
