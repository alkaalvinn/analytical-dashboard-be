const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics/analyticsController');
const auth = require('../middleware/auth');

// Get analytics overview
router.get('/overview', auth, analyticsController.getOverview);

// Get user analytics
router.get('/users', auth, analyticsController.getUserAnalytics);

// Get revenue analytics
router.get('/revenue', auth, analyticsController.getRevenueAnalytics);

// Get performance metrics
router.get('/performance', auth, analyticsController.getPerformanceMetrics);

// Get custom analytics with date range
router.get('/custom', auth, analyticsController.getCustomAnalytics);

// Export analytics data
router.get('/export', auth, analyticsController.exportAnalytics);

module.exports = router;