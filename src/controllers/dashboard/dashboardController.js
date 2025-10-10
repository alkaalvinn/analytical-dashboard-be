const User = require('../../models/User');
const Data = require('../../models/Data');

// Get dashboard data
exports.getDashboardData = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });
    const totalData = await Data.countDocuments();
    const recentActivity = await Data.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name type createdAt');

    // Mock data for charts
    const chartData = {
      userGrowth: await generateUserGrowthData(),
      dataActivity: await generateDataActivityData(),
      topMetrics: await generateTopMetrics()
    };

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          activeUsers,
          totalData,
          growthRate: ((activeUsers / totalUsers) * 100).toFixed(1)
        },
        recentActivity,
        charts: chartData
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get widget configuration
exports.getWidgets = async (req, res) => {
  try {
    // Default widget configuration
    const widgets = [
      {
        id: 'user-stats',
        type: 'stats',
        title: 'User Statistics',
        position: { x: 0, y: 0, w: 4, h: 2 },
        config: {
          showUsers: true,
          showGrowth: true,
          showActivity: true
        }
      },
      {
        id: 'data-chart',
        type: 'chart',
        title: 'Data Activity',
        position: { x: 4, y: 0, w: 8, h: 4 },
        config: {
          chartType: 'line',
          timeRange: '7d'
        }
      },
      {
        id: 'recent-activity',
        type: 'table',
        title: 'Recent Activity',
        position: { x: 0, y: 2, w: 6, h: 4 },
        config: {
          itemsToShow: 10,
          showTimestamp: true
        }
      },
      {
        id: 'performance-metrics',
        type: 'metrics',
        title: 'Performance',
        position: { x: 6, y: 4, w: 6, h: 2 },
        config: {
          showResponseTime: true,
          showUptime: true,
          showErrorRate: true
        }
      }
    ];

    res.json({
      success: true,
      data: widgets
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Save widget configuration
exports.saveWidgets = async (req, res) => {
  try {
    const { widgets } = req.body;

    // Here you would save the widget configuration to the database
    // For now, we'll just return success

    res.json({
      success: true,
      message: 'Widget configuration saved successfully',
      data: widgets
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get real-time dashboard updates
exports.getRealtimeUpdates = async (req, res) => {
  try {
    // Set headers for Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Send initial data
    const initialData = {
      timestamp: new Date().toISOString(),
      users: await User.countDocuments(),
      activeUsers: await User.countDocuments({
        lastLogin: { $gte: new Date(Date.now() - 5 * 60 * 1000) }
      }),
      dataCount: await Data.countDocuments()
    };

    res.write(`data: ${JSON.stringify(initialData)}\n\n`);

    // Send updates every 5 seconds
    const interval = setInterval(async () => {
      try {
        const updateData = {
          timestamp: new Date().toISOString(),
          users: await User.countDocuments(),
          activeUsers: await User.countDocuments({
            lastLogin: { $gte: new Date(Date.now() - 5 * 60 * 1000) }
          }),
          dataCount: await Data.countDocuments()
        };

        res.write(`data: ${JSON.stringify(updateData)}\n\n`);
      } catch (error) {
        console.error('Error sending real-time update:', error);
      }
    }, 5000);

    // Clean up on client disconnect
    req.on('close', () => {
      clearInterval(interval);
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get dashboard templates
exports.getTemplates = async (req, res) => {
  try {
    const templates = [
      {
        id: 'overview',
        name: 'Overview Dashboard',
        description: 'General overview of system metrics and activity',
        widgets: [
          'user-stats',
          'data-chart',
          'recent-activity',
          'performance-metrics'
        ]
      },
      {
        id: 'analytics',
        name: 'Analytics Dashboard',
        description: 'Detailed analytics and metrics',
        widgets: [
          'user-analytics',
          'revenue-chart',
          'conversion-funnel',
          'top-pages'
        ]
      },
      {
        id: 'performance',
        name: 'Performance Dashboard',
        description: 'System performance and monitoring',
        widgets: [
          'response-time',
          'error-rate',
          'server-metrics',
          'database-stats'
        ]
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

// Save custom dashboard
exports.saveDashboard = async (req, res) => {
  try {
    const { name, description, widgets, layout } = req.body;

    // Here you would save the dashboard configuration to the database
    // For now, we'll just return success

    const dashboard = {
      id: Date.now().toString(),
      name,
      description,
      widgets,
      layout,
      createdBy: req.user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.json({
      success: true,
      message: 'Dashboard saved successfully',
      data: dashboard
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper functions
async function generateUserGrowthData() {
  const days = 30;
  const data = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const count = await User.countDocuments({
      createdAt: { $lte: date }
    });
    data.push({
      date: date.toISOString().split('T')[0],
      users: count
    });
  }

  return data;
}

async function generateDataActivityData() {
  const days = 7;
  const data = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);

    const count = await Data.countDocuments({
      createdAt: { $gte: date, $lt: nextDate }
    });

    data.push({
      date: date.toISOString().split('T')[0],
      activities: count
    });
  }

  return data;
}

async function generateTopMetrics() {
  return [
    { label: 'Total Users', value: await User.countDocuments(), change: '+12%' },
    { label: 'Active Sessions', value: Math.floor(Math.random() * 100) + 50, change: '+5%' },
    { label: 'Data Points', value: await Data.countDocuments(), change: '+18%' },
    { label: 'Conversion Rate', value: '3.2%', change: '+0.8%' }
  ];
}