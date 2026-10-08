const express = require('express');
const router = express.Router();
const {
  getBloodAvailability,
  searchBlood,
} = require('../controllers/bloodController');

router.get('/availability', getBloodAvailability);
router.get('/search', searchBlood);

module.exports = router;
