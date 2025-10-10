const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard/dashboardController');
const auth = require('../middleware/auth');

// Get dashboard data
router.get('/data', auth, dashboardController.getDashboardData);

// Get widget configuration
router.get('/widgets', auth, dashboardController.getWidgets);

// Save widget configuration
router.post('/widgets', auth, dashboardController.saveWidgets);

// Get real-time dashboard updates
router.get('/realtime', auth, dashboardController.getRealtimeUpdates);

// Get dashboard templates
router.get('/templates', auth, dashboardController.getTemplates);

// Save custom dashboard
router.post('/save', auth, dashboardController.saveDashboard);

module.exports = router;