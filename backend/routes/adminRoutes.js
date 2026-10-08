const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getAdminStatistics,
  getAdminUsers,
  getAdminHistory,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require authentication and 'admin' role
router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/statistics', getAdminStatistics);
router.get('/users', getAdminUsers);
router.get('/history', getAdminHistory);

module.exports = router;
