const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['user-analytics', 'performance', 'revenue', 'custom']
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending'
  },
  parameters: {
    dateRange: {
      start: Date,
      end: Date
    },
    filters: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    },
    metrics: [String],
    includeCharts: {
      type: Boolean,
      default: true
    }
  },
  data: {
    summary: mongoose.Schema.Types.Mixed,
    charts: [{
      type: {
        type: String,
        enum: ['line', 'bar', 'pie', 'area']
      },
      title: String,
      data: mongoose.Schema.Types.Mixed
    }],
    details: mongoose.Schema.Types.Mixed
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  schedule: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly']
    },
    nextRun: Date,
    lastRun: Date
  },
  tags: [String],
  isPublic: {
    type: Boolean,
    default: false
  },
  fileUrl: String,
  fileSize: Number,
  exportFormat: {
    type: String,
    enum: ['json', 'csv', 'pdf'],
    default: 'json'
  }
}, {
  timestamps: true
});

// Indexes for better performance
reportSchema.index({ createdBy: 1, createdAt: -1 });
reportSchema.index({ type: 1, status: 1 });
reportSchema.index({ 'schedule.enabled': 1, 'schedule.nextRun': 1 });

// Virtual for checking if report is ready
reportSchema.virtual('isReady').get(function() {
  return this.status === 'completed';
});

// Method to update next run time
reportSchema.methods.updateNextRun = function() {
  if (!this.schedule.enabled) return;

  const now = new Date();
  let nextRun = new Date(now);

  switch (this.schedule.frequency) {
    case 'daily':
      nextRun.setDate(nextRun.getDate() + 1);
      break;
    case 'weekly':
      nextRun.setDate(nextRun.getDate() + 7);
      break;
    case 'monthly':
      nextRun.setMonth(nextRun.getMonth() + 1);
      break;
  }

  this.schedule.nextRun = nextRun;
  this.schedule.lastRun = now;
};

// Pre-save middleware
reportSchema.pre('save', function(next) {
  if (this.schedule.enabled && !this.schedule.nextRun) {
    this.updateNextRun();
  }
  next();
});

module.exports = mongoose.model('Report', reportSchema);