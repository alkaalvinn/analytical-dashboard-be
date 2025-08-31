const Data = require('../../models/Data')

// Submit new data
const submitData = async (req, res) => {
  try {
    const { category, title, value, date, metadata } = req.body
    
    const data = await Data.create({
      userId: req.user.id,
      category,
      title,
      value,
      date,
      metadata
    })

    res.status(201).json({
      success: true,
      message: 'Data submitted successfully',
      data
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Get user's data with filters
const getData = async (req, res) => {
  try {
    const { category, startDate, endDate, page = 1, limit = 10 } = req.query
    
    let query = { userId: req.user.id }
    
    if (category) query.category = category
    if (startDate || endDate) {
      query.date = {}
      if (startDate) query.date.$gte = new Date(startDate)
      if (endDate) query.date.$lte = new Date(endDate)
    }

    const data = await Data.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Data.countDocuments(query)

    res.status(200).json({
      success: true,
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// Get analytics/aggregations
const getAnalytics = async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query
    
    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    
    switch(timeframe) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(endDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(endDate.getDate() - 90)
        break
      default:
        startDate.setDate(endDate.getDate() - 30)
    }

    // Aggregate data by category
    const categoryStats = await Data.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$value' },
          count: { $sum: 1 },
          average: { $avg: '$value' }
        }
      }
    ])

    // Daily trends
    const dailyTrends = await Data.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$date" }
          },
          total: { $sum: '$value' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ])

    // Total KPIs
    const totalValue = await Data.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$value' },
          count: { $sum: 1 },
          average: { $avg: '$value' }
        }
      }
    ])

    res.status(200).json({
      success: true,
      analytics: {
        kpis: totalValue[0] || { total: 0, count: 0, average: 0 },
        categoryStats,
        dailyTrends,
        timeframe,
        dateRange: { startDate, endDate }
      }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

module.exports = {
  submitData,
  getData,
  getAnalytics
}
