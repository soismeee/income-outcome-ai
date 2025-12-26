const express = require('express');
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get monthly summary
router.get('/summary', reportController.getSummary);

// Get spending by category
router.get('/category', reportController.getByCategory);

// Get trend data
router.get('/trend', reportController.getTrend);

module.exports = router;
