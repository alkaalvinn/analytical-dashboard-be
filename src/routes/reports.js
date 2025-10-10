const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reports/reportsController');
const auth = require('../middleware/auth');

// Get all reports
router.get('/', auth, reportsController.getReports);

// Generate new report
router.post('/generate', auth, reportsController.generateReport);

// Get report by ID
router.get('/:id', auth, reportsController.getReportById);

// Update report
router.put('/:id', auth, reportsController.updateReport);

// Delete report
router.delete('/:id', auth, reportsController.deleteReport);

// Schedule report
router.post('/schedule', auth, reportsController.scheduleReport);

// Export report
router.get('/:id/export', auth, reportsController.exportReport);

// Get report templates
router.get('/templates', auth, reportsController.getTemplates);

module.exports = router;