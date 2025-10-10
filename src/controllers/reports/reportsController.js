const Report = require('../../models/Report');

// Get all reports
exports.getReports = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const query = {};

    if (status) query.status = status;
    if (type) query.type = type;

    const reports = await Report.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate new report
exports.generateReport = async (req, res) => {
  try {
    const { name, type, parameters, schedule } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Name and type are required'
      });
    }

    // Generate report data based on type
    let reportData;
    switch (type) {
      case 'user-analytics':
        reportData = await generateUserAnalyticsReport(parameters);
        break;
      case 'performance':
        reportData = await generatePerformanceReport(parameters);
        break;
      case 'revenue':
        reportData = await generateRevenueReport(parameters);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type'
        });
    }

    const report = new Report({
      name,
      type,
      parameters,
      data: reportData,
      status: 'completed',
      createdBy: req.user.id,
      schedule
    });

    await report.save();

    res.status(201).json({
      success: true,
      message: 'Report generated successfully',
      data: report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get report by ID
exports.getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check if user has permission to view this report
    if (report.createdBy._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this report'
      });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update report
exports.updateReport = async (req, res) => {
  try {
    const { name, parameters, schedule } = req.body;

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check if user has permission to update this report
    if (report.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this report'
      });
    }

    if (name) report.name = name;
    if (parameters) report.parameters = parameters;
    if (schedule) report.schedule = schedule;

    report.updatedAt = new Date();
    await report.save();

    res.json({
      success: true,
      message: 'Report updated successfully',
      data: report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete report
exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check if user has permission to delete this report
    if (report.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this report'
      });
    }

    await report.deleteOne();

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Schedule report
exports.scheduleReport = async (req, res) => {
  try {
    const { reportId, schedule } = req.body;

    const report = await Report.findById(reportId);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.schedule = schedule;
    report.isScheduled = true;
    report.updatedAt = new Date();

    await report.save();

    res.json({
      success: true,
      message: 'Report scheduled successfully',
      data: report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Export report
exports.exportReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { format = 'json' } = req.query;

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check permission
    if (report.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to export this report'
      });
    }

    const filename = `${report.name.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}`;

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      return res.send(convertToCSV(report.data));
    } else if (format === 'pdf') {
      // For PDF export, you would use a library like puppeteer
      res.status(501).json({
        success: false,
        message: 'PDF export not implemented yet'
      });
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      return res.json(report.data);
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get report templates
exports.getTemplates = async (req, res) => {
  try {
    const templates = [
      {
        id: 'user-analytics',
        name: 'User Analytics Report',
        description: 'Comprehensive user activity and growth analysis',
        type: 'user-analytics',
        parameters: {
          dateRange: '30d',
          includeCharts: true,
          metrics: ['growth', 'activity', 'retention']
        }
      },
      {
        id: 'performance',
        name: 'Performance Report',
        description: 'System performance and health metrics',
        type: 'performance',
        parameters: {
          dateRange: '7d',
          includeAlerts: true,
          metrics: ['responseTime', 'uptime', 'errorRate']
        }
      },
      {
        id: 'revenue',
        name: 'Revenue Report',
        description: 'Financial performance and revenue analysis',
        type: 'revenue',
        parameters: {
          dateRange: '30d',
          includeForecast: true,
          metrics: ['revenue', 'growth', 'conversion']
        }
      }
    ];

    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper functions for generating reports
async function generateUserAnalyticsReport(parameters) {
  // Mock implementation - replace with actual data aggregation
  return {
    summary: {
      totalUsers: 1000,
      activeUsers: 750,
      newUsers: 50,
      retentionRate: '85%'
    },
    charts: [
      {
        type: 'line',
        title: 'User Growth',
        data: generateMockGrowthData()
      },
      {
        type: 'bar',
        title: 'User Activity',
        data: generateMockActivityData()
      }
    ],
    details: {
      topUsers: [],
      recentActivity: [],
      demographics: {}
    }
  };
}

async function generatePerformanceReport(parameters) {
  // Mock implementation
  return {
    summary: {
      avgResponseTime: '250ms',
      uptime: '99.9%',
      errorRate: '0.5%',
      activeConnections: 500
    },
    metrics: generateMockPerformanceData()
  };
}

async function generateRevenueReport(parameters) {
  // Mock implementation
  return {
    summary: {
      totalRevenue: '$50,000',
      growth: '+15%',
      avgOrderValue: '$100',
      conversionRate: '3.2%'
    },
    charts: [
      {
        type: 'line',
        title: 'Revenue Trend',
        data: generateMockRevenueData()
      }
    ]
  };
}

// Mock data generators
function generateMockGrowthData() {
  return Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    users: Math.floor(Math.random() * 50) + 20
  }));
}

function generateMockActivityData() {
  return [
    { name: 'Login', count: 1200 },
    { name: 'Page View', count: 5000 },
    { name: 'Action', count: 800 }
  ];
}

function generateMockPerformanceData() {
  return {
    responseTime: Array.from({ length: 24 }, () => Math.random() * 500 + 100),
    errorRate: Array.from({ length: 24 }, () => Math.random() * 5),
    throughput: Array.from({ length: 24 }, () => Math.random() * 1000 + 500)
  };
}

function generateMockRevenueData() {
  return Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    revenue: Math.floor(Math.random() * 2000) + 1000
  }));
}

function convertToCSV(data) {
  // Simple CSV conversion - implement proper conversion based on data structure
  return 'category,value\ntotal,100\nactive,75\nnew,10';
}