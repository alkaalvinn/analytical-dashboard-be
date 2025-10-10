const User = require('../../models/User');
const Data = require('../../models/Data');

// Get analytics overview
exports.getOverview = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ lastLogin: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } });
    const totalData = await Data.countDocuments();
    const recentData = await Data.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } });

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalData,
        recentData,
        userGrowth: ((activeUsers / totalUsers) * 100).toFixed(2),
        dataGrowth: ((recentData / totalData) * 100).toFixed(2)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user analytics
exports.getUserAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const userStatus = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        growth: userGrowth,
        status: userStatus,
        totalUsers: await User.countDocuments()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get revenue analytics
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Mock revenue data - replace with actual revenue model
    const revenueData = [];
    for (let i = 0; i < days; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      revenueData.push({
        date: date.toISOString().split('T')[0],
        revenue: Math.floor(Math.random() * 10000) + 5000
      });
    }

    res.json({
      success: true,
      data: {
        revenue: revenueData.reverse(),
        totalRevenue: revenueData.reduce((sum, item) => sum + item.revenue, 0),
        averageRevenue: revenueData.reduce((sum, item) => sum + item.revenue, 0) / days
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get performance metrics
exports.getPerformanceMetrics = async (req, res) => {
  try {
    // Mock performance data - replace with actual metrics
    const metrics = {
      responseTime: Math.floor(Math.random() * 500) + 100,
      uptime: 99.9,
      errorRate: Math.random() * 2,
      activeConnections: Math.floor(Math.random() * 1000) + 500,
      memoryUsage: Math.random() * 80 + 20,
      cpuUsage: Math.random() * 60 + 10
    };

    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get custom analytics with date range
exports.getCustomAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Start date and end date are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    let data = [];

    switch (type) {
      case 'users':
        data = await User.aggregate([
          {
            $match: {
              createdAt: { $gte: start, $lte: end }
            }
          },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]);
        break;
      case 'data':
        data = await Data.aggregate([
          {
            $match: {
              createdAt: { $gte: start, $lte: end }
            }
          },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]);
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid type specified' });
    }

    res.json({
      success: true,
      data: {
        type,
        period: { startDate, endDate },
        data
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Export analytics data
exports.exportAnalytics = async (req, res) => {
  try {
    const { format = 'json', type = 'overview' } = req.query;

    let data;
    switch (type) {
      case 'overview':
        data = await this.getOverviewData();
        break;
      case 'users':
        data = await this.getUserAnalyticsData();
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid type specified' });
    }

    if (format === 'csv') {
      // Convert to CSV format
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=analytics-${type}-${Date.now()}.csv`);
      return res.send(convertToCSV(data));
    }

    res.json({
      success: true,
      data,
      exportedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper functions
async function getOverviewData() {
  const totalUsers = await User.countDocuments();
  const totalData = await Data.countDocuments();
  return { totalUsers, totalData };
}

async function getUserAnalyticsData() {
  return await User.find().select('-password');
}

function convertToCSV(data) {
  // Simple CSV conversion - implement proper CSV conversion based on data structure
  return 'data,csv\nformat,example';
}